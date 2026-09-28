'use strict';

const handleRateLimit = require('../utils/handleRateLimit');
const { BASE_URL } = require('../config');

const listWorkspaces = async (z, bundle) => {
  const response = await z.request({
    url: `${BASE_URL}/zapier/search`,
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    params: {
      type: 'workspaces',
    },
  });

  handleRateLimit(z, response);

  response.throwForStatus();

  const workspaces =
    response.data.original ||
    response.data.data ||
    response.data;

  return workspaces.map((ws) => ({
    id: String(ws.wsid),
    name: ws.name,
  }));
};

module.exports = {
  key: 'workspaces',
  noun: 'Workspace',

  list: {
    display: {
      label: 'Workspace',
      hidden: true,
    },

    operation: {
      perform: listWorkspaces,

      sample: {
        id: '609755230109',
        name: 'Sample Workspace',
      },
    },
  },
};