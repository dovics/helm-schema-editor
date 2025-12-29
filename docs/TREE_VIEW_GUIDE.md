# 树形视图 Schema 编辑器

## 功能概述

Schema 编辑器现在使用**树形结构**来显示字段之间的层级关系，让您能够清晰地看到配置项的父子关系。

## 树形视图特性

### 1. 层级显示

所有字段按照其在 `values.yaml` 中的层级关系显示：

```
📦 image
  📝 repository
  📝 tag
  ✓ pullPolicy

📦 service
  📝 type
  🔢 port
  🔢 targetPort

📦 resources
  📦 limits
    🔢 cpu
    🔢 memory
  📦 requests
    🔢 cpu
    🔢 memory
```

### 2. 展开/折叠

- **点击 ▶ 图标**：展开或折叠对象节点
- **默认状态**：根节点默认展开
- **记忆功能**：展开状态在编辑过程中保持

### 3. 类型标识

每种类型都有独特的图标和颜色标识：

| 类型 | 图标 | 颜色 | 说明 |
|------|------|------|------|
| string | 📝 | 蓝色 | 字符串类型 |
| number | 🔢 | 绿色 | 数字类型 |
| integer | 🔢 | 绿色 | 整数类型 |
| boolean | ✓ | 紫色 | 布尔类型 |
| array | 📚 | 橙色 | 数组类型 |
| object | 📦 | 粉色 | 对象类型（可展开） |

### 4. 交互方式

- **单击字段**：选中该字段并在右侧显示编辑面板
- **单击对象节点**：选中对象（显示基本信息）并展开/折叠子节点
- **选中状态**：蓝色背景 + 左侧蓝色边框

### 5. 字段信息显示

树形视图中每个字段显示：

- **字段名称**：title 或 key
- **类型标签**：彩色标签显示数据类型
- **必填标记**：红色"必填"标签
- **缩进**：通过缩进显示层级关系

## 使用示例

### 示例 1: 编辑嵌套字段

假设有以下 values.yaml：

```yaml
image:
  repository: nginx
  tag: "1.21"
  pullPolicy: IfNotPresent

service:
  type: ClusterIP
  port: 80
```

在树形视图中：

1. **展开 `image` 对象**：
   ```
   📦 image
     📝 repository
     📝 tag
     ✓ pullPolicy
   ```

2. **点击 `repository`**：
   - 右侧显示编辑面板
   - 字段路径：`image.repository`
   - 可以修改名称、描述、默认值等

3. **点击 `image` 对象**：
   - 右侧显示对象的基本信息
   - 可以修改整个 image 对象的描述

### 示例 2: 深层嵌套

```yaml
resources:
  limits:
    cpu: 500m
    memory: 512Mi
  requests:
    cpu: 100m
    memory: 128Mi
```

树形结构：

```
📦 resources
  📦 limits
    🔢 cpu
    🔢 memory
  📦 requests
    🔢 cpu
    🔢 memory
```

编辑 `resources.limits.cpu`：

1. 展开 `resources` 节点
2. 展开 `limits` 节点
3. 点击 `cpu` 字段
4. 在右侧面板编辑

## 视觉设计

### 层级缩进

每一层级的子节点向右缩进 16px，形成清晰的树形结构。

```
根层级
  子层级 1
    子层级 2
      子层级 3
```

### 连接线

子节点左侧有一条灰色竖线，表示它们属于同一个父节点：

```
📦 image
│  📝 repository
│  📝 tag
```

### 选择高亮

- **未选中**：白色背景，鼠标悬停时浅灰色
- **已选中**：浅蓝色背景 + 左侧蓝色边框

## 右侧编辑面板

选中字段后，右侧面板会显示：

### 基本信息区

- **字段路径**：显示完整的点分隔路径（如 `image.repository`）
- **父级提示**：通过路径可以清晰看出字段的层级

### 可编辑属性

根据字段类型，显示不同的编辑选项：

#### 所有类型

- **显示名称**：用户友好的名称
- **描述**：字段功能说明
- **默认值**：字段的默认值

#### 字符串类型

- **可选值（枚举）**：定义允许的值列表

#### 数字/整数类型

- **最小值**：数值下限
- **最大值**：数值上限

#### 对象类型

- 只能编辑显示名称和描述
- 子字段需要单独选择编辑

## 快捷操作

### 导航快捷键（计划中）

- **方向键**：上下移动选择
- **Enter**：展开/折叠对象
- **Space**：编辑选中的字段
- **Esc**：取消选择

### 鼠标操作

- **单击**：选择字段
- **双击**：展开/折叠（与单击相同）

## 搜索功能（计划中）

未来版本将添加搜索功能：

- **按名称搜索**：快速定位字段
- **按类型过滤**：只显示特定类型的字段
- **路径高亮**：搜索结果高亮显示完整路径

## 最佳实践

### 1. 命名规范

建议使用清晰、有层次的命名：

```yaml
# ✅ 好的命名
image:
  repository: nginx
  tag: "1.21"

service:
  port: 80

# ❌ 避免扁平化
imageRepository: nginx
imageTag: "1.21"
servicePort: 80
```

### 2. 组织结构

将相关的配置项组织到同一个对象下：

```yaml
# ✅ 好的组织
database:
  connection:
    host: localhost
    port: 5432
  credentials:
    username: admin
    password: secret

# ❌ 避免散乱
dbHost: localhost
dbPort: 5432
dbUsername: admin
dbPassword: secret
```

### 3. 描述完善

为每个对象和字段添加清晰的描述：

```yaml
# Image configuration
image:
  # Container image repository
  repository: nginx

  # Image tag (version)
  tag: "1.21"
```

## 技术实现

### 核心函数

#### `buildFieldTree(schema)`

将 JSON Schema 转换为树形结构：

```javascript
const tree = buildFieldTree(schema);
// 返回：
// {
//   path: '',
//   key: 'root',
//   type: 'object',
//   children: [
//     { path: 'image', key: 'image', children: [...] },
//     { path: 'service', key: 'service', children: [...] }
//   ]
// }
```

#### 节点结构

```javascript
{
  path: 'image.repository',  // 完整路径
  key: 'repository',          // 字段名
  type: 'string',             // 数据类型
  title: 'Repository',        // 显示名称
  description: '...',         // 描述
  default: 'nginx',           // 默认值
  required: false,            // 是否必填
  isLeaf: true,               // 是否叶子节点
  children: []                // 子节点
}
```

### 组件架构

```
SchemaEditor (主组件)
├── FieldTreeView (树形视图)
│   ├── TreeNode (递归渲染)
│   └── NodeContent (节点内容)
└── EditPanel (编辑面板)
    ├── BasicInfo (基本信息)
    ├── TypeEditor (类型编辑)
    └── ConstraintsEditor (约束编辑)
```

## 常见问题

### Q: 如何快速找到深层嵌套的字段？

A:
1. 使用展开/折叠功能逐步导航
2. 未来版本将支持搜索功能

### Q: 可以拖拽调整字段顺序吗？

A: 当前版本不支持，计划在未来版本中添加。

### Q: 树形视图会影响性能吗？

A: 不会。树形视图只渲染可见节点，即使有大量字段也能流畅运行。

### Q: 如何同时查看多个字段？

A: 当前版本一次只能编辑一个字段。未来版本可能支持多选。

## 更新日志

### v1.1.0 (当前版本)

- ✨ 新增树形视图显示层级关系
- ✨ 新增展开/折叠功能
- ✨ 改进视觉设计和交互
- ✨ 优化大 schema 的性能

### v1.0.0

- ✅ 基础的 schema 编辑功能
- ✅ 字段类型修改
- ✅ 默认值和描述编辑

## 反馈和建议

如有问题或建议，欢迎提交 Issue！
