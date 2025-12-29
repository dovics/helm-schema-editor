import { useState } from 'react';
import {
  downloadAndParseChart,
  isValidUrl,
  parseUploadedChart,
} from '../utils/helmChartParser';
import { isOciUrl } from '../utils/ociConverter';

const SchemaLoader = ({ onLoad }) => {
  const [activeTab, setActiveTab] = useState('upload'); // 'url' | 'upload'
  const [chartUrl, setChartUrl] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);

  const handleSubmit = async e => {
    e.preventDefault();

    // URL 下载模式
    if (activeTab === 'url') {
      if (!chartUrl.trim()) {
        setError('请输入 Helm Chart URL');
        return;
      }

      if (!isValidUrl(chartUrl)) {
        setError('请输入有效的 URL');
        return;
      }

      // 支持 OCI URL 和传统的 .tgz/.tar.gz URL
      const isOci = isOciUrl(chartUrl);
      const isTgz = chartUrl.endsWith('.tgz') || chartUrl.endsWith('.tar.gz');

      if (!isOci && !isTgz) {
        setError('请输入 .tgz/.tar.gz 格式的 Helm Chart URL 或 OCI URL (oci://...)');
        return;
      }

      setLoading(true);
      setError(null);
      setProgress(10);

      try {
        setProgress(30);
        const data = await downloadAndParseChart(chartUrl);
        setProgress(100);

        // 短暂延迟以显示 100%
        setTimeout(() => {
          onLoad(data);
        }, 300);
      } catch (err) {
        setError(err.message);
        setProgress(0);
      } finally {
        setLoading(false);
      }
    }
    // 文件上传模式
    else if (activeTab === 'upload') {
      if (!uploadedFile) {
        setError('请选择一个 Helm Chart 文件');
        return;
      }

      setLoading(true);
      setError(null);
      setProgress(10);

      try {
        setProgress(30);
        const data = await parseUploadedChart(uploadedFile);
        setProgress(100);

        // 短暂延迟以显示 100%
        setTimeout(() => {
          onLoad(data);
        }, 300);
      } catch (err) {
        setError(err.message);
        setProgress(0);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleLoadExample = () => {
    setChartUrl(
      'https://github.com/prometheus-community/helm-charts/releases/download/kube-prometheus-stack-56.0.2/kube-prometheus-stack-56.0.2.tgz'
    );
  };

  const handleFileChange = e => {
    const file = e.target.files[0];
    if (file) {
      setUploadedFile(file);
      setError(null);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
            <svg
              className="w-8 h-8 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Helm Chart Values Schema 表单生成器
          </h1>
          <p className="text-gray-600">
            输入 Helm Chart 的下载链接或上传本地文件,自动生成基于
            values.schema.json 的表单
          </p>
        </div>

        <div className="flex gap-2 mb-6 border-b border-gray-200">
          {/* 标签页切换 */}
        <button
            type="button"
            onClick={() => {
              setActiveTab('upload');
              setError(null);
            }}
            className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 -mb-px ${
              activeTab === 'upload'
                ? 'text-blue-600 border-blue-600'
                : 'text-gray-500 border-transparent hover:text-gray-700'
            }`}
          >
            文件上传
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('url');
              setError(null);
            }}
            className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 -mb-px ${
              activeTab === 'url'
                ? 'text-blue-600 border-blue-600'
                : 'text-gray-500 border-transparent hover:text-gray-700'
            }`}
          >
            URL 下载
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* URL 输入模式 */}
          {activeTab === 'url' && (
            <div>
              <label
                htmlFor="chartUrl"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Helm Chart URL
              </label>
              <input
                type="url"
                id="chartUrl"
                value={chartUrl}
                onChange={e => setChartUrl(e.target.value)}
                placeholder="https://example.com/chart-1.0.0.tgz 或 oci://registry/chart:1.0.0"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                disabled={loading}
              />
              <p className="mt-2 text-sm text-gray-500">
                支持 .tgz/.tar.gz 格式的 HTTPS 链接或 OCI registry 链接
              </p>
            </div>
          )}

          {/* 文件上传模式 */}
          {activeTab === 'upload' && (
            <div>
              <label
                htmlFor="fileUpload"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                上传 Helm Chart 文件
              </label>
              <div className="mt-2 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-blue-400 transition-colors">
                <div className="space-y-2 text-center">
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    stroke="currentColor"
                    fill="none"
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                  >
                    <path
                      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <div className="flex text-sm text-gray-600">
                    <label
                      htmlFor="file-upload"
                      className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                    >
                      <span>选择文件</span>
                      <input
                        id="file-upload"
                        name="file-upload"
                        type="file"
                        className="sr-only"
                        accept=".tgz,.tar.gz"
                        onChange={handleFileChange}
                        disabled={loading}
                      />
                    </label>
                    <p className="pl-1">或拖拽文件到此处</p>
                  </div>
                  <p className="text-xs text-gray-500">
                    .tgz 或 .tar.gz 格式的 Helm Chart 文件
                  </p>
                  {uploadedFile && (
                    <div className="mt-3 p-2 bg-blue-50 rounded-md">
                      <p className="text-sm text-blue-700 font-medium">
                        已选择: {uploadedFile.name}
                      </p>
                      <p className="text-xs text-blue-600">
                        大小: {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {loading && progress > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>{activeTab === 'url' ? '下载并' : ''}解析中...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 font-medium">错误</p>
              <p className="text-red-700 text-sm mt-1">{error}</p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading || (activeTab === 'upload' && !uploadedFile)}
              className={`flex-1 py-3 px-6 rounded-lg font-medium text-white transition-all ${
                loading || (activeTab === 'upload' && !uploadedFile)
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  加载中...
                </span>
              ) : activeTab === 'url' ? (
                '加载 Helm Chart'
              ) : (
                '解析文件'
              )}
            </button>

            {activeTab === 'url' && (
              <button
                type="button"
                onClick={handleLoadExample}
                disabled={loading}
                className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                加载示例
              </button>
            )}
          </div>
        </form>

        <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-100">
          <h3 className="text-sm font-semibold text-blue-900 mb-3">
            使用说明:
          </h3>
          <ol className="text-sm text-blue-800 space-y-2 list-decimal list-inside">
            <li>
              {activeTab === 'url'
                ? '输入 Helm Chart 的 URL 或选择本地上传'
                : '选择本地的 Helm Chart 文件'}
            </li>
            <li>点击"加载 Helm Chart"或"解析文件"按钮</li>
            <li>系统将自动解析 values.schema.json 或从 values.yaml 生成 schema</li>
            <li>生成的表单将显示在下方，您可以切换到编辑模式调整 schema</li>
          </ol>

          <div className="mt-4 p-3 bg-blue-100 rounded-md">
            <p className="text-xs text-blue-700 font-medium mb-2">
              💡 支持的格式:
            </p>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>• URL: HTTPS (.tgz) 和 OCI (oci://...)</li>
              <li>• 文件: .tgz 或 .tar.gz 格式</li>
              <li>• 优先使用 values.schema.json，不存在时自动从 values.yaml 生成</li>
            </ul>
          </div>
        </div>

        <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-100">
          <h4 className="text-sm font-semibold text-yellow-900 mb-2">
            注意事项:
          </h4>
          <ul className="text-xs text-yellow-800 space-y-1 list-disc list-inside">
            <li>
              如果 Helm Chart 包含 values.schema.json，将优先使用该文件
            </li>
            <li>
              如果没有 values.schema.json，系统会自动从 values.yaml 生成
            </li>
            {activeTab === 'url' && (
              <>
                <li>
                  由于 CORS 限制,某些 Chart URL 可能无法直接访问
                </li>
                <li>
                  OCI registry 需要支持 CORS 才能从前端直接访问
                </li>
                <li>
                  推荐使用 GitHub Releases、GHCR 等支持 CORS 的源
                </li>
              </>
            )}
            {activeTab === 'upload' && (
              <li>
                文件将在浏览器本地解析,不会上传到服务器
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SchemaLoader;
