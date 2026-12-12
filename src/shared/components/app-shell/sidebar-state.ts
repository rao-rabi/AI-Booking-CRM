import { cookies } from 'next/headers';

import { SIDEBAR_COOKIE, type SidebarState } from './sidebar-cookie';

/** The desktop sidebar as the person left it; read on the server so it never jumps on load. */
export async function readSidebarState(): Promise<SidebarState> {
  return (await cookies()).get(SIDEBAR_COOKIE)?.value === 'collapsed' ? 'collapsed' : 'expanded';
}
