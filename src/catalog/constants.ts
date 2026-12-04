export const MAX_VIDEO_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_MB = MAX_VIDEO_BYTES / (1024 * 1024);
/** Matches MP4 and MOV (QuickTime) mime types. */
export const VIDEO_MIME = /mp4|quicktime/i;

export const IMAGE_PICK_OPTIONS = {
  mediaType: 'photo' as const,
  quality: 0.8 as const,
  maxWidth: 1600,
  maxHeight: 1600,
};
