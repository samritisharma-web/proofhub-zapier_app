'use strict';
const {
  cleanHtmlDescription,
} = require('../utils/helpers/sanitize');
const { BASE_URL } = require('../config');

const performSubscribe = async (z, bundle) => {
  z.console.log('===== SUBSCRIBE CALLED (move_to_section) =====');
  z.console.log('INPUT DATA:', bundle.inputData);
  z.console.log('TARGET URL:', bundle.targetUrl);

  const response = await z.request({
    url: `${BASE_URL}/zapier/triggers/subscribe`,
    method: 'POST',
    body: {
      event: 'move_to_section',
      wsid: bundle.inputData.wsid,
      project_id: bundle.inputData.project_id,
      section_id: bundle.inputData.section_id,
      url: bundle.targetUrl,
    },
  });

  z.console.log('SUBSCRIBE RESPONSE:', response.data);
  response.throwForStatus();
  return response.data;
};

const performUnsubscribe = async (z, bundle) => {
  const subscriptionId = bundle.subscribeData.id;

  z.console.log('===== TASK MOVED TO SECTION UNSUBSCRIBE =====', subscriptionId);

  const response = await z.request({
    url: `${BASE_URL}/zapier/triggers/subscribe/${subscriptionId}`,
    method: 'DELETE',
  });

  response.throwForStatus();
  return response.data;
};

const shapeTask = (raw = {}) => {
  const section = raw.section || {};
  const project = raw.project || {};

  return {
    ...raw,

    id:
      raw.id != null
        ? String(raw.id)
        : undefined,

    task_id:
      raw.task_id != null
        ? String(raw.task_id)
        : undefined,

    workspace_id:
      raw.workspace_id != null
        ? String(raw.workspace_id)
        : undefined,

    wsid:
      raw.workspace_id != null
        ? String(raw.workspace_id)
        : undefined,

    project_id:
      project.id != null
        ? String(project.id)
        : undefined,

    project_name:
      project.name || undefined,

    section_id:
      section.id != null
        ? String(section.id)
        : undefined,

    section_name:
      section.name || undefined,

    description: cleanHtmlDescription(raw.description),

    updated_at:
      raw.updated_at || undefined,
  };
};

const perform = async (z, bundle) => {
  const raw = bundle.cleanedRequest || {};

  z.console.log('===== TASK MOVED TO SECTION WEBHOOK RECEIVED =====');
  z.console.log('RAW PAYLOAD:', JSON.stringify(raw));

  const shaped = shapeTask(raw);

  z.console.log('SHAPED OUTPUT:', JSON.stringify(shaped));

  return [shaped];
};

const sample = {
  id: 1225993659,
  task_id: '28528',
  workspace_id: 243348095377,
  name: 'copying zapier task',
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
  subtasks_count: 2,
  comments_count: 0,
  attachments: [],
  section: {
    id: 345920104,
    name: 'section 1',
  },
  project: {
    id: 274356102,
    name: 'zapier testing',
    color: '#EF4444',
    section: {
      id: 345920104,
      name: 'section 1',
      color: '#737373',
    },
  },
  collaborators: [
    {
      id: 1572220344,
      first_name: 'Diana',
      last_name: 'Runte',
      email: 'chris.phuser@yopmail.com',
      profile_webp: 'https://app.indev2.proofhub.com/v5/ph_fixes_backend_stage/public/assets/user/profile/webp/1572220344_62a76106-383c-4737-a85b-869d62fa494b',
      profile_jpg: 'https://app.indev2.proofhub.com/v5/ph_fixes_backend_stage/public/assets/user/profile/jpg/1572220344_62a76106-383c-4737-a85b-869d62fa494b',
    },
  ],
  creator_info: {
    creator_type: 'member',
    created_by: {
      id: 1572220344,
      first_name: 'Diana',
      last_name: 'Runte',
      email: 'chris.phuser@yopmail.com',
      profile_webp: 'https://app.indev2.proofhub.com/v5/ph_fixes_backend_stage/public/assets/user/profile/webp/1572220344_62a76106-383c-4737-a85b-869d62fa494b',
      profile_jpg: 'https://app.indev2.proofhub.com/v5/ph_fixes_backend_stage/public/assets/user/profile/jpg/1572220344_62a76106-383c-4737-a85b-869d62fa494b',
    },
    created_by_email: null,
  },
  time_used: false,
  recurrence_rule: null,
  rrule_previous_task_id: null,
  rrule_previous_task_external_id: null,
  rrule_previous_task_name: null,
  created_at: '2026-09-08T08:35:07Z',
  updated_at: '2026-09-14T11:03:02Z',
  custom_fields: [],
  last_subtask_level: false,
  constraint_type: 'asap',
};

const performList = async (z, bundle) => {
  z.console.log('===== TASK MOVED TO SECTION - performList =====');

  const { wsid, project_id, section_id } = bundle.inputData;

  // Only attempt a live call when a section has actually been selected —
  // without it there's no meaningful trigger URL to hit.
  if (section_id) {
    try {
      const response = await z.request({
        url: `${BASE_URL}/zapier/triggers`,
        method: 'GET',
        params: {
          event: 'move_to_section',
          wsid,
          project_id,
          section_id,
        },
      });

      const results = response.data && response.data.data ? response.data.data : [];

      if (Array.isArray(results) && results.length > 0 && results[0]) {
        z.console.log('performList: live data returned, using it');

        return results;
      }

      z.console.log('performList: live call returned empty, falling back to sample');
    } catch (err) {
      z.console.log(`performList: live call failed (${err.message}), falling back to sample`);
    }
  } else {
    z.console.log('performList: no section_id provided, using sample');
  }

  return [sample];
};

module.exports = {
  key: 'task_moved_to_section',
  noun: 'Task',

  display: {
    label: 'Task Moved to Section',
    description: 'Triggers instantly when a task is moved to another section in ProofHub.',
  },

  operation: {
    type: 'hook',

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
        key: 'section_id',
        label: 'Section',
        type: 'string',
        required: true,
        dynamic: 'sectionsList.id.name',
      },
    ],

    performSubscribe,
    performUnsubscribe,
    perform,
    performList,

    sample,
  },
};