import yaml from 'js-yaml';

/**
 * 从 values.yaml 内容生成 JSON Schema
 * @param {string} yamlContent - values.yaml 文件内容
 * @returns {object} 生成的 JSON Schema
 */
export function generateSchemaFromYaml(yamlContent) {
  try {
    const values = yaml.load(yamlContent);
    return generateSchemaFromObject(values);
  } catch (error) {
    throw new Error(`Failed to parse YAML: ${error.message}`);
  }
}

/**
 * 从 JavaScript 对象生成 JSON Schema
 * @param {any} obj - 要分析的对象
 * @param {string} key - 键名（用于生成标题）
 * @returns {object} JSON Schema 片段
 */
function generateSchemaFromObject(obj, key = '') {
  // 处理 null
  if (obj === null || obj === undefined) {
    return {
      type: 'string',
      title: key,
      description: `配置项 ${key}`,
    };
  }

  // 处理基本类型
  if (typeof obj === 'boolean') {
    return {
      type: 'boolean',
      title: key,
      description: `配置项 ${key}`,
      default: obj,
    };
  }

  if (typeof obj === 'number') {
    const isInteger = Number.isInteger(obj);
    return {
      type: isInteger ? 'integer' : 'number',
      title: key,
      description: `配置项 ${key}`,
      default: obj,
    };
  }

  if (typeof obj === 'string') {
    return {
      type: 'string',
      title: key,
      description: `配置项 ${key}`,
      default: obj,
    };
  }

  // 处理数组
  if (Array.isArray(obj)) {
    const itemTypes = new Set(obj.map(item => typeof item));
    const hasObjects = obj.some(item => typeof item === 'object' && item !== null);

    let itemSchema;

    if (hasObjects) {
      // 如果数组包含对象，尝试合并所有对象的键
      const mergedItem = obj.reduce((acc, item) => {
        if (typeof item === 'object' && item !== null) {
          return { ...acc, ...item };
        }
        return acc;
      }, {});

      itemSchema = generateSchemaFromObject(mergedItem, `${key} item`);
    } else if (itemTypes.size === 1) {
      // 所有元素类型相同
      const itemType = obj[0] !== null ? typeof obj[0] : 'string';
      itemSchema = {
        type: itemType === 'number' && Number.isInteger(obj[0]) ? 'integer' : itemType,
      };
    } else {
      // 类型混合，默认为 string
      itemSchema = { type: 'string' };
    }

    return {
      type: 'array',
      title: key,
      description: `配置项 ${key} (数组)`,
      items: itemSchema,
      default: obj,
    };
  }

  // 处理对象（嵌套结构）
  if (typeof obj === 'object') {
    const properties = {};
    const required = [];

    for (const [subKey, subValue] of Object.entries(obj)) {
      properties[subKey] = generateSchemaFromObject(subValue, subKey);

      // 不再自动标记为必填，因为大部分 Helm Chart 字段是可选的
      // 用户可以在编辑器中手动调整必填状态
      // 如果需要严格模式，可以通过注释指定必填字段
    }

    return {
      type: 'object',
      title: key || '配置项',
      description: key ? `配置组 ${key}` : '根配置对象',
      properties,
      // 只有明确指定为必填时才添加 required 数组
      required: required.length > 0 ? required : undefined,
    };
  }

  // 默认返回字符串类型
  return {
    type: 'string',
    title: key,
    description: `配置项 ${key}`,
  };
}

/**
 * 更新 schema 中的字段类型
 * @param {object} schema - 原始 schema
 * @param {string} fieldPath - 字段路径（点分隔，如 'image.repository'）
 * @param {string} type - 新类型
 * @param {object} options - 额外选项（title, description 等）
 * @returns {object} 更新后的 schema
 */
export function updateSchemaField(schema, fieldPath, type, options = {}) {
  const schemaCopy = JSON.parse(JSON.stringify(schema));
  const pathParts = fieldPath.split('.');

  function updateField(obj, path) {
    if (path.length === 1) {
      const fieldName = path[0];
      if (obj.properties && obj.properties[fieldName]) {
        obj.properties[fieldName].type = type;

        // 更新其他选项
        if (options.title !== undefined) {
          obj.properties[fieldName].title = options.title;
        }
        if (options.description !== undefined) {
          obj.properties[fieldName].description = options.description;
        }
        if (options.default !== undefined) {
          obj.properties[fieldName].default = options.default;
        }
        if (options.enum !== undefined) {
          obj.properties[fieldName].enum = options.enum;
        }
        if (options.minimum !== undefined) {
          obj.properties[fieldName].minimum = options.minimum;
        }
        if (options.maximum !== undefined) {
          obj.properties[fieldName].maximum = options.maximum;
        }

        // 移除与新类型不兼容的属性
        if (type !== 'array' && obj.properties[fieldName].items) {
          delete obj.properties[fieldName].items;
        }
      }
    } else {
      const [first, ...rest] = path;
      if (obj.properties && obj.properties[first]) {
        updateField(obj.properties[first], rest);
      }
    }
  }

  updateField(schemaCopy, pathParts);
  return schemaCopy;
}

/**
 * 更新字段的必填状态
 * @param {object} schema - 原始 schema
 * @param {string} fieldPath - 字段路径（点分隔，如 'image.repository'）
 * @param {boolean} required - 是否必填
 * @returns {object} 更新后的 schema
 */
export function updateFieldRequired(schema, fieldPath, required) {
  const schemaCopy = JSON.parse(JSON.stringify(schema));
  const pathParts = fieldPath.split('.');

  // 获取父对象路径和字段名
  // 例如: 'image.repository' -> 父路径: 'image', 字段名: 'repository'
  // 例如: 'repository' -> 父路径: '', 字段名: 'repository'

  if (pathParts.length === 1) {
    // 根级别字段
    const fieldName = pathParts[0];
    if (!schemaCopy.properties || !schemaCopy.properties[fieldName]) {
      return schemaCopy;
    }

    // 初始化 required 数组
    if (!schemaCopy.required) {
      schemaCopy.required = [];
    }

    // 更新 required 数组
    const index = schemaCopy.required.indexOf(fieldName);
    if (required && index === -1) {
      schemaCopy.required.push(fieldName);
    } else if (!required && index !== -1) {
      schemaCopy.required.splice(index, 1);
    }

    // 如果 required 为空，删除它
    if (schemaCopy.required.length === 0) {
      delete schemaCopy.required;
    }
  } else {
    // 嵌套字段
    const parentPath = pathParts.slice(0, -1).join('.');
    const fieldName = pathParts[pathParts.length - 1];

    function updateParentRequired(obj, path) {
      if (path.length === 0) {
        // 找到了父对象
        if (!obj.properties || !obj.properties[fieldName]) {
          return false;
        }

        // 初始化 required 数组
        if (!obj.required) {
          obj.required = [];
        }

        // 更新 required 数组
        const index = obj.required.indexOf(fieldName);
        if (required && index === -1) {
          obj.required.push(fieldName);
        } else if (!required && index !== -1) {
          obj.required.splice(index, 1);
        }

        // 如果 required 为空，删除它
        if (obj.required.length === 0) {
          delete obj.required;
        }
        return true;
      }

      const [first, ...rest] = path;
      if (obj.properties && obj.properties[first]) {
        return updateParentRequired(obj.properties[first], rest);
      }
      return false;
    }

    updateParentRequired(schemaCopy, pathParts.slice(0, -1));
  }

  return schemaCopy;
}

/**
 * 从 schema 中提取字段配置
 * @param {object} schema - JSON Schema
 * @returns {Array} 字段列表，包含路径、类型、标题等信息
 */
export function extractFieldsFromSchema(schema, parentPath = '') {
  const fields = [];

  function traverse(obj, path) {
    if (!obj || !obj.properties) {
      return;
    }

    for (const [key, value] of Object.entries(obj.properties)) {
      const currentPath = path ? `${path}.${key}` : key;

      fields.push({
        path: currentPath,
        key: key,
        type: value.type || 'string',
        title: value.title || key,
        description: value.description || '',
        default: value.default,
        required: obj.required?.includes(key) || false,
        enum: value.enum,
        minimum: value.minimum,
        maximum: value.maximum,
      });

      // 递归处理嵌套对象
      if (value.type === 'object' && value.properties) {
        traverse(value, currentPath);
      }

      // 处理数组项
      if (value.type === 'array' && value.items) {
        if (value.items.type === 'object' && value.items.properties) {
          traverse(value.items, `${currentPath}[]`);
        }
      }
    }
  }

  traverse(schema, '');
  return fields;
}

/**
 * 从 schema 中构建树形结构
 * @param {object} schema - JSON Schema
 * @returns {Array} 树形结构的字段列表
 */
export function buildFieldTree(schema) {
  function buildNode(obj, path = '', key = '') {
    if (!obj) {
      return null;
    }

    // 如果是叶子节点（非对象类型，或对象但没有 properties）
    const isLeaf = obj.type !== 'object' || !obj.properties;

    const node = {
      path: path,
      key: key,
      type: obj.type || 'string',
      title: obj.title || key,
      description: obj.description || '',
      default: obj.default,
      required: false, // 会在父节点中设置
      enum: obj.enum,
      minimum: obj.minimum,
      maximum: obj.maximum,
      isLeaf: isLeaf,
      children: [],
    };

    // 如果是对象且有 properties，递归构建子节点
    if (obj.type === 'object' && obj.properties) {
      for (const [childKey, childValue] of Object.entries(obj.properties)) {
        const childPath = path ? `${path}.${childKey}` : childKey;
        const childNode = buildNode(childValue, childPath, childKey);
        if (childNode) {
          // 标记是否必需
          childNode.required = obj.required?.includes(childKey) || false;
          node.children.push(childNode);
        }
      }
    }

    return node;
  }

  const root = {
    path: '',
    key: 'root',
    type: 'object',
    title: '根配置',
    description: '根配置对象',
    isLeaf: false,
    children: [],
  };

  if (schema.properties) {
    for (const [key, value] of Object.entries(schema.properties)) {
      const node = buildNode(value, key, key);
      if (node) {
        node.required = schema.required?.includes(key) || false;
        root.children.push(node);
      }
    }
  }

  return root;
}

/**
 * 验证 JSON Schema 是否有效
 * @param {object} schema - 要验证的 schema
 * @returns {object} { valid: boolean, errors: Array<string> }
 */
export function validateSchema(schema) {
  const errors = [];

  function validate(obj, path = '') {
    if (!obj || typeof obj !== 'object') {
      return;
    }

    // 检查是否有 type
    if (obj.type === undefined) {
      errors.push(`${path || 'root'}: Missing 'type' property`);
    }

    // 检查 type 是否有效
    const validTypes = ['string', 'number', 'integer', 'boolean', 'array', 'object', 'null'];
    if (obj.type && !validTypes.includes(obj.type)) {
      errors.push(`${path || 'root'}: Invalid type '${obj.type}'`);
    }

    // 检查 object 类型必须有 properties
    if (obj.type === 'object' && !obj.properties) {
      errors.push(`${path || 'root'}: Object type must have 'properties'`);
    }

    // 检查 array 类型必须有 items
    if (obj.type === 'array' && !obj.items) {
      errors.push(`${path || 'root'}: Array type must have 'items'`);
    }

    // 递归检查嵌套结构
    if (obj.properties) {
      for (const [key, value] of Object.entries(obj.properties)) {
        validate(value, path ? `${path}.${key}` : key);
      }
    }

    if (obj.items) {
      validate(obj.items, `${path || 'root'}[items]`);
    }
  }

  validate(schema);

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * 格式化 schema 为 JSON 字符串
 * @param {object} schema - JSON Schema
 * @param {number} indent - 缩进空格数
 * @returns {string} 格式化的 JSON 字符串
 */
export function formatSchema(schema, indent = 2) {
  return JSON.stringify(schema, null, indent);
}
