'use strict';

const { requestAction } = require('../utils/request_action');

const perform = async (z, bundle) => {
  const data = await requestAction(z, 'task_updated', {
    wsid: bundle.inputData.wsid,
    project_id: bundle.inputData.project_id,
    task_id: bundle.inputData.task_id,
    title: bundle.inputData.title,
    description: bundle.inputData.description,
    // completed: bundle.inputData.completed,
    assignee_id: bundle.inputData.assignee_id,
    due_date_type: bundle.inputData.due_date_type,
    due_at: bundle.inputData.due_at,
    start_at: bundle.inputData.start_at,
    followers: bundle.inputData.followers,
    // tags: bundle.inputData.tags,
    rich_text: bundle.inputData.rich_text,
    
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
  key: 'task_updated',
  noun: 'Task',

  display: {
    label: 'Update Task',
    description: 'Updates an existing task in ProofHub.',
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
      // {
      //   key: 'completed',
      //   label: 'Mark as Complete',
      //   type: 'boolean',
      //   required: false,
      // },
      {
        key: 'title',
        label: 'Task Name',
        type: 'string',
        required: false,
      },
      {
        key: 'assignee_id',
        label: 'Assignee',
        type: 'string',
        required: false,
        dynamic: 'usersList.id.name',
      },
      {
        key: 'due_at',
        label: 'Due at',
        type: 'datetime',
        required: false,
        helpText:
          'Enter the due date and time, for example: 2026-08-20 15:30',
      },
      {
        key: 'start_at',
        label: 'Start at',
        type: 'datetime',
        required: false,
        helpText:
          'Enter the start date and time, for example: 2026-08-20 15:30',
      },
      // {
      //   key: 'tags',
      //   label: 'Tags',
      //   type: 'string',
      //   list: true,
      //   required: false,
      //   dynamic: 'tagsList.id.name',
      // },
      {
        key: 'description',
        label: 'Description',
        type: 'text',
        required: false,
      },
    ],

    perform,

    sample: {
      id: 1664293399,
      task_id: '28516',
      name: 'add new message updated Siddharth Dhyani',
      description: null,
      start_at: null,
      due_at: null,
      estimated_minutes: null,
      logged_minutes: 0,
      // tags: [],
      priority: 'normal',
      task_type: {
        id: 1477542945,
        name: 'Task',
        icon: 'task',
        color: '#737373',
      },
      progress: 0,
      // completed: false,
      completed_at: null,
      assignee: {
        id: 630080953,
        first_name: 'Akshay',
        last_name: 'Rana',
        email: 'akshay.rana@sdplabs.com',
      },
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
          id: 630080953,
          first_name: 'Akshay',
          last_name: 'Rana',
          email: 'akshay.rana@sdplabs.com',
        },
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
      updated_at: '2026-09-08T11:15:21Z',
      custom_fields: [],
      last_subtask_level: false,
      constraint_type: 'asap',
    },
  },
};