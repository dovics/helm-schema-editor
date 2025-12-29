# Helm Chart Values Schema 表单生成器

这是一个**纯前端**的应用，基于 React + TailwindCSS + react-jsonschema-form，可以自动解析 Helm Chart 的 values.schema.json 文件并生成表单界面。

## ✨ 功能特性

- 🔽 **前端直接下载** - 无需后端服务器，浏览器直接下载和解析 Helm Chart
- 📋 **自动解析** - 自动查找并解析 values.schema.json 文件
- 🎨 **美观表单** - 基于 Schema 自动生成美观的表单界面
- ✨ **实时验证** - 支持实时表单验证
- 📝 **多种类型** - 支持复选框、下拉框、数组、嵌套对象等多种表单类型
- 🎯 **完全前端** - 无需后端，可部署到任何静态网站托管服务
- ⚡ **快速部署** - 可部署到 Vercel、Netlify、GitHub Pages 等

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

应用将在 http://localhost:5173/ 启动

### 3. 构建生产版本

```bash
npm run build
```

构建产物在 `dist/` 目录，可部署到任何静态网站托管服务。

## 📖 使用方法

### 基本使用

1. 打开应用
2. 输入 Helm Chart 的下载链接（.tgz 或 .tar.gz 格式）
3. 点击"加载 Helm Chart"按钮
4. 等待下载和解析完成
5. 填写生成的表单
6. 查看实时生成的 JSON 配置

### 示例 Chart

可以尝试以下示例：

**Prometheus Stack:**
```
https://github.com/prometheus-community/helm-charts/releases/download/kube-prometheus-stack-56.0.2/kube-prometheus-stack-56.0.2.tgz
```

**本地测试 Chart:**
如果你有自己的 Helm Chart，可以通过以下方式提供：
1. 使用本地 HTTP 服务器（如 `python -m http.server`）
2. 上传到支持 CORS 的云存储（如 GitHub Releases）
3. 使用支持 CORS 的 Helm 仓库

## 📁 项目结构

```
vant/
├── src/
│   ├── components/
│   │   ├── SchemaLoader.jsx       # Helm Chart 加载组件
│   │   └── HelmChartForm.jsx       # JSONSchema Form 渲染组件
│   ├── utils/
│   │   └── helmChartParser.js      # Chart 下载和解析工具
│   ├── App.jsx                      # 主应用组件
│   └── index.css                    # 全局样式和 RJSF 自定义样式
├── public/                          # 静态资源
├── index.html
├── vite.config.js
└── package.json
```

## 🔧 核心组件说明

### helmChartParser.js

前端工具模块，负责：
- 使用 `fetch` API 下载 Helm Chart
- 使用 `JSZip` 解压 .tgz 文件
- 查找并解析 values.schema.json
- 查找并解析 values.yaml（作为默认值）

### SchemaLoader 组件

负责：
- 提供输入框让用户输入 Helm Chart URL
- URL 验证（格式、文件扩展名）
- 调用解析工具下载和解析 Chart
- 显示下载进度
- 错误处理和用户提示

### HelmChartForm 组件

负责：
- 使用 @rjsf/core 渲染表单
- 自动生成 uiSchema 来美化表单
- 实时显示表单数据
- 提供清除和提交功能

## ⚠️ CORS 注意事项

由于浏览器的 CORS（跨域资源共享）限制，某些 Chart URL 可能无法直接访问。

### 解决方案：

1. **使用 GitHub Releases**
   - GitHub Releases 支持 CORS，可以直接下载
   - 示例：`https://github.com/org/repo/releases/download/version/chart.tgz`

2. **使用本地 HTTP 服务器**
   ```bash
   # 在 Chart 目录启动服务器
   python -m http.server 8080
   ```
   然后使用：`http://localhost:8080/chart.tgz`

3. **配置 CORS 代理**
   - 如果有自己的服务器，可以配置 CORS 头
   - 或使用 CORS 代理服务

4. **使用文件上传功能**（可以自行实现）
   - 添加文件上传组件
   - 让用户直接上传 .tgz 文件

## 🎨 values.schema.json 示例

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Helm Chart Values",
  "type": "object",
  "required": ["replicaCount", "image"],
  "properties": {
    "replicaCount": {
      "type": "integer",
      "title": "副本数量",
      "description": "Deployment 的副本数量",
      "default": 1,
      "minimum": 1,
      "maximum": 10
    },
    "image": {
      "type": "object",
      "title": "镜像配置",
      "properties": {
        "repository": {
          "type": "string",
          "title": "镜像仓库",
          "default": "nginx"
        },
        "tag": {
          "type": "string",
          "title": "镜像标签",
          "default": "latest"
        },
        "pullPolicy": {
          "type": "string",
          "enum": ["Always", "IfNotPresent", "Never"],
          "default": "IfNotPresent"
        }
      }
    },
    "enabled": {
      "type": "boolean",
      "title": "启用功能",
      "default": false
    },
    "ports": {
      "type": "array",
      "title": "端口列表",
      "items": {
        "type": "object",
        "properties": {
          "name": { "type": "string" },
          "port": { "type": "integer" },
          "protocol": { "type": "string" }
        }
      }
    }
  }
}
```

## 🚀 部署

### Vercel

```bash
npm install -g vercel
vercel
```

### Netlify

```bash
npm run build
# 将 dist 目录拖放到 Netlify
```

### GitHub Pages

```bash
npm run build
# 配置 vite.config.js 的 base 路径
# 将 dist 目录内容推送到 gh-pages 分支
```

## 🎯 扩展和定制

### 自定义样式

在 `src/index.css` 中可以自定义 RJSF 组件的样式：

```css
.rjsf input[type='text'] {
  /* 自定义输入框样式 */
}

.rjsf .btn-primary {
  /* 自定义按钮样式 */
}
```

### 添加文件上传功能

在 SchemaLoader 组件中添加：

```jsx
<input
  type="file"
  accept=".tgz,.tar.gz"
  onChange={handleFileUpload}
/>

async function handleFileUpload(event) {
  const file = event.target.files[0];
  const data = await downloadAndParseChart(URL.createObjectURL(file));
  onLoad(data);
}
```

### 自定义表单 Widget

在 `HelmChartForm.jsx` 中可以注册自定义 Widget：

```javascript
import { Registry } from '@rjsf/core';

const customWidgets = {
  // 自定义组件
};

<Form
  widgets={customWidgets}
  // ...其他 props
/>
```

## 📚 技术栈

- **前端框架**: React 19
- **样式**: TailwindCSS 4
- **表单生成**: @rjsf/core (react-jsonschema-form)
- **验证**: @rjsf/validator-ajv8
- **文件处理**: JSZip
- **构建工具**: Vite

## 🔄 从后端版本迁移

如果你之前使用的是后端版本，现在迁移到纯前端版本：

1. ✅ 已完成：移除 Express.js 后端依赖
2. ✅ 已完成：使用 JSZip 在前端解压文件
3. ✅ 已完成：使用 fetch API 下载文件
4. ✅ 已完成：更新所有组件以使用前端 API
5. 🎉 享受更简单的部署和更快的速度！

## 📝 License

MIT
