const YT_REGEX = /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i;
const IMAGE_EXT = /\.(avif|bmp|gif|jpe?g|png|svg|webp)(\?.*)?$/i;
const VIDEO_EXT = /\.(m4v|mov|mp4|ogg|ogv|webm)(\?.*)?$/i;

function isBlob(value) {
  return typeof Blob !== 'undefined' && value instanceof Blob;
}

function isFile(value) {
  return typeof File !== 'undefined' && value instanceof File;
}

function isBlobUrl(value = '') {
  return typeof value === 'string' && value.startsWith('blob:');
}

export function detectMediaType(input = {}) {
  if (input.type && input.type !== 'auto') return input.type;

  const url = input.url || input.embedUrl || '';
  const mimeType = input.mimeType || input.file?.type || input.blob?.type || '';
  const fileName = input.fileName || input.file?.name || '';

  if (input.videoBlob || isBlob(input.blob) || isFile(input.file)) {
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('image/')) return 'image';
  }

  if (YT_REGEX.test(url)) return 'youtube';
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (IMAGE_EXT.test(url) || IMAGE_EXT.test(fileName)) return 'image';
  if (VIDEO_EXT.test(url) || VIDEO_EXT.test(fileName) || isBlobUrl(url)) return 'video';
  return 'image';
}

export function getYouTubeVideoId(url = '') {
  const match = url.match(YT_REGEX);
  return match ? match[1] : null;
}

export function getYouTubeEmbedUrl(url = '', videoId = null) {
  const id = videoId || getYouTubeVideoId(url);
  return id ? `https://www.youtube.com/embed/${id}` : null;
}

export function getYouTubeThumbUrl(url = '', videoId = null) {
  const id = videoId || getYouTubeVideoId(url);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}

export function normalizeMedia(input = {}, idSeed = 0) {
  const source = input && typeof input === 'object' ? { ...input } : {};
  const type = detectMediaType(source);
  const media = {
    id: source.id ?? idSeed,
    type,
    title: source.title || '',
    url: source.url || source.src || '',
    embedUrl: source.embedUrl || '',
    thumbUrl: source.thumbUrl || '',
    poster: source.poster || source.thumbUrl || '',
    mimeType: source.mimeType || '',
    fileName: source.fileName || source.file?.name || '',
    channelName: source.channelName || '',
    objectUrlFromBlob: false,
    img: null,
    file: source.file || null,
    blob: source.blob || source.videoBlob || null
  };

  if ((isBlob(media.blob) || isFile(media.file)) && !media.url) {
    const payload = media.file || media.blob;
    media.url = URL.createObjectURL(payload);
    media.objectUrlFromBlob = true;
    media.mimeType = media.mimeType || payload.type || '';
    media.fileName = media.fileName || (payload.name || 'blob-media');
  }

  if (type === 'youtube') {
    media.embedUrl = media.embedUrl || getYouTubeEmbedUrl(media.url);
    media.thumbUrl = media.thumbUrl || getYouTubeThumbUrl(media.url);
    media.poster = media.poster || media.thumbUrl;
  }

  if (type === 'video') {
    media.poster = media.poster || media.thumbUrl || '';
  }

  if (type === 'image') {
    media.poster = media.poster || media.url;
  }

  return media;
}
