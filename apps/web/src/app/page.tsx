import { Suspense } from 'react';

import { NavBar } from '@/components/nav-bar';
import { requireOwner } from '@/lib/auth';

import { logout } from './actions';

export default function Home() {
  return (
    <>
      <NavBar />
      <main className="flex flex-1 flex-col items-center justify-center gap-2 p-8">
        <Suspense fallback={<p className="text-zinc-600 dark:text-zinc-400">Loading…</p>}>
          <Bookmarks />
        </Suspense>
      </main>
    </>
  );
}

async function Bookmarks() {
  const owner = await requireOwner();

  return (
    <>
      <p className="text-center text-zinc-600 dark:text-zinc-400">
        Your bookmarks from pinboard will show up here.
      </p>
      <form action={logout} className="mt-4 text-sm">
        Logged in as {owner.username} ·{' '}
        <button type="submit" className="cursor-pointer underline">
          Log out
        </button>
      </form>
    </>
  );
}
