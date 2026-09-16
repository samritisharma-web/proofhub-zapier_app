'use strict';

/**
 * Shared ProofHub -> Zapier error handling.
 *
 * Use this in EVERY file that calls z.request() against ProofHub:
 * authentication.js, triggers/*.js, creates/*.js, searches/*.js.
 *
 * Usage:
 *
 *   const { handleProofHubError } = require('../helpers/handleProofHubError');
 *
 *   const response = await z.request({
 *     url: SOME_URL,
 *     method: 'GET',
 *     skipThrowForStatus: true, // required so z doesn't auto-throw before we inspect it
 *   });
 *
 *   handleProofHubError(z, response);
 *
 *   // only reached if response.status is 2xx
 *   return response.data;
 */

/**
 * Inspects a ProofHub response and throws the correct z.errors.* type
 * based on status code. Does nothing if the response is 2xx.
 *
 * @param {object} z - the Zapier `z` object
 * @param {object} response - result of z.request(...)
 */
const handleProofHubError = (z, response) => {
  const status = response.status;
  const data = response.data || {};

  // Success — nothing to do.
  if (status >= 200 && status < 300) {
    return;
  }

  z.console.log(`ProofHub error ${status}:`, JSON.stringify(data));

  switch (status) {
    // ---------------------------------------------------------------
    // 401 — auth failed / expired / workspace not found in config.
    // Throwing RefreshAuthError tells Zapier to attempt a token refresh
    // (if autoRefresh is on) and, failing that, prompts reconnect.
    // ---------------------------------------------------------------
    case 401: {
      const message =
        data.error_description ||
        data.error ||
        data.message ||
        'Authentication failed. Please reconnect your ProofHub account.';

      throw new z.errors.RefreshAuthError(message);
    }

    // ---------------------------------------------------------------
    // 400 — malformed request (e.g. OAuth "Missing code", bad params).
    // Not an auth problem, so surface it as a normal error, not
    // RefreshAuthError (that would trigger pointless reconnect loops).
    // ---------------------------------------------------------------
    case 400: {
      const message =
        data.error_description ||
        data.error ||
        data.message ||
        'The request was invalid.';

      throw new z.errors.Error(message, data.error || 'InvalidRequest', 400);
    }

    // ---------------------------------------------------------------
    // 422 — Laravel-style validation errors: { message, errors: {...} }
    // ---------------------------------------------------------------
    case 422: {
      const firstFieldError =
        data.errors &&
        Object.values(data.errors)
          .flat()
          .find((msg) => msg);

      const message = firstFieldError || data.message || 'Validation failed.';

      throw new z.errors.Error(message, 'InvalidRequest', 422);
    }

    // ---------------------------------------------------------------
    // 404 — resource not found (task, project, subscription, etc.)
    // ---------------------------------------------------------------
    case 404: {
      const message = data.error_description || data.message || 'Resource not found.';
      throw new z.errors.Error(message, 'NotFound', 404);
    }

    // ---------------------------------------------------------------
    // Anything else (403, 429, 500, etc.)
    // ---------------------------------------------------------------
    default: {
      const message =
        data.error_description ||
        data.error ||
        data.message ||
        `ProofHub request failed with status ${status}.`;

      throw new z.errors.Error(message, data.error || 'ProofHubError', status);
    }
  }
};

module.exports = { handleProofHubError };