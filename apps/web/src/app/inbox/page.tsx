import type { Metadata } from 'next';
import { Suspense } from 'react';

import { NavBar } from '@/components/nav-bar';
import { requireOwner } from '@/lib/auth';

export const metadata: Metadata = { title: 'Inbox · sq' };

export default function InboxPage() {
  return (
    <>
      <NavBar />
      <main className="flex flex-1 flex-col items-center justify-center p-8">
        <Suspense fallback={<p className="text-zinc-600 dark:text-zinc-400">Loading…</p>}>
          <Bookmarks />
        </Suspense>
      </main>
    </>
  );
}

async function Bookmarks() {
  await requireOwner();

  return (
    <p className="text-center text-zinc-600 dark:text-zinc-400">
      Your bookmarks from pinboard will show up here.
    </p>
  );
}
