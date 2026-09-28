'use strict';
const handleRateLimit = require('../utils/handleRateLimit');
const { BASE_URL } = require('../config');

const listProjects = async (z, bundle) => {
  const response = await z.request({
    url: `${BASE_URL}/zapier/search`,
    method: 'GET',
    params: {
      type: 'projects',
      wsid: bundle.inputData.wsid,
    },
  });

  handleRateLimit(z, response);

  const projects =
    response.data.original ||
    response.data.data ||
    response.data;

  return projects.map((pr) => ({
    id: String(pr.id),
    name: pr.name,
  }));
};
module.exports = {
  key: 'Projects',
  noun: 'project',
  list: {
    display: {
      label: 'New Project in resource',
      description: 'Lists projects for dropdown.',
      hidden: true,
    },
    operation: {
      perform: listProjects,
      sample: { id: 1, name: 'Sample Project' },
    },
  },
};