/**
 * OCI URL Converter
 * Converts OCI Helm chart URLs to HTTPS download URLs
 */

/**
 * Parse OCI URL into components
 * @param {string} ociUrl - OCI format URL (e.g., oci://registry.example.com/chart-name:1.0.0)
 * @returns {Object|null} Parsed components or null if invalid
 */
export function parseOciUrl(ociUrl) {
  if (!ociUrl || !ociUrl.startsWith('oci://')) {
    return null;
  }

  try {
    // Remove oci:// prefix
    const withoutProtocol = ociUrl.substring(6);

    // Parse registry and path
    const parts = withoutProtocol.split('/');
    if (parts.length < 2) {
      return null;
    }

    const registry = parts[0];
    const chartPath = parts.slice(1).join('/');

    // Extract tag and digest
    let chartName = chartPath;
    let tag = 'latest';
    let digest = null;

    // Check for digest (@sha256:...)
    const digestMatch = chartPath.match(/@sha256:[a-f0-9]+/i);
    if (digestMatch) {
      digest = digestMatch[0];
      chartName = chartPath.substring(0, digestMatch.index);
    }

    // Check for tag (:version)
    if (!digest) {
      const tagMatch = chartName.match(/:([^:/]+)$/);
      if (tagMatch) {
        tag = tagMatch[1];
        chartName = chartName.substring(0, tagMatch.index);
      }
    }

    return {
      registry,
      chartName,
      tag,
      digest
    };
  } catch (error) {
    console.error('Error parsing OCI URL:', error);
    return null;
  }
}

/**
 * Convert OCI URL to HTTPS download URL
 * Supports common registries like:
 * - OCI registry (GHCR, Docker Hub, etc.)
 * - Harbor
 * - Azure Container Registry
 * - Generic OCI registries
 *
 * @param {string} ociUrl - OCI format URL
 * @returns {string|null} HTTPS download URL or null if conversion fails
 */
export function convertOciToHttps(ociUrl) {
  const parsed = parseOciUrl(ociUrl);
  if (!parsed) {
    return null;
  }

  const { registry, chartName, tag, digest } = parsed;

  // Handle different registry types
  if (registry.includes('ghcr.io')) {
    // GitHub Container Registry
    // Convert to: https://ghcr.io/v2/{chartName}/manifests/{tag}
    // Note: For actual download, you'd need to use helm pull or registry API
    return convertGenericOci(registry, chartName, tag, digest);
  } else if (registry.includes('docker.io')) {
    // Docker Hub
    return convertDockerHubOci(chartName, tag);
  } else if (registry.includes('gcr.io')) {
    // Google Container Registry
    return convertGenericOci(registry, chartName, tag, digest);
  } else {
    // Generic OCI registry
    return convertGenericOci(registry, chartName, tag, digest);
  }
}

/**
 * Convert generic OCI registry URL
 * This uses the OCI registry API specification
 */
function convertGenericOci(registry, chartName, tag, digest) {
  // For OCI registries, we need to use the registry API
  // The actual download URL depends on the registry implementation
  // Common pattern: https://registry/v2/{name}/manifests/{tag}

  // For Helm charts specifically, we should use Helm's OCI support
  // The user needs to have helm CLI installed, or we use a registry client

  // Return the registry API URL that can be used to fetch the manifest
  const reference = digest || tag;
  return `https://${registry}/v2/${chartName}/manifests/${reference}`;
}

/**
 * Convert Docker Hub OCI URL
 */
function convertDockerHubOci(chartName, tag) {
  // Docker Hub specific handling
  return `https://registry.hub.docker.com/v2/repositories/${chartName}/tags/${tag}`;
}

/**
 * Get Helm chart download URL from OCI reference
 * This function provides different strategies for downloading
 *
 * @param {string} ociUrl - OCI format URL
 * @returns {Object} Contains download URLs and methods
 */
export function getChartDownloadOptions(ociUrl) {
  const parsed = parseOciUrl(ociUrl);
  if (!parsed) {
    return {
      success: false,
      error: 'Invalid OCI URL format'
    };
  }

  const { registry, chartName, tag } = parsed;

  return {
    success: true,
    ociUrl,
    parsed,
    downloadOptions: [
      {
        method: 'helm-cli',
        description: 'Use Helm CLI to download',
        command: `helm pull ${ociUrl}`,
        requiresHelm: true
      },
      {
        method: 'registry-api',
        description: 'Use Registry API',
        url: convertOciToHttps(ociUrl),
        requiresAuth: checkIfAuthRequired(registry)
      },
      {
        method: 'helm-proxy',
        description: 'Use Helm registry proxy (recommended)',
        url: generateProxyUrl(registry, chartName, tag)
      }
    ]
  };
}

/**
 * Check if registry requires authentication
 */
function checkIfAuthRequired(registry) {
  // Most public registries don't require auth for pulls
  const publicRegistries = [
    'ghcr.io',
    'docker.io',
    'gcr.io',
    'registry-1.docker.io'
  ];

  return !publicRegistries.some(pub => registry.includes(pub));
}

/**
 * Generate a proxy URL for Helm registry access
 * This would point to a backend service that handles OCI downloads
 */
function generateProxyUrl(registry, chartName, tag) {
  // This would call your backend endpoint
  return `/api/download-oci-chart?registry=${encodeURIComponent(registry)}&chart=${encodeURIComponent(chartName)}&tag=${encodeURIComponent(tag)}`;
}

/**
 * Check if a URL is an OCI URL
 * @param {string} url - URL to check
 * @returns {boolean}
 */
export function isOciUrl(url) {
  return url && url.trim().startsWith('oci://');
}

/**
 * Auto-convert URL if it's OCI format, otherwise return as-is
 * @param {string} url - URL to convert
 * @returns {Object} { url, isOci, converted }
 */
export function autoConvertUrl(url) {
  const trimmedUrl = url?.trim();

  if (!trimmedUrl) {
    return { url: trimmedUrl, isOci: false, converted: false };
  }

  if (isOciUrl(trimmedUrl)) {
    const httpsUrl = convertOciToHttps(trimmedUrl);
    return {
      url: httpsUrl || trimmedUrl,
      originalUrl: trimmedUrl,
      isOci: true,
      converted: !!httpsUrl,
      parsed: parseOciUrl(trimmedUrl)
    };
  }

  return {
    url: trimmedUrl,
    isOci: false,
    converted: false
  };
}
