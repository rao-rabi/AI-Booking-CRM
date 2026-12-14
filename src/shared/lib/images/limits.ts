/** 300 KB: the browser shrinks a portrait to about 50 KB before it is sent. */
export const PHOTO_MAX_BYTES = 300 * 1024;

/** The one route allowed a body past the general 16 KB limit, and only for a photo. */
export const PHOTO_UPLOAD_PATH = /^\/api\/clinicians\/[0-9a-f-]{36}\/photo$/;
