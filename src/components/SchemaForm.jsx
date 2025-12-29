import React from 'react';
import Form from '@rjsf/core';
import validator from '@rjsf/validator-ajv8';

const SchemaForm = ({ schema, formData, onSubmit, onError }) => {
  const log = (type) => console.log.bind(console, type);

  const customUiSchema = {
    'ui:submitButtonOptions': {
      submitText: 'Generate Values',
      norender: false,
    },
  };

  return (
    <div className="w-full">
      <Form
        schema={schema}
        formData={formData}
        validator={validator}
        onSubmit={onSubmit}
        onError={onError}
        onChange={log('changed')}
        onBlur={log('blurred')}
        onFocus={log('focused')}
        uiSchema={customUiSchema}
        className="space-y-4"
      >
        <div className="mt-6">
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-lg transition-colors duration-200 shadow-sm hover:shadow-md"
          >
            Generate Values
          </button>
        </div>
      </Form>
    </div>
  );
};

export default SchemaForm;
