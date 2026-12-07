'use strict';

const { BASE_URL: PROOFHUB_BASE_URL } = require('../../config');

const handleProofHubError = (z, response) => {
  const data = response.data || {};

  if (response.status === 422) {
    const validationMessage =
      data.errors &&
      Object.values(data.errors)
        .flat()
        .find((message) => message);

    throw new z.errors.Error(
      validationMessage || data.message || 'Validation failed.',
      'InvalidRequest'
    );
  }

  if (response.status < 200 || response.status >= 300) {
    throw new z.errors.Error(
      data.message || 'ProofHub request failed.',
      'InvalidRequest'
    );
  }
};

const subscribe = async (z, bundle, event) => {
  const body = {
    event,
    wsid: bundle.inputData.wsid,
    project_id: bundle.inputData.project_id,
    url: bundle.targetUrl,
  };

  if (bundle.inputData.task_id) {
    body.task_id = bundle.inputData.task_id;
  }

  if (bundle.inputData.taskFields) {
    body.task_fields = bundle.inputData.taskFields;
  }

  const response = await z.request({
    url: `${PROOFHUB_BASE_URL}/zapier/triggers/subscribe`,
    method: 'POST',
    body,
    skipThrowForStatus: true,
  });

  z.console.log(`${event} SUBSCRIBE STATUS:`, response.status);
  z.console.log(`${event} SUBSCRIBE RESPONSE:`, response.data);

  handleProofHubError(z, response);

  return response.data;
};

const unsubscribe = async (z, bundle) => {
  const subscriptionId = bundle.subscribeData?.id;

  if (!subscriptionId) {
    return {};
  }

  const response = await z.request({
    url: `${PROOFHUB_BASE_URL}/zapier/triggers/subscribe/${subscriptionId}`,
    method: 'DELETE',
    skipThrowForStatus: true,
  });

  z.console.log('UNSUBSCRIBE STATUS:', response.status);
  z.console.log('UNSUBSCRIBE RESPONSE:', response.data);

  handleProofHubError(z, response);

  return response.data;
};

const getTriggerList = async (z, bundle, event) => {
  z.console.log('PROOFHUB_BASE_URL:', PROOFHUB_BASE_URL);
  z.console.log(
    'TRIGGER URL:',
    `${PROOFHUB_BASE_URL}/zapier/triggers`
  );
  const response = await z.request({
    url: `${PROOFHUB_BASE_URL}/zapier/triggers`,
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    params: {
      event,
      wsid: bundle.inputData.wsid,
      project_id: bundle.inputData.project_id,
    },
    skipThrowForStatus: true,
  });

  z.console.log(`${event} LIST STATUS:`, response.status);
  z.console.log(`${event} LIST RESPONSE:`, response.data);

  handleProofHubError(z, response);

  const data = response.data;
  if (data === 302) {

    throw new z.errors.ThrottledError(
      'Please reconnect your ProofHub account.',
      retryAfter
    );
  }
  return Array.isArray(data)
    ? data
    : data?.data || data?.original || [];
};

module.exports = {
  PROOFHUB_BASE_URL,
  handleProofHubError,
  subscribe,
  unsubscribe,
  getTriggerList,
};