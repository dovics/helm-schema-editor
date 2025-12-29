# Helm Chart Schema 生成器和编辑器

## 功能概述

本工具现在支持**自动生成**和**低代码编辑** Helm Chart 的 `values.schema.json` 文件。

## 主要特性

### 1. 自动 Schema 生成

当 Helm Chart **没有** `values.schema.json` 文件时，系统会：

- 自动解析 `values.yaml` 文件
- 根据值的类型推断字段类型（string、number、boolean、array、object）
- 生成符合 JSON Schema 规范的 schema 文件
- 自动设置默认值和基本描述

### 2. 低代码 Schema 编辑器

提供可视化的编辑界面，支持：

- 📝 **字段类型修改**：轻松切换 string、number、boolean、array、object 类型
- 🏷️ **名称和描述编辑**：为字段设置友好的显示名称和详细说明
- 🔢 **默认值设置**：为每个字段配置默认值
- 📊 **枚举值定义**：为字符串类型字段添加可选值列表
- ⚙️ **数值范围限制**：为数字类型字段设置最小值和最大值
- ✅ **实时验证**：即时检查 schema 的有效性
- 📥 **导出功能**：下载生成的 JSON Schema 文件

## 使用流程

### 步骤 1: 加载 Helm Chart

1. 打开应用：http://localhost:5173
2. 选择输入方式：
   - **URL 下载**：输入 Helm Chart 的 .tgz 文件 URL
   - **文件上传**：选择本地的 .tgz 文件

### 步骤 2: 表单模式（默认）

加载成功后，系统会自动：

1. 如果存在 `values.schema.json`，使用该文件
2. 如果不存在，从 `values.yaml` 自动生成 schema
3. 显示可编辑的表单界面

在表单模式下，您可以：

- 填写和修改 Helm Chart 的配置值
- 实时查看生成的 JSON 配置
- 验证输入的有效性

### 步骤 3: 编辑 Schema 模式

点击 **"🔧 编辑 Schema"** 按钮进入编辑模式，您可以：

#### 左侧：字段列表

- 查看所有配置字段的树形结构
- 每个字段显示：
  - 📝 显示名称
  - 🔖 数据类型（带颜色标识）
  - 📍 字段路径
  - ✅ 是否必填
  - 📄 描述信息

#### 右侧：编辑面板

选中一个字段后，可以编辑：

1. **显示名称**：用户友好的字段标题
2. **数据类型**：
   - 字符串 (string)
   - 数字 (number)
   - 整数 (integer)
   - 布尔值 (boolean)
   - 数组 (array)
   - 对象 (object)

3. **描述**：字段的功能说明

4. **默认值**：字段的默认值

5. **可选值（枚举）**：仅字符串类型
   - 用逗号分隔多个选项
   - 示例：`选项1, 选项2, 选项3`

6. **数值范围**：仅数字/整数类型
   - 最小值
   - 最大值

### 步骤 4: 导出和应用

编辑完成后，您可以：

- **预览 JSON**：查看生成的 JSON Schema
- **下载 Schema**：保存为 `values.schema.json` 文件
- **应用更改**：返回表单模式，使用编辑后的 schema

## Schema 生成规则

### 类型推断

系统会根据 `values.yaml` 中的值自动推断类型：

| YAML 值 | 推断类型 |
|---------|---------|
| `hello` | `string` |
| `123` | `integer` |
| `12.34` | `number` |
| `true` / `false` | `boolean` |
| `- item1`<br>`- item2` | `array` |
| `key: value` | `object` |

### 默认值生成

- 自动使用 `values.yaml` 中的值作为默认值
- 保持原有的数据结构

### 描述生成

- 自动生成中文描述
- 根据字段路径提供上下文信息

## 示例

### 输入：values.yaml

```yaml
replicaCount: 3

image:
  repository: nginx
  tag: "1.21"

service:
  type: ClusterIP
  port: 80

env:
  - name: ENV_VAR_1
    value: "value1"

resources:
  limits:
    cpu: 500m
    memory: 512Mi
```

### 输出：自动生成的 Schema

```json
{
  "type": "object",
  "title": "配置项",
  "description": "根配置对象",
  "properties": {
    "replicaCount": {
      "type": "integer",
      "title": "replicaCount",
      "description": "配置项 replicaCount",
      "default": 3
    },
    "image": {
      "type": "object",
      "title": "image",
      "description": "配置组 image",
      "properties": {
        "repository": {
          "type": "string",
          "title": "repository",
          "description": "配置项 repository",
          "default": "nginx"
        },
        "tag": {
          "type": "string",
          "title": "tag",
          "description": "配置项 tag",
          "default": "1.21"
        }
      }
    },
    "service": {
      "type": "object",
      "title": "service",
      "description": "配置组 service",
      "properties": {
        "type": {
          "type": "string",
          "title": "type",
          "description": "配置项 type",
          "default": "ClusterIP"
        },
        "port": {
          "type": "integer",
          "title": "port",
          "description": "配置项 port",
          "default": 80
        }
      }
    },
    "env": {
      "type": "array",
      "title": "env",
      "description": "配置项 env (数组)",
      "items": {
        "type": "object"
      },
      "default": [
        { "name": "ENV_VAR_1", "value": "value1" }
      ]
    }
  }
}
```

## 高级功能

### 1. 数组项类型推断

对于数组中的对象：

```yaml
env:
  - name: ENV_VAR_1
    value: "value1"
  - name: ENV_VAR_2
    value: "value2"
```

系统会合并所有对象的键，生成完整的 item schema。

### 2. 嵌套对象支持

支持任意深度的嵌套对象：

```yaml
config:
  database:
    connection:
      host: localhost
      port: 5432
```

### 3. 枚举值设置

在编辑器中为字符串字段添加枚举值：

```
选项1, 选项2, 选项3
```

生成的 schema：

```json
{
  "type": "string",
  "enum": ["选项1", "选项2", "选项3"]
}
```

### 4. 数值验证

为数字字段设置范围：

- 最小值：`0`
- 最大值：`100`

生成的 schema：

```json
{
  "type": "number",
  "minimum": 0,
  "maximum": 100
}
```

## 测试

项目包含一个测试 chart，位于 `test-chart-1.0.0.tgz`。

这个 chart **没有** `values.schema.json` 文件，可以用来测试自动生成功能。

### 使用测试 Chart

1. 启动开发服务器：`npm run dev`
2. 打开浏览器：http://localhost:5173
3. 点击"文件上传"
4. 选择 `test-chart-1.0.0.tgz`
5. 查看自动生成的 schema
6. 切换到"编辑 Schema"模式进行修改

## 技术实现

### 核心模块

1. **schemaGenerator.js**
   - `generateSchemaFromYaml()`: 从 YAML 生成 schema
   - `updateSchemaField()`: 更新字段属性
   - `extractFieldsFromSchema()`: 提取字段列表
   - `validateSchema()`: 验证 schema 有效性

2. **helmChartParser.js**
   - 自动检测并生成缺失的 schema
   - 支持 JSZip 和 tar.gz 两种格式

3. **SchemaEditor.jsx**
   - 可视化编辑界面
   - 实时验证和预览
   - 拖拽式字段管理

4. **HelmChartManager.jsx**
   - 模式切换（表单/编辑）
   - 状态管理
   - 数据同步

### 依赖

- **js-yaml**: YAML 解析
- **@rjsf/core**: JSON Schema 表单渲染
- **React 19**: UI 框架
- **TailwindCSS**: 样式

## 未来改进

- [ ] 支持从注释生成描述
- [ ] 添加字段拖拽排序
- [ ] 支持条件依赖 (if/then/else)
- [ ] 添加正则表达式验证
- [ ] 导出为 Helm Chart 模板
- [ ] 支持 multipleOf、pattern 等 JSON Schema 高级特性
- [ ] 字段分组和标签页
- [ ] 国际化支持

## 常见问题

### Q: 生成的 schema 不准确怎么办？

A: 使用"编辑 Schema"模式手动调整字段类型、描述和约束。

### Q: 如何保留自定义的 schema？

A: 点击"下载 Schema"按钮保存到本地，下次使用时会优先加载。

### Q: 支持哪些 JSON Schema 特性？

A: 目前支持：
- 基本类型
- 嵌套对象和数组
- 枚举值
- 默认值
- 数值范围 (minimum/maximum)
- 必填字段 (required)

高级特性如 `pattern`、`minLength` 等可以通过手动编辑 JSON 添加。

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT
