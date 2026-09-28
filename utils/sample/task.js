'use strict';

const sampleTask = {
  id: '10001',
  task_id: '10001',

  workspace_id: '20001',
  wsid: '20001',

  name: 'Sample Task',
  description: 'Sample task description',

  start_at: '2026-09-17T09:00:00Z',
  due_at: '2026-09-18T09:00:00Z',

  estimated_minutes: 120,
  logged_minutes: 30,

  priority: 'high',
  progress: 25,
  completed: false,
  completed_at: null,

  project_id: '30001',

  project: {
    id: '30001',
    name: 'Sample Project',
    color: '#EF4444',

    section: {
      id: '40001',
      name: 'Sample Section',
      color: '#737373',
    },
  },

  section: {
    id: '40001',
    name: 'Sample Section',
  },

  task_type: {
    id: '50001',
    name: 'Task',
    icon: 'task',
    color: '#737373',
  },

  assignee: {
    id: '60001',
    first_name: 'Sample',
    last_name: 'User',
    email: 'sample@example.com',
    profile_webp: 'https://example.com/profile.webp',
    profile_jpg: 'https://example.com/profile.jpg',
  },

  tags: [
    {
      id: '70001',
      name: 'Sample Tag',
      color: '#ff0000',
    },
  ],

  collaborators: [],

  attachments: [],

  creator_info: {
    creator_type: 'member',

    created_by: {
      id: '60001',
      first_name: 'Sample',
      last_name: 'User',
      email: 'sample@example.com',
    },

    created_by_email: null,
  },

  subtasks_count: 0,
  comments_count: 0,

  time_used: true,

  recurrence_rule: null,
  rrule_previous_task_id: null,
  rrule_previous_task_external_id: null,
  rrule_previous_task_name: null,

  custom_fields: [],

  last_subtask_level: false,
  constraint_type: 'asap',

  created_at: '2026-09-17T09:00:00Z',
  updated_at: '2026-09-17T09:30:00Z',
};

module.exports = {
  sampleTask,
};