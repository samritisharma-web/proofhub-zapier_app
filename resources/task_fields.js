'use strict';
const handleRateLimit = require('../utils/handleRateLimit');
const { BASE_URL } = require('../config');

const taskFieldsList = async (z, bundle) => {
    const response = await z.request({
        url: `${BASE_URL}/zapier/search`,
        method: 'GET',
        params: {
            type: 'task_fields',
            wsid: bundle.inputData.wsid,
            project_id: bundle.inputData.project_id,
            task_id: bundle.inputData.task_id,
        },
    });

    response.throwForStatus();
    handleRateLimit(z, response);

    const fields = response.data.data || [];

    z.console.log('Task Fields:', fields);

    return fields.map(field => ({
        id: field.key,
        name: field.label,
    }));
};

module.exports = {
    key: 'taskFields',
    noun: 'Task Field',

    list: {
        display: {
            label: 'Task Fields in resource',
            description: 'Returns the fields available for a task.',
            hidden: true,
        },

        operation: {
            perform: taskFieldsList,

            sample: {
                id: 'name',
                name: 'Task Title',
            },
        },
    },
};