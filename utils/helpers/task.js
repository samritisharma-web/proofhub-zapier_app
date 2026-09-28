'use strict';

const getTaskPayload = (raw = {}) => {
  let payload = raw;

  if (Array.isArray(raw.data) && raw.data.length) {
    payload = raw.data[0];
  } else if (
    raw.data &&
    typeof raw.data === 'object' &&
    !Array.isArray(raw.data)
  ) {
    payload = raw.data;
  }

  if (
    payload.item_json &&
    typeof payload.item_json === 'object' &&
    !Array.isArray(payload.item_json)
  ) {
    payload = payload.item_json;
  }

  return payload;
};

const shapeTask = (raw = {}) => {
  const item = getTaskPayload(raw);

  const taskId =
    item.id ??
    raw.item_id ??
    raw.task_id ??
    raw.id;

  const project =
    item.project ??
    raw.project ??
    null;

  const assignee =
    item.assignee ??
    raw.assignee ??
    null;

  const section =
    item.section ??
    raw.section ??
    null;

  const projectId =
    item.project_id ??
    raw.project_id ??
    project?.id ??
    null;

  const workspaceId =
    item.wsid ??
    item.workspace_id ??
    raw.wsid ??
    raw.workspace_id ??
    null;

  return {
    ...raw,
    ...item,

    id: taskId != null ? String(taskId) : undefined,
    task_id: taskId != null ? String(taskId) : undefined,

    name:
      item.name ??
      item.title ??
      raw.name ??
      raw.title ??
      undefined,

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

    project,
    assignee,
    section,
  };
};

const performTask = async (z, bundle) => {
  const raw = bundle.cleanedRequest || {};

  z.console.log(
    'RAW TASK PAYLOAD:',
    JSON.stringify(raw)
  );

  const task = shapeTask(raw);

  z.console.log(
    'SHAPED TASK:',
    JSON.stringify(task)
  );

  return [task];
};

const performTaskList = async (z, bundle, event) => {
  const list = await require('./proofhub').getTriggerList(
    z,
    bundle,
    event
  );

  // Remove any null/undefined entries ProofHub might return
  const validItems = (list || []).filter(Boolean);

  // If nothing valid comes back, let Zapier fall back to sample data
  if (!validItems.length) {
    return [];
  }

  return validItems
    .map(shapeTask)
    .filter(Boolean); // in case shapeTask itself returns null for bad data
};

module.exports = {
  getTaskPayload,
  shapeTask,
  performTask,
  performTaskList,
};