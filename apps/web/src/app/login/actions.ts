'use server';

import { redirect } from 'next/navigation';

import { signIn } from '@/lib/auth';

export type LoginState = { error: string; username: string } | null;

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get('username') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  if (!username || !password) {
    return { error: 'Enter your username and password.', username };
  }

  let signedIn: boolean;
  try {
    signedIn = await signIn(username, password);
  } catch (error) {
    console.error('Login failed', error);
    return { error: 'Something went wrong. Try again in a moment.', username };
  }
  if (!signedIn) return { error: 'Wrong username or password.', username };

  redirect('/inbox');
}
