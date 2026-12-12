'use client';

import { useState } from 'react';

import { SIDEBAR_COOKIE, type SidebarState } from '../components/app-shell/sidebar-cookie';

const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * Collapses or expands the desktop sidebar. The state lives on <html data-sidebar>, so CSS
 * does the layout, and in a cookie, so the next page renders the same way on the server.
 */
export function useSidebarCollapse(initial: SidebarState) {
  const [state, setState] = useState(initial);

  const toggle = () => {
    const next: SidebarState = state === 'collapsed' ? 'expanded' : 'collapsed';
    document.documentElement.dataset.sidebar = next;
    document.cookie = `${SIDEBAR_COOKIE}=${next}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
    setState(next);
  };

  return { collapsed: state === 'collapsed', toggle };
}
