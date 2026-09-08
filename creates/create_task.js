'use strict';

const perform = async (z, bundle) => {
  let response;

  try {
    response = await z.request({
      url: 'https://app.indev2.proofhub.com/oauth/ss_zapier/public/zapier/action',
      method: 'POST',
      body: {
        action: 'create_task',
        wsid: bundle.inputData.wsid,
        project_id: bundle.inputData.project_id,
        title: bundle.inputData.title,
        description: bundle.inputData.description,
      },
    });
  } catch (err) {
    throw new z.errors.Error(
      `Request to ProofHub failed: ${err.message}`,
      'RequestError',
      err.status || 500
    );
  }

  if (!response || !response.status) {
    throw new z.errors.Error(
      'No response received from ProofHub.',
      'NoResponseError',
      500
    );
  }

  if (response.status >= 400) {
    throw new z.errors.Error(
      response.data?.error || 'Failed to create task.',
      'CreateTaskError',
      response.status
    );
  }

  if (!response.data || typeof response.data !== 'object') {
    throw new z.errors.Error(
      'ProofHub returned an empty or invalid response body.',
      'InvalidResponseError',
      response.status
    );
  }

  return response.data;
};

module.exports = {
  key: 'create_task',
  noun: 'Task',

  display: {
    label: 'Create Task',
    description: 'Create a new task in ProofHub.',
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
      },
      {
        key: 'title',
        label: 'Task Title',
        type: 'string',
        required: true,
      },
      {
        key: 'description',
        label: 'Description',
        type: 'text',
        required: false,
      },
    ],

    perform,

    sample: {
      id: 323714010,
      task_id: '28512',
      name: 'sushant-channel created Samriti Sharma',
      description: 'sushant-channelndjfkhdjkfhsdjk',
      start_at: null,
      due_at: null,
      estimated_minutes: null,
      logged_minutes: 0,
      tags: [],
      priority: 'normal',
      progress: 0,
      completed: false,
      completed_at: null,
      assignee: null,
      subtasks_count: 0,
      comments_count: 0,
      attachments: [],
      section: {
        id: 2138214207,
        name: 'Section 1',
      },
      project: {
        id: 1283849675,
        name: 'New project',
        color: '#EF4444',
      },
    },
  },
};