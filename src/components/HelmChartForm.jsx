import { useState } from 'react';
import Form from '@rjsf/core';
import validator from '@rjsf/validator-ajv8';

const HelmChartForm = ({ schema, formData, onSubmit, onClear }) => {
  const [localData, setLocalData] = useState(formData || {});

  if (!schema) {
    return null;
  }

  // 创建一个清理后的 schema 副本，移除 description 避免重复显示
  const cleanedSchema = removeDescriptions(JSON.parse(JSON.stringify(schema)));

  const handleSubmit = ({ formData }) => {
    onSubmit(formData);
  };

  const handleChange = ({ formData }) => {
    setLocalData(formData);
  };

  return (
    <div className="w-full">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-gray-800">
          配置 Helm Chart Values
        </h2>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <Form
          schema={cleanedSchema}
          formData={localData}
          validator={validator}
          onChange={handleChange}
          onSubmit={handleSubmit}
          uiSchema={generateUiSchema(schema)}
          liveValidate
          className="rjsf"
        />
      </div>

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">
          当前配置 (JSON):
        </h3>
        <pre className="text-sm text-blue-800 overflow-auto max-h-96">
          {JSON.stringify(localData, null, 2)}
        </pre>
      </div>
    </div>
  );
};

// 自动生成 uiSchema 来美化表单
function generateUiSchema(schema, uiSchema = {}) {
  if (schema.properties) {
    for (const key in schema.properties) {
      uiSchema[key] = uiSchema[key] || {};

      const property = schema.properties[key];

      // 为有 description 的字段设置 ui:help
      if (property.description) {
        uiSchema[key]['ui:help'] = property.description;
      }

      if (property.type === 'boolean') {
        uiSchema[key]['ui:widget'] = 'checkbox';
      }

      if (property.enum) {
        uiSchema[key]['ui:widget'] = 'select';
      }

      if (property.type === 'object' || property.type === 'array') {
        uiSchema[key] = generateUiSchema(property, uiSchema[key]);
      }
    }
  }

  return uiSchema;
}

// 移除 schema 中的 description，避免与 ui:help 重复
function removeDescriptions(schema) {
  if (schema.properties) {
    for (const key in schema.properties) {
      if (schema.properties[key].description) {
        delete schema.properties[key].description;
      }
      if (schema.properties[key].type === 'object' || schema.properties[key].type === 'array') {
        removeDescriptions(schema.properties[key]);
      }
    }
  }
  return schema;
}

export default HelmChartForm;
