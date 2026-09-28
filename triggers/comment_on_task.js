'use strict';
const { BASE_URL } = require('../config');

const performSubscribe = async (z, bundle) => {
  z.console.log('===== SUBSCRIBE CALLED (comment_on_task) =====');
  z.console.log('INPUT DATA:', bundle.inputData);
  z.console.log('TARGET URL:', bundle.targetUrl);

  const response = await z.request({
    url: `${BASE_URL}/zapier/triggers/subscribe`,
    method: 'POST',
    body: {
      event: 'comment_on_task',
      wsid: bundle.inputData.wsid,
      project_id: bundle.inputData.project_id,
      // task_id: bundle.inputData.task_id,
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
    url: `${BASE_URL}/zapier/triggers/subscribe/${subscriptionId}`,
    method: 'DELETE',
  });

  response.throwForStatus();
  return response.data;
};

const shapeComment = (raw = {}) => {
  // Ignore null/invalid records
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const item =
    raw.item_json && typeof raw.item_json === 'object'
      ? raw.item_json
      : {};

  const commentId = raw.item_id != null ? raw.item_id : raw.id;

  const workspaceId =
    raw.wsid != null
      ? raw.wsid
      : raw.workspace_id != null
        ? raw.workspace_id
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
    return String(html)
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

    wsid:
      workspaceId != null ? String(workspaceId) : undefined,

    workspace_id:
      workspaceId != null ? String(workspaceId) : undefined,

    project_id:
      raw.project_id != null
        ? String(raw.project_id)
        : undefined,

    // task_id:
    //   taskId != null
    //     ? String(taskId)
    //     : undefined,

    user_id:
      userId != null
        ? String(userId)
        : undefined,

    created_at:
      raw.created_at ||
      raw.last_activity_at ||
      undefined,

    updated_at:
      raw.updated_at || undefined,
  };
};


const performList = async (z, bundle) => {
  const response = await z.request({
    url: `${BASE_URL}/zapier/triggers`,
    method: 'GET',
    params: {
      event: 'comment_on_task',
      wsid: bundle.inputData.wsid,
      project_id: bundle.inputData.project_id,
      // task_id: bundle.inputData.task_id,
    },
    followRedirect: false,
    skipThrowForStatus: true,
  });

  response.throwForStatus();


  if (response.status === 302) {
    throw new z.errors.Error(
      'Please reconnect your ProofHub account.',
      'AuthenticationError',
      401
    );
  }

  const data = response.data;

  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : [];

  // Remove null/invalid records before shaping
  const validComments = list.filter(
    (comment) => comment && typeof comment === 'object'
  );

  const shapedComments = validComments
    .map(shapeComment)
    .filter(Boolean);

  z.console.log(
    'COMMENT TEST RECORDS:',
    JSON.stringify(shapedComments)
  );

  return shapedComments;
};

const perform = async (z, bundle) => {
  const raw = bundle.cleanedRequest || {};

  z.console.log('===== COMMENT ON TASK =====');
  z.console.log('Raw comment payload:', raw);

  const shaped = shapeComment(raw);

  z.console.log('Shaped output:', shaped);

  return [shaped];
};
module.exports = {
  key: 'comment_on_task',
  noun: 'Comment',

  display: {
    label: 'Comment added on task',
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
      // {
      //   key: 'task_id',
      //   label: 'Task',
      //   type: 'string',
      //   required: true,
      //   dynamic: 'tasksList.id.name',
      // },
    ],

    performSubscribe,
    performUnsubscribe,
    perform,
    performList,

    sample: {
      id: '328513794',
      comment_id: '328513794',

      workspace_id: '243348095377',
      wsid: '243348095377',

      comment: '<p>g</p>',

      project: {
        id: '274356102',
        name: 'zapier testing',
        color: '#EF4444',
      },

      project_id: '274356102',

      task: {
        id: '1346785583',
        name: 'copying zapier task',
      },

      task_id: '1346785583',

      attachments: [],

      created_by: {
        id: '1609227077',
        first_name: 'Samriti.sharma',
        last_name: null,
        email: 'samriti.sharma@sdplabs.com',
        profile_webp:
          'https://app.indev2.proofhub.com/v5/ph_fixes_backend_stage/public/assets/user/profile/webp/1609227077_ini_532e3233-e2fd-4243-a4d4-0df3145fc0b3',
        profile_jpg:
          'https://app.indev2.proofhub.com/v5/ph_fixes_backend_stage/public/assets/user/profile/jpg/1609227077_ini_532e3233-e2fd-4243-a4d4-0df3145fc0b3',
      },

      user_id: '1609227077',
      action_by: '1609227077',

      reactions: [],

      created_at: '2026-09-14T10:44:50Z',
      updated_at: '2026-09-14T10:44:50Z',
    },
  },
};