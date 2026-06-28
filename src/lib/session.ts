import type { User } from '@/types/product';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';
const maxAge = 60 * 60 * 24;

const setCookie = (name: string, value: string) => {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
};

export const saveSession = (token: string, user: User) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  setCookie('auth_token', token);
  setCookie('auth_role', user.role);
};

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  document.cookie = 'auth_token=; path=/; max-age=0; SameSite=Lax';
  document.cookie = 'auth_role=; path=/; max-age=0; SameSite=Lax';
};

export const getSessionUser = (): User | null => {
  if (typeof window === 'undefined') return null;

  const value = localStorage.getItem(USER_KEY);
  if (!value) return null;

  try {
    return JSON.parse(value) as User;
  } catch {
    clearSession();
    return null;
  }
};
