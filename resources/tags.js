'use strict';
const handleRateLimit = require('../utils/handleRateLimit');
const { BASE_URL } = require('../config');

const listTags = async (z, bundle) => {
  const response = await z.request({
    url: `${BASE_URL}/zapier/search`,
    method: 'GET',
    params: {
      type: 'tags',
      wsid: bundle.inputData.wsid,
      project_id: bundle.inputData.project_id,
      task_id: bundle.inputData.task_id,
    },
  });

  handleRateLimit(z, response);
  return response.data.original.data.map((tag) => ({
    id: String(tag.id),
    name: tag.name,
  }));
};

module.exports = {
  key: 'tags',
  noun: 'Tag',

  list: {
    display: {
      label: 'New Tag',
      description: 'Lists tags for dropdown.',
      hidden: true,
    },

    operation: {
      perform: listTags,

      sample: {
        id: '1',
        name: 'Sample Tag',
      },
    },
  },
};