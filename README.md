# Helm Schema 编辑器

一个功能强大的 Helm Chart Values Schema 编辑器，支持自动生成 schema 和低代码可视化编辑。

## ✨ 核心功能

### 1. 自动 Schema 生成 🤖

- 从 `values.yaml` 自动生成 JSON Schema
- 智能类型推断（string、number、boolean、array、object）
- 支持嵌套对象和数组
- 自动设置默认值

### 2. 树形视图编辑器 🌳

- **层级显示**：清晰展示字段之间的父子关系
- **展开/折叠**：点击 ▶ 图标展开或折叠对象节点
- **类型标识**：每种类型都有独特的图标和颜色
- **连接线**：视觉辅助理解层级结构

示例树形结构：

```
📦 image (object) [2]
  📝 repository (string)
  📝 tag (string)
  ✓ pullPolicy (boolean) 必填

📦 service (object) [3]
  📝 type (string)
  🔢 port (integer)
  🔢 targetPort (integer)

📦 resources (object) [2]
  📦 limits (object) [2]
    🔢 cpu (number)
    🔢 memory (string)
  📦 requests (object) [2]
    🔢 cpu (number)
    🔢 memory (string)
```

### 3. 可视化编辑 🎨

- 📝 修改字段类型
- 🏷️ 编辑显示名称和描述
- 🔢 设置默认值
- 📊 添加枚举值（字符串类型）
- ⚙️ 配置数值范围（数字类型）
- ✅ 实时验证

### 4. 双模式切换 🔄

- **表单模式**：友好的表单界面填写配置值
- **编辑模式**：低代码界面调整 schema 结构

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

打开浏览器访问：http://localhost:5173

### 使用步骤

1. **加载 Helm Chart**
   - 输入 Helm Chart URL（.tgz 文件）
   - 或上传本地 .tgz 文件

2. **查看生成的 Schema**
   - 系统自动生成或加载 values.schema.json
   - 树形视图显示所有字段层级

3. **编辑 Schema（可选）**
   - 点击 "🔧 编辑 Schema" 按钮
   - 在树形视图中选择字段
   - 修改类型、名称、描述等属性
   - 点击 "✓ 应用更改" 保存

4. **填写表单**
   - 在表单模式下填写配置值
   - 实时查看生成的 JSON

5. **导出结果**
   - 下载编辑后的 values.schema.json
   - 复制生成的配置 JSON

## 📖 示例

### 输入：values.yaml

```yaml
replicaCount: 3

image:
  repository: nginx
  tag: "1.21"
  pullPolicy: IfNotPresent

service:
  type: ClusterIP
  port: 80

resources:
  limits:
    cpu: 500m
    memory: 512Mi
```

### 输出：树形视图

```
replicaCount (integer)
  🔢 3

image (object)
  repository (string)
    📝 "nginx"
  tag (string)
    📝 "1.21"
  pullPolicy (string)
    📝 "IfNotPresent"

service (object)
  type (string)
    📝 "ClusterIP"
  port (integer)
    🔢 80

resources (object)
  limits (object)
    cpu (number)
      🔢 500
    memory (string)
      📝 "512Mi"
```

### 输出：JSON Schema

```json
{
  "type": "object",
  "properties": {
    "replicaCount": {
      "type": "integer",
      "default": 3
    },
    "image": {
      "type": "object",
      "properties": {
        "repository": { "type": "string", "default": "nginx" },
        "tag": { "type": "string", "default": "1.21" },
        "pullPolicy": { "type": "string", "default": "IfNotPresent" }
      }
    },
    "service": {
      "type": "object",
      "properties": {
        "type": { "type": "string", "default": "ClusterIP" },
        "port": { "type": "integer", "default": 80 }
      }
    },
    "resources": {
      "type": "object",
      "properties": {
        "limits": {
          "type": "object",
          "properties": {
            "cpu": { "type": "number", "default": 500 },
            "memory": { "type": "string", "default": "512Mi" }
          }
        }
      }
    }
  }
}
```

## 🎯 树形视图特性

### 类型标识

| 类型 | 图标 | 颜色 | 说明 |
|------|------|------|------|
| string | 📝 | 蓝色 | 字符串 |
| number | 🔢 | 绿色 | 数字 |
| integer | 🔢 | 绿色 | 整数 |
| boolean | ✓ | 紫色 | 布尔值 |
| array | 📚 | 橙色 | 数组 |
| object | 📦 | 粉色 | 对象（可展开） |

### 交互操作

- **点击字段**：选中并在右侧显示编辑面板
- **点击对象节点**：展开/折叠子字段
- **选中状态**：蓝色背景 + 左侧边框
- **子节点数量**：显示对象包含的字段数

### 视觉元素

- **缩进**：每层级 20px
- **连接线**：灰色竖线表示父子关系
- **箭头动画**：展开时旋转 90°
- **悬停效果**：浅灰色背景

## 📚 文档

- [SCHEMA_GENERATOR_GUIDE.md](SCHEMA_GENERATOR_GUIDE.md) - Schema 生成器完整指南
- [TREE_VIEW_GUIDE.md](TREE_VIEW_GUIDE.md) - 树形视图使用指南
- [HELM_CHART_FORM_GUIDE.md](docs/HELM_CHART_FORM_GUIDE.md) - 表单使用指南
- [OCI_SUPPORT.md](docs/OCI_SUPPORT.md) - OCI Registry 支持文档

## 🛠️ 技术栈

- **React 19** - UI 框架
- **Vite 7** - 构建工具
- **TailwindCSS 4** - 样式框架
- **@rjsf/core** - JSON Schema 表单
- **js-yaml** - YAML 解析
- **JSZip** - ZIP 文件处理

## 📁 项目结构

```
vant/
├── src/
│   ├── components/
│   │   ├── SchemaLoader.jsx       # Chart 加载器
│   │   ├── HelmChartForm.jsx      # 表单组件
│   │   ├── SchemaEditor.jsx       # Schema 编辑器
│   │   ├── FieldTreeView.jsx      # 树形视图
│   │   ├── HelmChartManager.jsx   # 模式管理器
│   │   └── ChartDownloader.jsx    # 下载组件
│   ├── utils/
│   │   ├── helmChartParser.js     # Chart 解析
│   │   ├── schemaGenerator.js     # Schema 生成
│   │   ├── ociConverter.js        # OCI URL 转换
│   │   └── tarParser.js           # TAR 解析
│   ├── App.jsx                    # 主应用
│   └── index.css                  # 全局样式
├── docs/                          # 文档
├── test-chart-1.0.0.tgz           # 测试 Chart
└── package.json
```

## 🧪 测试

项目包含一个测试用的 Helm Chart：

```bash
# 查看测试 Chart
cat test-chart-no-schema/values.yaml

# 重新打包测试 Chart
helm package test-chart-no-schema -d .
```

这个 Chart **没有** values.schema.json，可以用来测试自动生成功能。

## 🔧 开发命令

```bash
# 开发
npm run dev

# 构建
npm run build

# 预览
npm run preview

# 代码检查
npm run lint
```

## 🎨 使用示例

### 示例 1：编辑嵌套字段

在树形视图中：

1. 找到 `image` 对象节点
2. 点击 ▶ 展开查看子字段
3. 点击 `repository` 字段
4. 右侧显示：
   - 字段路径：`image.repository`
   - 类型：string
   - 默认值：nginx
5. 修改描述："容器镜像仓库地址"

### 示例 2：修改字段类型

1. 选择 `service.port` 字段
2. 在右侧面板将类型从 `integer` 改为 `string`
3. 添加枚举值：`"80", "443", "8080"`
4. 应用更改

### 示例 3：添加数值限制

1. 选择 `resources.limits.cpu` 字段
2. 设置最小值：`100`
3. 设置最大值：`4000`
4. 用户填写时将被限制在这个范围内

## 🚀 未来计划

- [ ] 拖拽调整字段顺序
- [ ] 批量编辑多个字段
- [ ] 搜索和过滤字段
- [ ] 键盘快捷键
- [ ] 导出为 Helm Chart 模板
- [ ] 支持 pattern、minLength 等高级特性
- [ ] 字段分组和标签页
- [ ] 国际化支持

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT

## 🔗 相关资源

- [JSON Schema 规范](https://json-schema.org/)
- [Helm Chart 文档](https://helm.sh/docs/topics/charts/)
- [React JSON Schema Form](https://rjsf-team.github.io/react-jsonschema-form/)

---

**Made with ❤️ for the Helm community**
