/** The line under a form: the friendly error, or a quiet confirmation. */
export function FormStatus({ error, saved }: { error: string | null; saved: boolean }) {
  return (
    <p
      role="status"
      className={error ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}
    >
      {error ?? (saved ? 'Saved.' : '')}
    </p>
  );
}
