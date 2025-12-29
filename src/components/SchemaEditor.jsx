import { useState, useEffect } from 'react';
import {
  extractFieldsFromSchema,
  updateSchemaField,
  updateFieldRequired,
  validateSchema,
  formatSchema,
  buildFieldTree,
} from '../utils/schemaGenerator.js';
import FieldTreeView from './FieldTreeView.jsx';

const SchemaEditor = ({ schema, onSchemaChange, onExport }) => {
  const [fields, setFields] = useState([]);
  const [fieldTree, setFieldTree] = useState(null);
  const [selectedField, setSelectedField] = useState(null);
  const [editedSchema, setEditedSchema] = useState(schema);
  const [validationErrors, setValidationErrors] = useState([]);
  const [showJsonPreview, setShowJsonPreview] = useState(false);

  useEffect(() => {
    if (schema) {
      const extractedFields = extractFieldsFromSchema(schema);
      const tree = buildFieldTree(schema);
      setFields(extractedFields);
      setFieldTree(tree);
      setEditedSchema(schema);
    }
  }, [schema]);

  useEffect(() => {
    const validation = validateSchema(editedSchema);
    setValidationErrors(validation.errors);
  }, [editedSchema]);

  const handleFieldSelect = field => {
    setSelectedField(field);
  };

  const handleFieldUpdate = updates => {
    if (!selectedField) return;

    const updatedSchema = updateSchemaField(
      editedSchema,
      selectedField.path,
      updates.type || selectedField.type,
      updates
    );

    setEditedSchema(updatedSchema);

    // 更新字段列表
    const extractedFields = extractFieldsFromSchema(updatedSchema);
    setFields(extractedFields);

    // 更新树形结构
    const tree = buildFieldTree(updatedSchema);
    setFieldTree(tree);

    // 更新选中的字段
    const updatedField = extractedFields.find(f => f.path === selectedField.path);
    setSelectedField(updatedField);

    // 通知父组件
    if (onSchemaChange) {
      onSchemaChange(updatedSchema);
    }
  };

  const handleRequiredChange = required => {
    if (!selectedField) return;

    const updatedSchema = updateFieldRequired(editedSchema, selectedField.path, required);
    setEditedSchema(updatedSchema);

    // 更新字段列表
    const extractedFields = extractFieldsFromSchema(updatedSchema);
    setFields(extractedFields);

    // 更新树形结构
    const tree = buildFieldTree(updatedSchema);
    setFieldTree(tree);

    // 更新选中的字段
    const updatedField = extractedFields.find(f => f.path === selectedField.path);
    setSelectedField(updatedField);

    // 通知父组件
    if (onSchemaChange) {
      onSchemaChange(updatedSchema);
    }
  };

  const handleExport = () => {
    if (onExport) {
      onExport(editedSchema);
    }
  };

  const downloadJson = () => {
    const blob = new Blob([formatSchema(editedSchema)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'values.schema.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const getTypeColor = type => {
    const colors = {
      string: 'bg-blue-100 text-blue-800',
      number: 'bg-green-100 text-green-800',
      integer: 'bg-green-100 text-green-800',
      boolean: 'bg-purple-100 text-purple-800',
      array: 'bg-orange-100 text-orange-800',
      object: 'bg-pink-100 text-pink-800',
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const getIconForType = type => {
    const icons = {
      string: '📝',
      number: '🔢',
      integer: '🔢',
      boolean: '✓',
      array: '📚',
      object: '📦',
    };
    return icons[type] || '📄';
  };

  return (
    <div className="flex h-full">
      {/* 左侧字段树 */}
      <div className="w-1/3 bg-white border-r border-gray-200 overflow-y-auto">
        <div className="p-4 border-b border-gray-200 bg-gray-50 sticky top-0 z-10">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">配置字段树</h3>
          <p className="text-sm text-gray-600">点击字段进行编辑，点击 ▶ 展开/折叠</p>
          <div className="mt-2 flex gap-2 text-xs">
            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">
              📦 对象：包含子字段
            </span>
            <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded">
              📝 其他：具体配置项
            </span>
          </div>
        </div>

        <div className="p-2">
          {fieldTree && (
            <FieldTreeView
              tree={fieldTree}
              selectedField={selectedField}
              onFieldSelect={handleFieldSelect}
              getTypeColor={getTypeColor}
              getIconForType={getIconForType}
            />
          )}
        </div>
      </div>

      {/* 右侧编辑面板 */}
      <div className="flex-1 bg-gray-50 flex flex-col">
        {/* 操作栏 */}
        <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-gray-800">
              {selectedField ? '编辑字段' : 'Schema 编辑器'}
            </h3>
            {selectedField && (
              <>
                <span className="text-gray-400">|</span>
                <code className="text-sm text-blue-600 font-mono">{selectedField.path}</code>
              </>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowJsonPreview(!showJsonPreview)}
              className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-1"
            >
              <span>{showJsonPreview ? '隐藏' : '预览'}</span>
              <span className="text-xs">JSON</span>
            </button>
            <button
              onClick={downloadJson}
              className="px-3 py-1.5 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors flex items-center gap-1"
            >
              <span>📥</span>
              <span>下载</span>
            </button>
            {onExport && (
              <button
                onClick={handleExport}
                className="px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors flex items-center gap-1"
              >
                <span>✓</span>
                <span>应用</span>
              </button>
            )}
          </div>
        </div>

        {/* 编辑内容区域 */}
        <div className="flex-1 overflow-y-auto p-6">
          {selectedField ? (
            <div className="bg-white rounded-lg shadow-lg p-6">
              {/* 字段名称 */}
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  显示名称
                </label>
                <input
                  type="text"
                  value={selectedField.title}
                  onChange={e => handleFieldUpdate({ title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="字段的显示名称"
                />
              </div>

              {/* 字段类型 */}
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  数据类型
                </label>
                <select
                  value={selectedField.type}
                  onChange={e => handleFieldUpdate({ type: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="string">字符串 (string)</option>
                  <option value="number">数字 (number)</option>
                  <option value="integer">整数 (integer)</option>
                  <option value="boolean">布尔值 (boolean)</option>
                  <option value="array">数组 (array)</option>
                  <option value="object">对象 (object)</option>
                </select>
              </div>

              {/* 必填字段 */}
              <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <label className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedField.required || false}
                    onChange={e => handleRequiredChange(e.target.checked)}
                    className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="ml-3">
                    <span className="text-sm font-semibold text-gray-700">
                      必填字段
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      勾选后，用户在填写表单时必须提供此字段的值
                    </p>
                  </div>
                </label>
                {selectedField.required && (
                  <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
                    <p className="text-xs text-yellow-800 flex items-center">
                      <span className="mr-1">⚠️</span>
                      此字段已标记为必填，用户将无法跳过
                    </p>
                  </div>
                )}
              </div>

              {/* 字段描述 */}
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  描述
                </label>
                <textarea
                  value={selectedField.description}
                  onChange={e => handleFieldUpdate({ description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="字段的功能说明"
                />
              </div>

              {/* 默认值 */}
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  默认值
                </label>
                <input
                  type="text"
                  value={selectedField.default ?? ''}
                  onChange={e => {
                    let value = e.target.value;
                    // 尝试转换为合适的类型
                    if (selectedField.type === 'boolean') {
                      value = value === 'true';
                    } else if (selectedField.type === 'number' || selectedField.type === 'integer') {
                      value = value !== '' ? Number(value) : undefined;
                    }
                    handleFieldUpdate({ default: value || undefined });
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={selectedField.type === 'boolean' ? 'true/false' : '默认值'}
                />
              </div>

              {/* 枚举值 (仅 string 类型) */}
              {selectedField.type === 'string' && (
                <div className="mb-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    可选值 (枚举)
                  </label>
                  <input
                    type="text"
                    value={selectedField.enum?.join(', ') || ''}
                    onChange={e => {
                      const enumArray = e.target.value
                        .split(',')
                        .map(s => s.trim())
                        .filter(s => s);
                      handleFieldUpdate({ enum: enumArray.length > 0 ? enumArray : undefined });
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="选项1, 选项2, 选项3"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    用逗号分隔多个选项，留空表示不限制
                  </p>
                </div>
              )}

              {/* 数值范围 (number/integer 类型) */}
              {(selectedField.type === 'number' || selectedField.type === 'integer') && (
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      最小值
                    </label>
                    <input
                      type="number"
                      value={selectedField.minimum ?? ''}
                      onChange={e =>
                        handleFieldUpdate({
                          minimum: e.target.value !== '' ? Number(e.target.value) : undefined,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="无限制"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      最大值
                    </label>
                    <input
                      type="number"
                      value={selectedField.maximum ?? ''}
                      onChange={e =>
                        handleFieldUpdate({
                          maximum: e.target.value !== '' ? Number(e.target.value) : undefined,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="无限制"
                    />
                  </div>
                </div>
              )}

              {/* 验证错误提示 */}
              {validationErrors.length > 0 && (
                <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-red-800 mb-2">验证错误</h4>
                  <ul className="text-xs text-red-700 list-disc list-inside">
                    {validationErrors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-gray-500">
                <p className="text-lg mb-2">👈 从左侧选择一个字段进行编辑</p>
                <p className="text-sm">您可以修改字段的类型、名称、描述等属性</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* JSON 预览弹窗 */}
      {showJsonPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[80vh] overflow-hidden">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">JSON Schema 预览</h3>
              <button
                onClick={() => setShowJsonPreview(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div className="p-4 overflow-y-auto max-h-[60vh]">
              <pre className="text-sm bg-gray-50 p-4 rounded-lg overflow-x-auto">
                {formatSchema(editedSchema)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchemaEditor;
