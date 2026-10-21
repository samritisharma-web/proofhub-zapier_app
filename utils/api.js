'use strict';

const API_BASE_URL = process.env.BASE_URL;



if (!API_BASE_URL) {
  throw new Error('BASE_URL environment variable is not configured');
}

const request = async (z, endpoint, body) => {
  const response = await z.request({
    url: `${API_BASE_URL}/${endpoint}`,
    method: 'POST',

    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },

    body,

    // We need to inspect ProofHub's custom error response,
    // including HTTP 401 + error.code 1115.
    skipThrowForStatus: true,
  });

  const data = response.data;

  /*
   * ProofHub custom authentication error.
   *
   * HTTP 401 itself is not what we use to identify the error.
   * We check ProofHub's application error code 1115.
   */
  if (
    data?.success === false &&
    data?.error?.code === 1115
  ) {
    throw new z.errors.Error(
      data.error.message || 'Unauthenticated.',
      'AuthenticationError',
      response.status || 401
    );
  }

  /*
   * Other HTTP errors.
   */
  if (response.status >= 400) {
    throw new z.errors.Error(
      data?.error?.message ||
        data?.error ||
        'ProofHub request failed.',
      'ProofHubError',
      response.status
    );
  }

  /*
   * Invalid/empty response.
   */
  if (!data || typeof data !== 'object') {
    throw new z.errors.Error(
      'ProofHub returned an empty or invalid response.',
      'InvalidResponseError',
      response.status || 500
    );
  }

  return data;
};


/**
 * Generic ProofHub action request.
 *
 * Example:
 * requestAction(z, bundle, 'create_task', [
 *   'wsid',
 *   'project_id',
 *   'title',
 *   'description',
 * ]);
 */
const requestAction = async (z, bundle, action, fields = []) => {
  const body = {
    action,
  };

  fields.forEach((field) => {
    if (bundle.inputData[field] !== undefined) {
      body[field] = bundle.inputData[field];
    }
  });

  return request(z, 'action', body);
};


module.exports = {
  request,
  requestAction,
};