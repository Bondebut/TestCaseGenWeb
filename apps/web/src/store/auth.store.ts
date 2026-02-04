import { create } from 'zustand';

export type User = {
  userId: string;
  email: string;
  roles: string[];
  permissions: string[];
};

type AuthState = {
  accessToken: string | null;
  user: User | null;

  setSession: (access: string, user: User) => void;
  clear: () => void;
};

export const authStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,

  setSession: (access, user) => set({ accessToken: access, user }),
  clear: () => set({ accessToken: null, user: null }),
}));
