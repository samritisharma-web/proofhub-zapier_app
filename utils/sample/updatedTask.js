'use strict';

const {
  getTriggerList,
} = require('../helpers/proofhub');

const shapeUpdatedTask = (raw = {}) => {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  let item = raw;

  if (
    raw.item_json &&
    typeof raw.item_json === 'object' &&
    !Array.isArray(raw.item_json)
  ) {
    item = raw.item_json;
  }

  const rawId =
    item.id ??
    raw.item_id ??
    raw.task_id ??
    raw.id;

  const workspaceId =
    item.wsid ??
    item.ws_id ??
    item.workspace_id ??
    raw.wsid ??
    raw.ws_id ??
    raw.workspace_id;

  const projectId =
    item.project_id ??
    raw.project_id ??
    item.project?.id ??
    raw.project?.id;

  const updatedAt =
    item.last_activity_at ??
    raw.last_activity_at ??
    item.updated_at ??
    raw.updated_at ??
    new Date().toISOString();

  return {
    ...raw,
    ...item,

    // Unique ID helps Zapier identify each update as a new event
    id:
      rawId != null
        ? `${rawId}-${updatedAt}`
        : undefined,

    task_id:
      rawId != null
        ? String(rawId)
        : undefined,

    name:
      item.name ??
      item.title ??
      raw.name ??
      (rawId != null
        ? `Task #${rawId}`
        : undefined),

    description:
      item.description ??
      raw.description ??
      undefined,

    wsid:
      workspaceId != null
        ? String(workspaceId)
        : undefined,

    project_id:
      projectId != null
        ? String(projectId)
        : undefined,

    updated_at: updatedAt,
  };
};

const performUpdatedTask = async (z, bundle) => {
  const raw = bundle.cleanedRequest || {};

  z.console.log(
    'RAW UPDATED TASK PAYLOAD:',
    JSON.stringify(raw)
  );

  const task = shapeUpdatedTask(raw);

  z.console.log(
    'SHAPED UPDATED TASK:',
    JSON.stringify(task)
  );

  return task ? [task] : [];
};

const performUpdatedTaskList = async (
  z,
  bundle,
  event
) => {
  const list = await getTriggerList(
    z,
    bundle,
    event
  );

  const validTasks = (list || [])
    .filter(
      (task) =>
        task &&
        typeof task === 'object'
    )
    .map(shapeUpdatedTask)
    .filter(Boolean);

  z.console.log(
    'UPDATED TASK TEST RECORDS:',
    JSON.stringify(validTasks)
  );

  return validTasks;
};

module.exports = {
  shapeUpdatedTask,
  performUpdatedTask,
  performUpdatedTaskList,
};