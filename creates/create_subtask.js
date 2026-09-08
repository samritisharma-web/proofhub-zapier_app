'use strict';

const { requestAction } = require('../utils/request_action');

const perform = async (z, bundle) => {
  const data = await requestAction(z, 'create_subtask', {
    task_id: bundle.inputData.task_id,
    wsid: bundle.inputData.wsid,
    project_id: bundle.inputData.project_id,
    title: bundle.inputData.title,
  });

  // Laravel should return the complete created subtask object.
  if (!data || typeof data !== 'object') {
    throw new z.errors.Error(
      'ProofHub returned an empty or invalid subtask response.',
      'InvalidResponseError',
      500
    );
  }

  // Return the complete subtask response so all fields are
  // available to subsequent Zap steps.
  return data;
};

module.exports = {
  key: 'create_subtask',
  noun: 'Subtask',

  display: {
    label: 'Create subtask',
    description: 'Creates a subtask under an existing task in ProofHub.',
  },

  operation: {
    inputFields: [
      {
        key: 'wsid',
        label: 'Workspace',
        type: 'string',
        required: true,
        dynamic: 'workspacesList.id.name',
        altersDynamicFields: true,
      },
      {
        key: 'project_id',
        label: 'Project',
        type: 'string',
        required: true,
        dynamic: 'ProjectsList.id.name',
        altersDynamicFields: true,
      },
      {
        key: 'task_id',
        label: 'Parent Task',
        type: 'string',
        required: true,
        dynamic: 'tasksList.id.name',
      },
      {
        key: 'title',
        label: 'Subtask Title',
        type: 'string',
        required: true,
      },
    ],

    perform,

    sample: {
      id: 659989593,
      task_id: '28518',
      name: 'zapier 1st task subtask',
      description: null,
      start_at: null,
      due_at: null,
      estimated_minutes: null,
      logged_minutes: 0,
      tags: [],
      priority: 'normal',
      task_type: null,

      parent: {
        id: 1664293399,
        task_id: '28516',
        name: 'zapier 1st task',
      },

      subtask_order: 2,
      progress: 0,
      completed: false,
      completed_at: null,
      assignee: null,
      subtasks_count: 0,
      comments_count: 0,
      attachments: [],

      project: {
        id: 274356102,
        name: 'zapier testing',
        color: '#EF4444',
      },

      collaborators: [],

      creator_info: {
        creator_type: 'webhook',
        created_by: {
          id: 1572220344,
          first_name: 'Diana',
          last_name: 'Runte',
          email: 'chris.phuser@yopmail.com',
        },
        created_by_email: null,
      },

      time_used: false,
      created_at: '2026-09-08T07:55:43Z',
      updated_at: '2026-09-08T07:55:43Z',
      custom_fields: [],
      last_subtask_level: false,
      constraint_type: 'asap',
    },
  },
};
