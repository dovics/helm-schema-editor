import { useState } from 'react';
import HelmChartForm from './HelmChartForm';
import SchemaEditor from './SchemaEditor';

const HelmChartManager = ({ schema: initialSchema, formData, onClear }) => {
  const [schema, setSchema] = useState(initialSchema);
  const [mode, setMode] = useState('form'); // 'form' 或 'edit'

  const handleSchemaChange = newSchema => {
    setSchema(newSchema);
  };

  const handleExportSchema = () => {
    // 切换回表单模式
    setMode('form');
  };

  return (
    <div className="w-full">
      {/* 模式切换栏 */}
      <div className="mb-6 bg-white rounded-lg shadow p-4">
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setMode('form')}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                mode === 'form'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              📝 表单模式
            </button>
            <button
              onClick={() => setMode('edit')}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                mode === 'edit'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              🔧 编辑 Schema
            </button>
          </div>

          <button
            onClick={onClear}
            className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            清除
          </button>
        </div>

        <div className="mt-3 text-sm text-gray-600">
          {mode === 'form' ? (
            <p>在表单模式下，您可以通过友好的界面填写 Helm Chart 配置值</p>
          ) : (
            <p>
              在编辑模式下，您可以低代码方式调整 schema 结构、字段类型、名称和描述
            </p>
          )}
        </div>
      </div>

      {/* 内容区域 */}
      {mode === 'form' ? (
        <HelmChartForm schema={schema} formData={formData} onSubmit={() => {}} onClear={onClear} />
      ) : (
        <div className="bg-white rounded-lg shadow-lg overflow-hidden" style={{ height: '70vh' }}>
          <SchemaEditor
            schema={schema}
            onSchemaChange={handleSchemaChange}
            onExport={handleExportSchema}
          />
        </div>
      )}
    </div>
  );
};

export default HelmChartManager;
