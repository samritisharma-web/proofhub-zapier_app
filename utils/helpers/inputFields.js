'use strict';

const taskInputFields = [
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
];

const commentInputFields = [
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
    required: false,
    dynamic: 'tasksList.id.name',
  },
];

const updatedTaskInputFields = [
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
    altersDynamicFields: true,
  },
  {
    key: 'taskFields',
    label: 'Task Fields',
    type: 'string',
    list: true,
    required: true,
    dynamic: 'taskFields.id.name',
  },
];

module.exports = {
  taskInputFields,
  commentInputFields,
  updatedTaskInputFields,
};