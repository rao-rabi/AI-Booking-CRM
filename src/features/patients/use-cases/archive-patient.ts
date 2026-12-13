export type ArchiveDeps = {
  hasUpcoming: () => Promise<boolean>;
  setArchived: (archived: boolean) => Promise<boolean>;
};

export type ArchiveResult = 'done' | 'not_found' | 'has_upcoming';

/** Archives a patient who has left. Not while they still have appointments ahead. */
export async function archivePatient(deps: ArchiveDeps): Promise<ArchiveResult> {
  if (await deps.hasUpcoming()) return 'has_upcoming';
  return (await deps.setArchived(true)) ? 'done' : 'not_found';
}

/** Brings an archived patient back into the working lists. */
export async function restorePatient(
  deps: Pick<ArchiveDeps, 'setArchived'>,
): Promise<ArchiveResult> {
  return (await deps.setArchived(false)) ? 'done' : 'not_found';
}
