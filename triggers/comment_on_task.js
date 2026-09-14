'use strict';

const performSubscribe = async (z, bundle) => {
  z.console.log('===== SUBSCRIBE CALLED (comment_on_task) =====');
  z.console.log('INPUT DATA:', bundle.inputData);
  z.console.log('TARGET URL:', bundle.targetUrl);

  const response = await z.request({
    url: 'https://app.indev2.proofhub.com/oauth/ss_zapier/public/zapier/triggers/subscribe',
    method: 'POST',
    body: {
      event: 'comment_on_task',
      wsid: bundle.inputData.wsid,
      project_id: bundle.inputData.project_id,
      task_id: bundle.inputData.task_id,
      url: bundle.targetUrl,
    },
  });

  z.console.log('SUBSCRIBE RESPONSE:', response.data);
  response.throwForStatus();
  return response.data;
};

const performUnsubscribe = async (z, bundle) => {
  const subscriptionId = bundle.subscribeData.id;

  const response = await z.request({
    url: `https://app.indev2.proofhub.com/oauth/ss_zapier/public/zapier/triggers/subscribe/${subscriptionId}`,
    method: 'DELETE',
  });

  response.throwForStatus();
  return response.data;
};

const shapeComment = (raw = {}) => {
  const item = raw.item_json || {};

  const commentId = raw.item_id != null ? raw.item_id : raw.id;

  const workspaceId =
    raw.wsid != null
      ? raw.wsid
      : raw.workspace_id != null
        ? raw.workspace_id
        : undefined;

  const taskId =
    raw.task_id != null
      ? raw.task_id
      : raw.task?.id != null
        ? raw.task.id
        : undefined;

  const userId =
    raw.user_id != null
      ? raw.user_id
      : raw.action_by != null
        ? raw.action_by
        : raw.created_by?.id != null
          ? raw.created_by.id
          : undefined;

  const decodeHtmlToText = (html = '') => {
    return html
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<[^>]*>/g, '')
      .trim();
  };

  return {
    ...raw,
    ...item,

    id: commentId != null ? String(commentId) : undefined,
    comment_id: commentId != null ? String(commentId) : undefined,

    comment: decodeHtmlToText(
      raw.comment ||
      item.comment ||
      raw.content ||
      item.content ||
      raw.text ||
      item.text ||
      ''
    ),

    wsid: workspaceId != null ? String(workspaceId) : undefined,

    workspace_id:
      workspaceId != null ? String(workspaceId) : undefined,

    project_id:
      raw.project_id != null ? String(raw.project_id) : undefined,

    task_id:
      taskId != null ? String(taskId) : undefined,

    user_id:
      userId != null ? String(userId) : undefined,

    created_at:
      raw.created_at ||
      raw.last_activity_at ||
      undefined,

    updated_at:
      raw.updated_at || undefined,
  };
};
const perform = async (z, bundle) => {
  const raw = bundle.cleanedRequest || {};

  z.console.log('===== COMMENT ON TASK =====');
  z.console.log('Raw comment payload:', raw);

  const shaped = shapeComment(raw);

  z.console.log('Shaped output:', shaped);

  return [shaped];
};

const performList = async (z, bundle) => {
  const response = await z.request({
    url: 'https://app.indev2.proofhub.com/oauth/ss_zapier/public/zapier/triggers',
    method: 'GET',
    params: {
      event: 'comment_on_task',
      wsid: bundle.inputData.wsid,
      project_id: bundle.inputData.project_id,
      task_id: bundle.inputData.task_id,
    },
  });

  response.throwForStatus();

  const data = response.data;
  const list = Array.isArray(data) ? data : data.data || [];

  return list.map(shapeComment);
};

module.exports = {
  key: 'comment_on_task',
  noun: 'Comment',

  display: {
    label: 'Comment on Task',
    description: 'Triggers instantly when a comment is added to a task in ProofHub.',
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
        key: 'task_id',
        label: 'Task',
        type: 'string',
        required: false,
        dynamic: 'tasksList.id.name',
      },
    ],

    performSubscribe,
    performUnsubscribe,
    perform,
    performList,

    sample: {
      id: '7805',
      comment_id: '7805',
      comment: 'Sample comment',
      wsid: '4598',
      project_id: '36290',
      task_id: '101416',
      user_id: '3725',
      action_by: '3725',
      created_at: '2026-08-26T10:40:00.391329Z',
    },
  },
};