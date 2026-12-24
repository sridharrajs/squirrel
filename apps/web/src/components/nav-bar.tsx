import Link from 'next/link';
import { Suspense } from 'react';

import { logout } from '@/app/actions';
import { requireOwner } from '@/lib/auth';

const avatarClass =
  'flex size-8 items-center justify-center rounded-full bg-zinc-200 text-sm font-medium dark:bg-zinc-800';

export function NavBar() {
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <nav className="flex h-14 items-center justify-between px-4 sm:px-6">
        {/* Placeholder until there's a logo. */}
        <Link href="/inbox" className="text-lg font-semibold">
          squirrel
        </Link>
        <Suspense fallback={<span className={avatarClass} />}>
          <AccountMenu />
        </Suspense>
      </nav>
    </header>
  );
}

/** The first letter of the owner's username, which opens a menu. The browser's popover handles closing it. */
async function AccountMenu() {
  const { username } = await requireOwner();

  return (
    <>
      <button
        type="button"
        popoverTarget="account-menu"
        aria-label="Account menu"
        className={`${avatarClass} cursor-pointer`}
      >
        {[...username][0].toUpperCase()}
      </button>
      <div
        id="account-menu"
        popover="auto"
        className="absolute inset-auto top-15 right-4 m-0 min-w-44 rounded-lg border border-zinc-200 bg-background p-1 text-sm text-foreground shadow-lg sm:right-6 dark:border-zinc-800"
      >
        <p className="truncate px-3 py-2 text-zinc-600 dark:text-zinc-400">{username}</p>
        <form action={logout}>
          <button
            type="submit"
            className="w-full cursor-pointer rounded-md px-3 py-2 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            Log out
          </button>
        </form>
      </div>
    </>
  );
}
