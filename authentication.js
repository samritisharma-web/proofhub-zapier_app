'use strict';

const BASE_URL =
  'https://app.indev2.proofhub.com/oauth/ph_fixes_backend_stage/public';

const TOKEN_URL = `${BASE_URL}/zapier/oauth/token-exchange`;
const AUTHORIZE_URL = `${BASE_URL}/zapier/oauth/connect-to-zapier`;
const ME_URL = `${BASE_URL}/zapier/me`;

/**
 * Pull a human-readable message out of ProofHub's error body, if present.
 * Falls back to null so callers can supply their own default copy.
 */
const extractErrorMessage = (response) => {
  const data = response?.data;
  if (!data || typeof data !== 'object') return null;
  return data.error_description || data.error || data.message || null;
};

/**
 * Wrap a z.request call so network-level failures (DNS, timeout, socket
 * reset, etc.) are turned into a normal z.errors.Error instead of an
 * unhandled exception. skipThrowForStatus only suppresses status-code
 * throwing - it does nothing for actual connection failures.
 */
const safeRequest = async (z, options, networkErrorMessage) => {
  try {
    return await z.request(options);
  } catch (err) {
    throw new z.errors.Error(
      `${networkErrorMessage}: ${err.message}`,
      'NetworkError',
      503
    );
  }
};

/**
 * Initial OAuth authorization-code exchange
 */
const getAccessToken = async (z, bundle) => {
  const response = await safeRequest(
    z,
    {
      url: TOKEN_URL,
      method: 'POST',

      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },

      body: {
        client_id: process.env.CLIENT_ID,
        client_secret: process.env.CLIENT_SECRET,

        grant_type: 'authorization_code',

        code: bundle.inputData.code,
        redirect_uri: bundle.inputData.redirect_uri,
        code_verifier: bundle.inputData.code_verifier,
      },

      // Prevent Zapier from automatically throwing the backend
      // response body for 4xx/5xx responses - we handle it ourselves.
      skipThrowForStatus: true,
    },
    'Could not reach ProofHub to complete authentication'
  );

  const { status } = response;
  const message = extractErrorMessage(response);

  // 429: ProofHub is rate-limiting the token exchange itself.
  if (status === 429) {
    const retryAfter = Number(response.headers?.['retry-after']) || 30;
    throw new z.errors.ThrottledError(
      'ProofHub is rate-limiting authentication requests. Retrying shortly.',
      retryAfter
    );
  }

  // 4xx: bad/expired code, wrong client credentials, user denied consent, etc.
  // This is a genuine "try connecting again" case.
  if (status >= 400 && status < 500) {
    throw new z.errors.Error(
      message
        ? `ProofHub rejected the authentication request: ${message}`
        : 'ProofHub authentication failed. Please try connecting again.',
      'AuthenticationError',
      status
    );
  }

  // 5xx: ProofHub's servers had a problem. Not the user's fault -
  // don't tell them their credentials are bad.
  if (status >= 500) {
    throw new z.errors.Error(
      'ProofHub is temporarily unavailable. Please try connecting again in a few minutes.',
      'ProofHubServerError',
      status
    );
  }

  if (!response.data?.access_token) {
    throw new z.errors.Error(
      'ProofHub did not return an access token. Please try connecting again.',
      'AuthenticationError',
      status
    );
  }

  return {
    access_token: response.data.access_token,
    refresh_token: response.data.refresh_token,
    expires_in: response.data.expires_in,
  };
};

/**
 * Refresh OAuth access token
 */
const refreshAccessToken = async (z, bundle) => {
  const response = await safeRequest(
    z,
    {
      url: TOKEN_URL,
      method: 'POST',

      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },

      body: {
        client_id: process.env.CLIENT_ID,
        client_secret: process.env.CLIENT_SECRET,

        grant_type: 'refresh_token',

        refresh_token: bundle.authData.refresh_token,
      },

      // Very important:
      // Do not let Zapier expose Laravel's raw 400/401 response.
      skipThrowForStatus: true,
    },
    // A network blip while refreshing is transient - it should NOT force
    // a reconnect, so this stays a normal (retryable) error, not RefreshAuthError.
    'Could not reach ProofHub to refresh the access token'
  );

  const { status } = response;

  /**
   * 429: being rate-limited on refresh. Ask Zapier to back off and retry
   * rather than erroring out or asking the user to reconnect.
   */
  if (status === 429) {
    const retryAfter = Number(response.headers?.['retry-after']) || 30;
    throw new z.errors.ThrottledError(
      'ProofHub is rate-limiting token refresh requests. Retrying shortly.',
      retryAfter
    );
  }
  if (status === 400 ) {
    throw new z.errors.RefreshAuthError(
      'Entered data is wrong please check and try again.',
      'ValidationError',
    );
  }

  if (status === 401 || status === 403) {
    throw new z.errors.RefreshAuthError(
      'ProofHub authentication failed. Please reconnect your account.',
      'AuthenticationError',
      status
    );
  }

  /**
   * Other 4xx (403, 404, 422...): something is wrong with the request
   * itself (revoked client, disabled integration, bad scope) rather than
   * necessarily the user's stored credentials. Surface it as a normal
   * error instead of forcing a reconnect loop that won't fix anything.
   */
  if (status >= 400 && status < 500) {
    throw new z.errors.Error(
      `ProofHub rejected the token refresh request (status ${status}).`,
      'AuthenticationError',
      status
    );
  }

  /**
   * 5xx: ProofHub's server had a problem refreshing the token. This is
   * transient - do NOT throw RefreshAuthError here, or every user gets
   * forced through a reconnect during a ProofHub outage.
   */
  if (status >= 500) {
    throw new z.errors.Error(
      'ProofHub is temporarily unavailable. Please try again shortly.',
      'ProofHubServerError',
      status
    );
  }

  /**
   * Successful HTTP response but no access token - treat as a genuine
   * auth problem since the token endpoint behaved unexpectedly.
   */
  if (!response.data?.access_token) {
    throw new z.errors.RefreshAuthError(
      'Please reconnect your ProofHub account.'
    );
  }

  return {
    access_token: response.data.access_token,

    // Some OAuth servers rotate refresh tokens.
    // If ProofHub does not return a new one, keep the old one.
    refresh_token:
      response.data.refresh_token ||
      bundle.authData.refresh_token,

    expires_in: response.data.expires_in,
  };
};

/**
 * Test the current ProofHub connection
 */
const test = async (z, bundle) => {
  const response = await safeRequest(
    z,
    {
      url: ME_URL,
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },

      // Prevent raw backend response from being thrown by Zapier.
      skipThrowForStatus: true,
    },

    'Could not reach ProofHub to verify the connection'
  );

  const { status } = response;

  if (status === 429) {
    const retryAfter = Number(response.headers?.['retry-after']) || 30;
    throw new z.errors.ThrottledError(
      'ProofHub is rate-limiting requests. Retrying shortly.',
      retryAfter
    );
  }
  if (status === 302) {

    throw new z.errors.ThrottledError(
      'Please reconnect your ProofHub account.',
      retryAfter
    );
  }


  /**
   * Do NOT throw RefreshAuthError here.
   *
   * RefreshAuthError is specifically useful when the OAuth
   * refresh token itself has failed. Throwing it from `test`
   * can make Zapier start the refresh flow unnecessarily.
   */
  if (status === 401 || status === 403) {
    throw new z.errors.Error(
      'ProofHub authentication failed. Please reconnect your account.',
      'AuthenticationError',
      status
    );
  }

  if (status >= 500) {
    throw new z.errors.Error(
      'ProofHub is temporarily unavailable. Please try again shortly.',
      'ProofHubServerError',
      status
    );
  }

  if (status !== 200) {
    throw new z.errors.Error(
      `Unexpected response from ProofHub while verifying the connection (status ${status}).`,
      'Error',
      status
    );
  }

  return response.data;
};

/**
 * Add Bearer token to API requests
 */
const includeBearerToken = (request, z, bundle) => {
  if (bundle.authData?.access_token) {
    request.headers = request.headers || {};

    request.headers.Authorization =
      `Bearer ${bundle.authData.access_token}`;
  }

  return request;
};

/**
 * Authentication configuration
 */
const authentication = {
  type: 'oauth2',

  oauth2Config: {
    authorizeUrl: {
      url: AUTHORIZE_URL,

      params: {
        redirect_uri: '{{bundle.inputData.redirect_uri}}',
        state: '{{bundle.inputData.state}}',
      },
    },

    getAccessToken,

    refreshAccessToken,

    // Zapier automatically refreshes the access token
    // when required.
    autoRefresh: true,

    // PKCE enabled.
    enablePkce: true,
  },

  fields: [],

  test,

  connectionLabel:
    'ProofHub - {{bundle.inputData.user_email}}',
};

module.exports = {
  authentication,
  includeBearerToken,
};