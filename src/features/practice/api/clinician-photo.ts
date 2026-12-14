import { z } from 'zod';

import { getDb } from '@/shared/lib/db/db';
import { withRls } from '@/shared/lib/db/rls';
import { can } from '@/shared/lib/security/permissions';
import { requireMember } from '@/shared/lib/security/require-member';

import { loadPhoto, removePhoto, savePhoto } from '../data/photo-repo';
import { setClinicianPhoto } from '../use-cases/set-clinician-photo';

const MESSAGES = {
  not_owner: 'Only the practice owner can change photos.',
  too_large: 'That photo is too large. Please choose a smaller one.',
  not_an_image: 'Please choose a JPG, PNG or WebP photo.',
} as const;

const ownerOnly = () => Response.json({ error: MESSAGES.not_owner }, { status: 403 });

/** Serves a portrait. The URL carries a version, so it can be cached for good. */
export async function servePhoto(id: string): Promise<Response> {
  const photo = z.uuid().safeParse(id).success ? await loadPhoto(getDb(), id) : null;
  if (!photo) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(photo.bytes), {
    headers: {
      'Content-Type': photo.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

/** The owner uploads a portrait as the raw image bytes; the proxy has checked the origin. */
export async function uploadPhoto(id: string, request: Request): Promise<Response> {
  const member = await requireMember();
  if (!z.uuid().safeParse(id).success) return new Response(null, { status: 404 });
  const bytes = new Uint8Array(await request.arrayBuffer());
  const outcome = await setClinicianPhoto(
    { canManage: can(member.role, 'practice.manage'), bytes },
    {
      save: (contentType) =>
        withRls(getDb(), member.userId, (tx) =>
          savePhoto(tx, member.workspaceId, id, { contentType, bytes: Buffer.from(bytes) }),
        ),
    },
  );
  if (outcome === 'saved') return Response.json({ ok: true });
  return Response.json(
    { error: MESSAGES[outcome] },
    { status: outcome === 'not_owner' ? 403 : 400 },
  );
}

export async function deletePhoto(id: string): Promise<Response> {
  const member = await requireMember();
  if (!can(member.role, 'practice.manage')) return ownerOnly();
  if (!z.uuid().safeParse(id).success) return new Response(null, { status: 404 });
  await withRls(getDb(), member.userId, (tx) => removePhoto(tx, member.workspaceId, id));
  return Response.json({ ok: true });
}
