'use strict';

const { requestAction } = require('../utils/request_action');

const perform = async (z, bundle) => {
  const data = await requestAction(z, 'mark_as_done', {
    task_id: bundle.inputData.task_id,
    project_id: bundle.inputData.project_id,
    wsid: bundle.inputData.wsid,
    
  });

  if (!data || typeof data !== 'object') {
    throw new z.errors.Error(
      'ProofHub returned an empty or invalid task response.',
      'InvalidResponseError',
      500
    );
  }

  return data;
};

module.exports = {
  key: 'mark_as_done',
  noun: 'Task',

  display: {
    label: 'Mark task as done',
    description: 'Marks an existing task as completed in ProofHub.',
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
        label: 'Task',
        type: 'string',
        required: true,
        dynamic: 'tasksList.id.name',
      },
    ],

    perform,

    sample: {
      id: 1664293399,
      task_id: '28516',
      name: 'zapier 1st task',
      description: null,
      start_at: null,
      due_at: null,
      estimated_minutes: null,
      logged_minutes: 0,
      tags: [],
      priority: 'normal',

      task_type: {
        id: 1477542945,
        name: 'Task',
        icon: 'task',
        color: '#737373',
      },

      progress: 0,
      completed: false,
      completed_at: null,

      assignee: null,
      subtasks_count: 7,
      comments_count: 0,
      attachments: [],

      section: {
        id: 1711815683,
        name: 'Untitled',
      },

      project: {
        id: 274356102,
        name: 'zapier testing',
        color: '#EF4444',
        section: {
          id: 1711815683,
          name: 'Untitled',
          color: '#737373',
        },
      },

      collaborators: [
        {
          id: 1572220344,
          first_name: 'Diana',
          last_name: 'Runte',
          email: 'chris.phuser@yopmail.com',
        },
      ],

      creator_info: {
        creator_type: 'member',
        created_by: {
          id: 1572220344,
          first_name: 'Diana',
          last_name: 'Runte',
          email: 'chris.phuser@yopmail.com',
        },
        created_by_email: null,
      },

      time_used: false,
      recurrence_rule: null,
      rrule_previous_task_id: null,
      rrule_previous_task_external_id: null,
      rrule_previous_task_name: null,

      created_at: '2026-09-08T07:51:35Z',
      updated_at: '2026-09-08T10:25:30Z',

      custom_fields: [],
      last_subtask_level: false,
      constraint_type: 'asap',
    },
  },
};