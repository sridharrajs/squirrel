'use client';

import { useActionState } from 'react';

import { login } from './actions';

const inputClass =
  'rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-base dark:border-zinc-700';

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);

  return (
    <form action={action} className="flex w-full max-w-xs flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm">
        Username
        <input
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          defaultValue={state?.username}
          required
          className={inputClass}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </label>
      <p role="alert" className="text-sm text-red-600 empty:hidden dark:text-red-400">
        {state?.error}
      </p>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-foreground px-3 py-2 font-medium text-background disabled:opacity-60"
      >
        {pending ? 'Logging in…' : 'Log in'}
      </button>
    </form>
  );
}
