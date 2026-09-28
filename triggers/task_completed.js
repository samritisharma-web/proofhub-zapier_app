'use strict';

const {
  subscribe,
  unsubscribe,
} = require('../utils/helpers/proofhub');

const {
  performTask,
  performTaskList,
} = require('../utils/helpers/task');

const { taskInputFields } = require('../utils/helpers/inputFields');

const { sampleTask } = require('../utils/sample/task');

const EVENT = 'completed_task';

module.exports = {
  key: EVENT,
  noun: 'Task',

  display: {
    label: 'Task Completed',
    description:
      'Triggers instantly when a task is completed in ProofHub.',
  },

  operation: {
    type: 'hook',

    inputFields: taskInputFields,

    performSubscribe: (z, bundle) =>
      subscribe(z, bundle, EVENT),

    performUnsubscribe: unsubscribe,

    perform: performTask,

    performList: (z, bundle) =>
      performTaskList(z, bundle, EVENT),

    sample: {
      ...sampleTask,
      completed: true,
      progress: 100,
      completed_at: '2026-09-17T10:00:00Z',
      status: 'completed',
    },
  },
};