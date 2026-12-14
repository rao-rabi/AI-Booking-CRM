/** The photo's address, versioned by its upload time so browsers can cache it for good. */
export function clinicianPhotoUrl(staffId: string, updatedAt: Date | null): string | null {
  return updatedAt ? `/api/clinicians/${staffId}/photo?v=${updatedAt.getTime()}` : null;
}
