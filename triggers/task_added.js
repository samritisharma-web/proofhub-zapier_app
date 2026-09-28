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

const EVENT = 'task_added';

module.exports = {
  key: EVENT,
  noun: 'Task added',

  display: {
    label: 'Task Added',
    description:
      'Triggers instantly when a new task is added in ProofHub.',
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

    sample: sampleTask,
  },
};