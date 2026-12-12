export type Practice = { name: string; role: 'owner' | 'staff' };

/** The signed-in practice, pinned to the foot of the sidebar. */
export function PracticeBadge({ practice }: { practice: Practice }) {
  return (
    <div
      className="flex items-center gap-3 border-t border-sidebar-border pt-4 collapsed:justify-center"
      title={practice.name}
    >
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-highlight text-sm font-bold text-sidebar"
      >
        {practice.name.charAt(0).toUpperCase()}
      </span>
      <div className="min-w-0 collapsed:sr-only">
        <p className="truncate text-sm font-semibold text-white">{practice.name}</p>
        <p className="text-xs text-sidebar-muted capitalize">{practice.role}</p>
      </div>
    </div>
  );
}
