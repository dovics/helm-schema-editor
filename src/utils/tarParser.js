import pako from 'pako';

/**
 * Parse tar.gz file and extract files
 * @param {ArrayBuffer} arrayBuffer - The tar.gz file data
 * @returns {Promise<Map<string, {content: string, size: number}>>} Map of filename to file info
 */
export async function parseTarGz(arrayBuffer) {
  try {
    // Step 1: Decompress gzip
    const decompressed = pako.ungzip(new Uint8Array(arrayBuffer));

    // Step 2: Parse tar format
    const files = new Map();
    let offset = 0;
    const data = decompressed;

    while (offset < data.length) {
      // TAR header is 512 bytes
      const header = data.slice(offset, offset + 512);

      // Check if we're at the end (empty header)
      if (isHeaderEmpty(header)) {
        break;
      }

      // Parse file name (offset 0, length 100)
      const fileName = bytesToString(header, 0, 100).trim();

      // Parse file size (offset 124, length 12, octal)
      const fileSize = parseInt(bytesToString(header, 124, 12).trim(), 8);

      // Parse file type (offset 156)
      const fileType = header[156];

      // Skip if it's a directory or other special file
      if (fileType === 0 || fileType === 48) { // Regular file
        // Calculate start of file content (aligned to 512-byte boundary)
        let contentStart = offset + 512;
        const contentEnd = contentStart + fileSize;

        // Extract file content
        const content = data.slice(contentStart, contentEnd);
        files.set(fileName, {
          content: new Uint8Array(content),
          size: fileSize
        });
      }

      // Move to next header (file content + padding, aligned to 512 bytes)
      offset += 512 + Math.ceil(fileSize / 512) * 512;
    }

    return files;
  } catch (error) {
    throw new Error(`Failed to parse tar.gz: ${error.message}`);
  }
}

/**
 * Convert bytes to string
 */
function bytesToString(bytes, start, length) {
  let str = '';
  for (let i = start; i < start + length && i < bytes.length; i++) {
    const byte = bytes[i];
    if (byte === 0) break;
    str += String.fromCharCode(byte);
  }
  return str;
}

/**
 * Check if TAR header is empty (all zeros)
 */
function isHeaderEmpty(header) {
  for (let i = 0; i < 512; i++) {
    if (header[i] !== 0) {
      return false;
    }
  }
  return true;
}

/**
 * Convert Uint8Array to string (unused but kept for reference)
 */
function UINT8_ARRAY_TO_STRING(array) {
  let str = '';
  for (let i = 0; i < array.length; i++) {
    str += String.fromCharCode(array[i]);
  }
  return str;
}

/**
 * Parse tar.gz and convert to text content map
 * @param {ArrayBuffer} arrayBuffer - The tar.gz file data
 * @returns {Promise<Map<string, string>>} Map of filename to content string
 */
export async function parseTarGzAsText(arrayBuffer) {
  const files = await parseTarGz(arrayBuffer);
  const textFiles = new Map();

  for (const [fileName, fileInfo] of files.entries()) {
    // Try to decode as UTF-8 text
    const decoder = new TextDecoder('utf-8');
    const content = decoder.decode(fileInfo.content);
    textFiles.set(fileName, content);
  }

  return textFiles;
}
