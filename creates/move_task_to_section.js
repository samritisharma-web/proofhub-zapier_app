'use strict';

const { requestAction } = require('../utils/request_action');

const perform = async (z, bundle) => {
  const data = await requestAction(z, 'move_task_to_section', {
    task_id: bundle.inputData.task_id,
    wsid: bundle.inputData.wsid,
    project_id: bundle.inputData.project_id,
    section_id: bundle.inputData.section_id,
    
  });

  if (!data || typeof data !== 'object') {
    throw new z.errors.Error(
      'Invalid response received while moving the task to section.'
    );
  }

  // Return the actual ProofHub task response.
  // This is dynamic and will be available to subsequent Zap steps.
  return data;
};

module.exports = {
  key: 'move_task_to_section',
  noun: 'Task',

  display: {
    label: 'Move Task to Section',
    description: 'Moves an existing task to a different section in ProofHub.',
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
      {
        key: 'section_id',
        label: 'Section',
        type: 'string',
        required: true,
        dynamic: 'sectionsList.id.name',
      },
    ],

    perform,

    sample: {
      id: 1664293399,
      task_id: '28516',
      name: 'task move to section updated Siddharth Dhyani',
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

      assignee: {
        id: 630080953,
        first_name: 'Akshay',
        last_name: 'Rana',
        email: 'akshay.rana@sdplabs.com',
        profile_webp:
          'https://app.indev2.proofhub.com/oauth/ph_fixes_backend_stage/public/assets/user/profile/webp/630080953_dc80f5de-2718-4781-bd7e-0483563e35fd',
        profile_jpg:
          'https://app.indev2.proofhub.com/oauth/ph_fixes_backend_stage/public/assets/user/profile/jpg/630080953_dc80f5de-2718-4781-bd7e-0483563e35fd',
      },

      subtasks_count: 7,
      comments_count: 0,
      attachments: [],

      section: {
        id: 1711815683,
        name: 'Section',
      },

      project: {
        id: 274356102,
        name: 'zapier testing',
        color: '#EF4444',
        section: {
          id: 1711815683,
          name: 'Section',
          color: '#737373',
        },
      },

      collaborators: [
        {
          id: 630080953,
          first_name: 'Akshay',
          last_name: 'Rana',
          email: 'akshay.rana@sdplabs.com',
          profile_webp:
            'https://app.indev2.proofhub.com/oauth/ph_fixes_backend_stage/public/assets/user/profile/webp/630080953_dc80f5de-2718-4781-bd7e-0483563e35fd',
          profile_jpg:
            'https://app.indev2.proofhub.com/oauth/ph_fixes_backend_stage/public/assets/user/profile/jpg/630080953_dc80f5de-2718-4781-bd7e-0483563e35fd',
        },
        {
          id: 1572220344,
          first_name: 'Diana',
          last_name: 'Runte',
          email: 'chris.phuser@yopmail.com',
          profile_webp:
            'https://app.indev2.proofhub.com/oauth/ph_fixes_backend_stage/public/assets/user/profile/webp/1572220344_62a76106-383c-4737-a85b-869d62fa494b',
          profile_jpg:
            'https://app.indev2.proofhub.com/oauth/ph_fixes_backend_stage/public/assets/user/profile/jpg/1572220344_62a76106-383c-4737-a85b-869d62fa494b',
        },
      ],

      creator_info: {
        creator_type: 'member',
        created_by: {
          id: 1572220344,
          first_name: 'Diana',
          last_name: 'Runte',
          email: 'chris.phuser@yopmail.com',
          profile_webp:
            'https://app.indev2.proofhub.com/oauth/ph_fixes_backend_stage/public/assets/user/profile/webp/1572220344_62a76106-383c-4737-a85b-869d62fa494b',
          profile_jpg:
            'https://app.indev2.proofhub.com/oauth/ph_fixes_backend_stage/public/assets/user/profile/jpg/1572220344_62a76106-383c-4737-a85b-869d62fa494b',
        },
        created_by_email: null,
      },

      time_used: false,
      recurrence_rule: null,
      rrule_previous_task_id: null,
      rrule_previous_task_external_id: null,
      rrule_previous_task_name: null,

      created_at: '2026-09-08T07:51:35Z',
      updated_at: '2026-09-08T11:22:44Z',

      custom_fields: [],
      last_subtask_level: false,
      constraint_type: 'asap',
    },
  },
};