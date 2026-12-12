import { NavTabs } from './nav-tabs';

export function TopBar({ signOut }: { signOut: () => Promise<void> }) {
  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-10 px-6">
        <span className="font-display text-2xl text-ink">Stub</span>
        <NavTabs />
        <form action={signOut} className="ml-auto">
          <button type="submit" className="text-sm text-pencil hover:text-ink">
            Sign out
          </button>
        </form>
      </div>
    </header>
  );
}
