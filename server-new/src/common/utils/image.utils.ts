import { Buffer } from 'node:buffer';

export const toImageDataUrl = (
  image: Uint8Array | null | undefined,
  mimeType: string,
): string | null => {
  if (!image) return null;

  return `data:${mimeType};base64,${Buffer.from(image).toString('base64')}`;
};
