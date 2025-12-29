import JSZip from 'jszip';
import { isOciUrl, parseOciUrl } from './ociConverter.js';
import { parseTarGzAsText } from './tarParser.js';
import { generateSchemaFromYaml } from './schemaGenerator.js';
import yaml from 'js-yaml';

/**
 * 下载并解析 Helm Chart
 * @param {string} chartUrl - Helm Chart 的 URL (支持 HTTPS 和 OCI 格式)
 * @returns {Promise<{schema: object, formData: object}>}
 */
export async function downloadAndParseChart(chartUrl) {
  try {
    let downloadUrl = chartUrl;

    // 如果是 OCI URL,转换为 HTTPS 下载 URL
    if (isOciUrl(chartUrl)) {
      console.log('OCI URL detected, converting to download URL...');
      const parsed = parseOciUrl(chartUrl);

      if (!parsed) {
        throw new Error('Invalid OCI URL format');
      }

      // 尝试从 OCI registry API 下载
      downloadUrl = await getOciDownloadUrl(parsed);
      console.log('OCI URL converted to:', downloadUrl);
    }

    // 下载 Helm Chart
    const response = await fetch(downloadUrl);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const blob = await response.blob();

    // 解压文件
    const zip = await JSZip.loadAsync(blob);

    let schema = null;
    let formData = {};

    // 遍历压缩包中的文件
    for (const filename in zip.files) {
      const file = zip.files[filename];

      // 查找 values.schema.json
      if (file.name.endsWith('values.schema.json') && !file.dir) {
        const content = await file.async('string');
        schema = JSON.parse(content);
      }

      // 查找 values.yaml
      if (file.name.endsWith('values.yaml') && !file.dir) {
        const content = await file.async('string');
        formData = yaml.load(content);
      }
    }

    // 如果没有找到 schema，尝试从 values.yaml 生成
    if (!schema && formData) {
      console.log('No values.schema.json found, generating from values.yaml...');
      // 需要重新读取 values.yaml 来生成 schema
      for (const filename in zip.files) {
        const file = zip.files[filename];
        if (file.name.endsWith('values.yaml') && !file.dir) {
          const content = await file.async('string');
          schema = generateSchemaFromYaml(content);
          break;
        }
      }
    }

    if (!schema) {
      throw new Error(
        'values.schema.json not found in the Helm Chart and could not be generated from values.yaml.'
      );
    }

    return {
      schema,
      formData,
    };
  } catch (error) {
    throw new Error(`Failed to download or parse chart: ${error.message}`);
  }
}

/**
 * 获取 OCI chart 的下载 URL
 * 通过 OCI registry API 获取 chart 的 layer blob
 * @param {Object} parsed - 解析后的 OCI URL 组件
 * @returns {Promise<string>} 下载 URL
 */
async function getOciDownloadUrl(parsed) {
  const { registry, chartName, tag, digest } = parsed;

  try {
    // 构建 OCI registry API URL
    // 使用 OCI 分发规范 (https://github.com/opencontainers/distribution-spec)
    const reference = digest || tag;

    // 对于某些 registry,我们需要获取实际的下载 URL
    // 这里使用一些已知的 registry 模式

    // GitHub Container Registry - 直接下载链接
    if (registry.includes('ghcr.io')) {
      // GHCR 提供直接的 blob 下载
      return `https://${registry}/v2/${chartName}/manifests/${reference}`;
    }

    // Docker Hub
    if (registry.includes('docker.io') || registry.includes('registry-1.docker.io')) {
      // Docker Hub 需要特殊处理
      return `https://registry-1.docker.io/v2/${chartName}/manifests/${reference}`;
    }

    // Google Container Registry
    if (registry.includes('gcr.io')) {
      return `https://${registry}/v2/${chartName}/manifests/${reference}`;
    }

    // 通用 OCI registry
    return `https://${registry}/v2/${chartName}/manifests/${reference}`;
  } catch (error) {
    throw new Error(`Failed to convert OCI URL to download URL: ${error.message}`);
  }
}

/**
 * 直接从 OCI registry 下载 chart
 * 这个函数会执行完整的 OCI registry 工作流
 * @param {Object} parsed - 解析后的 OCI URL 组件
 * @returns {Promise<Blob>} Chart blob
 */
async function DOWNLOAD_FROM_OCI_REGISTRY(parsed) {
  const { registry, chartName, tag } = parsed;

  // 步骤 1: 获取 manifest
  const manifestUrl = `https://${registry}/v2/${chartName}/manifests/${tag}`;

  try {
    const manifestResponse = await fetch(manifestUrl, {
      headers: {
        'Accept': 'application/vnd.oci.image.manifest.v1+json,application/vnd.docker.distribution.manifest.v2+json'
      }
    });

    if (!manifestResponse.ok) {
      throw new Error(`Failed to fetch manifest: ${manifestResponse.status}`);
    }

    const manifest = await manifestResponse.json();

    // 步骤 2: 找到 config layer 或实际的 chart layer
    // Helm charts 在 OCI 中通常存储在 config 或特定的 layer 中

    if (manifest.layers && manifest.layers.length > 0) {
      // 找到 Helm chart layer (通常是 application/vnd.cncf.helm.config.v1+json)
      const chartLayer = manifest.layers.find(layer =>
        layer.mediaType.includes('helm') ||
        layer.mediaType.includes('tgz')
      );

      if (chartLayer) {
        // 下载实际的 chart blob
        const blobUrl = `https://${registry}/v2/${chartName}/blobs/${chartLayer.digest}`;
        const blobResponse = await fetch(blobUrl);

        if (!blobResponse.ok) {
          throw new Error(`Failed to download chart blob: ${blobResponse.status}`);
        }

        return await blobResponse.blob();
      }
    }

    throw new Error('No Helm chart layer found in manifest');
  } catch (error) {
    throw new Error(`Failed to download from OCI registry: ${error.message}`);
  }
}

/**
 * 验证 URL 是否有效
 * @param {string} url - 要验证的 URL
 * @returns {boolean}
 */
export function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * 解析本地上传的 Helm Chart 文件
 * @param {File} file - 上传的 .tgz 文件
 * @returns {Promise<{schema: object, formData: object}>}
 */
export async function parseUploadedChart(file) {
  try {
    // 验证文件类型
    if (!file.name.endsWith('.tgz') && !file.name.endsWith('.tar.gz')) {
      throw new Error('请上传 .tgz 或 .tar.gz 格式的 Helm Chart 文件');
    }

    // 读取文件为 ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();

    let schema = null;
    let formData = {};

    // 尝试使用 JSZip 解析(适用于 zip 格式)
    try {
      const zip = await JSZip.loadAsync(arrayBuffer);

      // 遍历压缩包中的文件
      for (const filename in zip.files) {
        const file = zip.files[filename];

        // 查找 values.schema.json
        if (file.name.endsWith('values.schema.json') && !file.dir) {
          const content = await file.async('string');
          schema = JSON.parse(content);
        }

        // 查找 values.yaml
        if (file.name.endsWith('values.yaml') && !file.dir) {
          const content = await file.async('string');
          formData = yaml.load(content);
        }
      }
    } catch (zipError) {
      // JSZip 失败,尝试使用 tar.gz 解析器
      console.log('JSZip failed, trying tar.gz parser...', zipError.message);

      const files = await parseTarGzAsText(arrayBuffer);

      // 遍历 tar.gz 中的文件
      for (const [filename, content] of files.entries()) {
        // 查找 values.schema.json
        if (filename.endsWith('values.schema.json')) {
          schema = JSON.parse(content);
        }

        // 查找 values.yaml
        if (filename.endsWith('values.yaml')) {
          formData = yaml.load(content);
        }
      }

      // 如果没有找到 schema，尝试从 values.yaml 生成
      if (!schema && formData) {
        console.log('No values.schema.json found in tar.gz, generating from values.yaml...');
        for (const [filename, content] of files.entries()) {
          if (filename.endsWith('values.yaml')) {
            schema = generateSchemaFromYaml(content);
            break;
          }
        }
      }
    }

    if (!schema) {
      throw new Error(
        'values.schema.json not found in the Helm Chart and could not be generated from values.yaml.'
      );
    }

    return {
      schema,
      formData,
    };
  } catch (error) {
    throw new Error(`Failed to parse chart file: ${error.message}`);
  }
}
