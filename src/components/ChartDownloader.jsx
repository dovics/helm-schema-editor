import React, { useState } from 'react';
import { isOciUrl, parseOciUrl } from '../utils/ociConverter';
import { downloadAndParseChart } from '../utils/helmChartParser';

const ChartDownloader = ({ onSchemaLoaded }) => {
  const [chartUrl, setChartUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [ociInfo, setOciInfo] = useState(null);

  const handleDownload = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Check if this is an OCI URL
    const trimmedUrl = chartUrl.trim();
    if (isOciUrl(trimmedUrl)) {
      const parsed = parseOciUrl(trimmedUrl);
      setOciInfo(parsed);
    } else {
      setOciInfo(null);
    }

    try {
      // 使用前端直接下载
      const result = await downloadAndParseChart(trimmedUrl);

      onSchemaLoaded(result.schema, result.formData);
    } catch (err) {
      console.error('Error downloading chart:', err);
      setError(err.message || 'Failed to download chart. Please check the URL and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUrlChange = (e) => {
    const url = e.target.value;
    setChartUrl(url);

    // Detect OCI URL and show info
    if (isOciUrl(url)) {
      const parsed = parseOciUrl(url);
      setOciInfo(parsed);
    } else {
      setOciInfo(null);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleDownload} className="space-y-4">
        <div>
          <label htmlFor="chartUrl" className="block text-sm font-medium text-gray-700 mb-2">
            Helm Chart URL
          </label>
          <input
            type="url"
            id="chartUrl"
            value={chartUrl}
            onChange={handleUrlChange}
            placeholder="https://example.com/chart-1.0.0.tgz or oci://registry/chart:1.0.0"
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            required
          />
          <p className="mt-2 text-sm text-gray-500">
            Enter a HTTPS URL to a Helm chart (.tgz) or an OCI URL (oci://registry/chart:version)
          </p>

          {/* OCI URL Info Display */}
          {ociInfo && (
            <div className="mt-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <div className="flex items-center mb-2">
                <svg className="w-4 h-4 mr-2 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A.997.997 0 012 10V5a3 3 0 013-3h5c.256 0 .512.098.707.293l7 7zM5 6a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
                <span className="text-sm font-medium text-purple-800">OCI URL Detected</span>
              </div>
              <div className="text-xs text-purple-700 space-y-1 ml-6">
                <p><span className="font-medium">Registry:</span> {ociInfo.registry}</p>
                <p><span className="font-medium">Chart:</span> {ociInfo.chartName}</p>
                <p><span className="font-medium">Tag:</span> {ociInfo.tag}</p>
                {ociInfo.digest && <p><span className="font-medium">Digest:</span> {ociInfo.digest}</p>}
              </div>
              <p className="mt-2 text-xs text-purple-600 italic">
                The OCI chart will be downloaded directly from the registry
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            <div className="flex">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !chartUrl.trim()}
          className={`w-full font-medium py-2.5 px-4 rounded-lg transition-all duration-200 shadow-sm ${
            loading || !chartUrl.trim()
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-md'
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Downloading Chart...
            </span>
          ) : (
            'Download & Parse Chart'
          )}
        </button>
      </form>

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="text-sm font-medium text-blue-800 mb-2">Supported URL Formats:</h3>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• <strong>HTTPS:</strong> https://example.com/chart-1.0.0.tgz</li>
          <li>• <strong>OCI:</strong> oci://ghcr.io/myorg/mychart:1.0.0</li>
          <li>• <strong>OCI:</strong> oci://registry.example.com/chartname:version</li>
          <li>• Charts must contain values.schema.json file</li>
        </ul>
        <p className="mt-2 text-xs text-blue-600">
          All downloads are processed directly in your browser
        </p>
      </div>
    </div>
  );
};

export default ChartDownloader;
