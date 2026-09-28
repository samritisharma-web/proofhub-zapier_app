'use strict';
const handleRateLimit = require('../utils/handleRateLimit');
const { BASE_URL } = require('../config');

const listUsers = async (z, bundle) => {
  const response = await z.request({
    url: `${BASE_URL}/zapier/search`,
    method: 'GET',
    params: {
      type: 'users',
      wsid: bundle.inputData.wsid,
    },
  });

  handleRateLimit(z, response);

  return response.data.original.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
  }));
};

module.exports = {
  key: 'users',
  noun: 'User',

  list: {
    display: {
      label: 'New User',
      description: 'Lists workspace users for dropdown.',
      hidden: true,
    },

    operation: {
      perform: listUsers,

      sample: {
        id: 5099,
        name: 'abc15',
        email: 'abc15@yopmail.com',
      },
    },
  },
};