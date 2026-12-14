import { imageType, type ImageType } from '@/shared/lib/images/image-type';
import { PHOTO_MAX_BYTES } from '@/shared/lib/images/limits';

export type PhotoOutcome = 'saved' | 'not_owner' | 'too_large' | 'not_an_image';

type Deps = { save: (contentType: ImageType) => Promise<void> };

/** A clinician's portrait: owner only, a real JPEG, PNG or WebP, and small. */
export async function setClinicianPhoto(
  input: { canManage: boolean; bytes: Uint8Array },
  deps: Deps,
): Promise<PhotoOutcome> {
  if (!input.canManage) return 'not_owner';
  if (input.bytes.byteLength > PHOTO_MAX_BYTES) return 'too_large';
  const type = imageType(input.bytes);
  if (!type) return 'not_an_image';
  await deps.save(type);
  return 'saved';
}
