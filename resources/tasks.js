'use strict';
const handleRateLimit = require('../utils/handleRateLimit');
const { BASE_URL } = require('../config');

const listTasks = async (z, bundle) => {
  const response = await z.request({
    url: `${BASE_URL}/zapier/search`,
    method: 'GET',
    params: {
      type: 'tasks',
      wsid: bundle.inputData.wsid,
      project_id: bundle.inputData.project_id,
      id: bundle.inputData.task_id,
      task_id: bundle.inputData.task_id,
    },
  });

  handleRateLimit(z, response);

  return response.data.original.map((task) => ({
    // Zapier internal ID
    id: String(task.id),

    // Field that user sees/uses in Zapier
    task_id: String(task.task_id),

    name: task.name,
  }));
};

module.exports = {
  key: 'tasks',
  noun: 'Task',

  list: {
    display: {
      label: 'Find Task',
      description: 'Search for tasks.',
      hidden: true,
    },

    operation: {
      perform: listTasks,

      sample: {
        id: '725',
        task_id: '725',
        name: 'new task to test zap trigger15',
      },
    },
  },
};