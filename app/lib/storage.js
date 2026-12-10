import { Files } from 'files-sdk';
import { neon } from 'files-sdk/neon';

const BUCKET = 'uploads';
const AVATAR_PREFIX = 'avatars/';

let files = null;

function getFiles() {
  if (!files) files = new Files({ adapter: neon({ bucket: BUCKET }) });
  return files;
}

export function avatarPrefix(userId) {
  return `${AVATAR_PREFIX}${userId}/`;
}

export async function putAvatar(userId, body, contentType) {
  const key = `${avatarPrefix(userId)}${crypto.randomUUID()}`;
  const ext = contentType === 'image/png' ? '.png' : contentType === 'image/webp' ? '.webp' : '.jpg';
  const finalKey = `${key}${ext}`;
  await getFiles().upload(finalKey, body, { contentType });
  return finalKey;
}

export async function deleteObject(key) {
  if (!key) return;
  try {
    await getFiles().delete(key);
  } catch (error) {
    console.error('[zmath] failed to delete storage object', key, error);
  }
}

export async function deleteUserAvatars(userId) {
  const prefix = avatarPrefix(userId);
  try {
    const listed = await getFiles().list({ prefix });
    const items = listed?.items || [];
    await Promise.all(items.map((item) => deleteObject(item.key)));
  } catch (error) {
    console.error('[zmath] failed to list avatar objects', userId, error);
  }
}

export async function avatarUrl(key, expiresIn = 3600) {
  return getFiles().url(key, { expiresIn });
}
