import { useState } from 'react';

const FieldTreeView = ({ tree, selectedField, onFieldSelect, getTypeColor, getIconForType }) => {
  const [expandedNodes, setExpandedNodes] = useState(new Set());

  const toggleNode = path => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedNodes(newExpanded);
  };

  const renderNode = (node, level = 0) => {
    const isExpanded = expandedNodes.has(node.path);
    const hasChildren = node.children && node.children.length > 0;
    const isSelected = selectedField?.path === node.path;
    const isObject = node.type === 'object';

    return (
      <div key={node.path} className="select-none">
        {/* 节点内容 */}
        <div
          onClick={() => {
            if (hasChildren) {
              toggleNode(node.path);
            }
            onFieldSelect(node);
          }}
          className={`group flex items-center py-2 px-3 cursor-pointer transition-all border-l-4 ${
            isSelected
              ? 'bg-blue-50 border-blue-500'
              : 'hover:bg-gray-50 border-transparent'
          }`}
          style={{ paddingLeft: `${level * 20 + 12}px` }}
        >
          {/* 展开/折叠图标 */}
          <span
            className={`w-5 h-5 flex items-center justify-center mr-1 flex-shrink-0 ${
              hasChildren ? 'cursor-pointer' : ''
            }`}
          >
            {hasChildren ? (
              <span
                className={`text-gray-400 text-xs transition-transform duration-200 ${
                  isExpanded ? 'transform rotate-90' : ''
                }`}
              >
                ▶
              </span>
            ) : (
              <span className="text-gray-300 text-xs">•</span>
            )}
          </span>

          {/* 类型图标 */}
          <span className="mr-2 text-sm">{getIconForType(node.type)}</span>

          {/* 字段名称 */}
          <span
            className={`font-medium text-sm flex-1 truncate ${
              isObject ? 'text-gray-900' : 'text-gray-700'
            }`}
          >
            {node.title || node.key}
          </span>

          {/* 右侧信息 */}
          <div className="flex items-center gap-2 ml-2 flex-shrink-0">
            {/* 类型标签 */}
            <span
              className={`text-xs px-2 py-0.5 rounded font-medium whitespace-nowrap ${getTypeColor(
                node.type
              )}`}
            >
              {node.type}
            </span>

            {/* 必填标记 */}
            {node.required && node.path && (
              <span className="text-xs text-red-500 font-semibold whitespace-nowrap">必填</span>
            )}

            {/* 子节点数量 */}
            {hasChildren && (
              <span className="text-xs text-gray-400 whitespace-nowrap">
                {node.children.length}
              </span>
            )}
          </div>
        </div>

        {/* 子节点容器 */}
        {hasChildren && isExpanded && (
          <div className="relative">
            {/* 连接线 */}
            <div
              className="absolute left-3 top-0 bottom-0 w-px bg-gray-200"
              style={{ marginLeft: `${level * 20 + 12}px` }}
            ></div>
            {/* 子节点 */}
            {node.children.map(child => renderNode(child, level + 1))}
          </div>
        )}

        {/* 描述（仅在选中时显示） */}
        {isSelected && node.description && (
          <div
            className="text-xs text-gray-500 mt-1 px-3 pb-2 line-clamp-2"
            style={{ paddingLeft: `${level * 20 + 40}px` }}
          >
            {node.description}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="overflow-y-auto">
      {tree.children && tree.children.map(child => renderNode(child, 0))}
    </div>
  );
};

export default FieldTreeView;
