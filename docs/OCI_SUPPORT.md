# OCI URL Support

This application now supports downloading Helm charts from OCI registries in addition to traditional HTTPS URLs.

**Architecture:** Pure frontend - all chart downloads and processing happen directly in the browser. No backend server required!

## What is OCI?

OCI (Open Container Initiative) is a specification for container registries. Helm charts can be stored and distributed using OCI registries like GitHub Container Registry (GHCR), Docker Hub, Google Container Registry (GCR), and others.

## Supported URL Formats

### HTTPS URLs (Traditional)
```
https://example.com/charts/mychart-1.0.0.tgz
```

### OCI URLs
```
oci://ghcr.io/myorg/mychart:1.0.0
oci://registry.example.com/chartname:version
oci://gcr.io/my-project/my-chart:v2.0.0
```

## How It Works

### Frontend-Only Architecture

The application processes all downloads directly in the browser:

1. **HTTPS URLs**: Downloads using the browser's `fetch` API
2. **OCI URLs**:
   - Parses the OCI URL into components (registry, chart, tag)
   - Converts to OCI registry API endpoints
   - Fetches the chart manifest from the registry
   - Downloads the chart layer/blob
   - Extracts and parses the chart using JSZip

### Benefits

- **No server required**: Everything runs in the browser
- **No CORS issues**: OCI registries support CORS
- **Privacy**: Charts are never sent to a backend server
- **Performance**: Direct downloads from the registry

## Frontend Features

When you enter an OCI URL in the chart downloader:

1. **Automatic Detection**: The UI detects OCI URLs and displays a purple info box
2. **URL Parsing**: Shows the registry, chart name, tag, and digest (if present)
3. **Visual Feedback**: Clear indication that the download will use the OCI registry

### Example OCI URL Display

When entering `oci://ghcr.io/myorg/mychart:1.0.0`, you'll see:
```
┌─────────────────────────────────────┐
│ 🏷 OCI URL Detected                  │
│                                     │
│ Registry: ghcr.io                   │
│ Chart: myorg/mychart                │
│ Tag: 1.0.0                          │
│                                     │
│ The OCI chart will be downloaded   │
│ directly from the registry          │
└─────────────────────────────────────┘
```

## Browser Requirements

- Modern browser with ES6+ support
- JavaScript enabled
- CORS support (all modern browsers)
- No plugins or extensions required

## Registry Support

### Public Registries

The following public OCI registries are fully supported:

- **GitHub Container Registry (GHCR)**: `oci://ghcr.io/...`
- **Docker Hub**: `oci://docker.io/...`
- **Google Container Registry (GCR)**: `oci://gcr.io/...`

### Private Registries

For private OCI registries:

1. **Browser-based authentication**: If the registry supports web-based login
2. **Token-based authentication**: Include the token in the URL (if supported)
3. **VPN/Proxy**: Access through VPN or corporate proxy

### CORS Requirements

The OCI registry must support CORS requests from your browser's origin. Most major public registries (GHCR, Docker Hub, GCR) already support CORS.

## Examples

### Public OCI Registries

**GitHub Container Registry (GHCR):**
```
oci://ghcr.io/stefanprodan/charts/podinfo:6.3.0
```

**Docker Hub:**
```
oci://docker.io/bitnami/wordpress:15.0.0
```

**Google Container Registry:**
```
oci://gcr.io/my-project/my-chart:v2.0.0
```

### Traditional HTTPS URLs (Still Supported!)

```
https://charts.helm.sh/stable/nginx-ingress-1.0.0.tgz
https://github.com/myorg/charts/raw/main/mychart-1.0.0.tgz
```

## Troubleshooting

### "Failed to fetch manifest"

**Possible causes:**
- Registry doesn't support CORS from your origin
- Invalid chart URL or tag
- Network connectivity issues

**Solution:**
- Verify the chart exists in the registry
- Try accessing the registry URL directly in browser
- Check browser console for CORS errors

### "Chart layer not found"

**Possible causes:**
- The manifest exists but doesn't contain the Helm chart layer
- Chart may not be properly stored in OCI format

**Solution:**
- Verify the chart is properly pushed to the registry
- Try downloading with Helm CLI to verify: `helm pull oci://...`

### "Network error"

**Possible causes:**
- Registry is temporarily unavailable
- Firewall blocking the request
- Corporate proxy issues

**Solution:**
- Check your internet connection
- Try accessing the registry URL in a new tab
- Contact your network administrator if behind a corporate firewall

## Implementation Details

### Core Components

#### [src/utils/ociConverter.js](src/utils/ociConverter.js)
Utilities for OCI URL handling:
- `isOciUrl()`: Detects OCI format URLs
- `parseOciUrl()`: Parses OCI URL into components
- `convertOciToHttps()`: Converts OCI to registry API URL

#### [src/utils/helmChartParser.js](src/utils/helmChartParser.js)
Chart download and parsing:
- `downloadAndParseChart()`: Main function for downloading and parsing
- `getOciDownloadUrl()`: Converts OCI URL to registry API endpoint
- `DOWNLOAD_FROM_OCI_REGISTRY()`: Full OCI registry workflow
- `parseYamlValues()`: Simple YAML parser for values.yaml

#### [src/components/ChartDownloader.jsx](src/components/ChartDownloader.jsx)
UI component:
- Real-time OCI URL detection
- Visual feedback for OCI URLs
- Progress indicators
- Error handling and display

### OCI Registry Protocol

The application follows the OCI Distribution Specification:

1. **GET Manifest**: Fetch chart manifest from `/v2/{name}/manifests/{tag}`
2. **Parse Layers**: Extract Helm chart layer from manifest
3. **GET Blob**: Download chart from `/v2/{name}/blobs/{digest}`
4. **Extract**: Use JSZip to extract and parse the chart

### Security & Privacy

1. **No server storage**: Charts are never stored on a backend
2. **In-memory processing**: All processing happens in browser memory
3. **Direct registry access**: Downloads come directly from the registry
4. **No credentials stored**: Authentication (if needed) is handled by browser

## Limitations

1. **CORS Dependency**: Registry must support CORS for cross-origin requests
2. **Browser Memory**: Large charts are limited by available browser memory
3. **Authentication**: Private registries may require additional setup
4. **No caching**: Charts are downloaded fresh each time (consider adding service worker)

## Future Enhancements

Potential improvements for OCI support:

1. **Service Worker**: Add offline support and caching
2. **IndexedDB**: Store downloaded charts locally
3. **Authentication UI**: Built-in registry authentication
4. **Progress Indicators**: Detailed download progress for large charts
5. **Tag Listing**: Browse available chart versions from registry
6. **Chart Search**: Search registries for available charts
