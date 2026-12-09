import { bytesToDataUrlSize } from '../core/utils.js';

export const MAX_SOURCE_BYTES = 20 * 1024 * 1024;
export const MAX_IMAGE_EDGE = 300;

export class ImageProcessingError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'ImageProcessingError';
    this.code = code;
  }
}

async function decodeImage(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file);
    } catch {
      // Fall through to the <img> decoder for formats createImageBitmap rejects.
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.decoding = 'async';
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Resizes a user photo to at most 300x300 and re-encodes it as WebP (or JPEG
 * when WebP is unavailable). The canvas is created in memory and never needs
 * to be attached to the document.
 */
export async function compressImage(file, { maxEdge = MAX_IMAGE_EDGE, quality = 0.8 } = {}) {
  if (!(file instanceof Blob) || !String(file.type).startsWith('image/')) {
    throw new ImageProcessingError('not-image', 'The selected file is not an image');
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new ImageProcessingError('too-large', 'The image is too large');
  }

  let source;
  try {
    source = await decodeImage(file);
  } catch {
    throw new ImageProcessingError('corrupt', 'The image could not be decoded');
  }

  const width = source.width || source.naturalWidth || 0;
  const height = source.height || source.naturalHeight || 0;
  if (!width || !height) {
    source.close?.();
    throw new ImageProcessingError('corrupt', 'The image has no size');
  }

  const scale = Math.min(1, maxEdge / Math.max(width, height));
  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) {
    source.close?.();
    throw new ImageProcessingError('canvas', 'Canvas is not available');
  }
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, targetWidth, targetHeight);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  try {
    context.drawImage(source, 0, 0, targetWidth, targetHeight);
  } catch {
    source.close?.();
    throw new ImageProcessingError('corrupt', 'The image could not be drawn');
  }
  source.close?.();

  let dataUrl = canvas.toDataURL('image/webp', quality);
  if (!dataUrl.startsWith('data:image/webp')) {
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }
  if (!dataUrl.startsWith('data:image/')) {
    throw new ImageProcessingError('encode', 'The image could not be encoded');
  }

  canvas.width = 1;
  canvas.height = 1;

  return {
    dataUrl,
    width: targetWidth,
    height: targetHeight,
    bytes: bytesToDataUrlSize(dataUrl),
    originalName: file.name || 'photo',
    sourceBytes: file.size,
  };
}
