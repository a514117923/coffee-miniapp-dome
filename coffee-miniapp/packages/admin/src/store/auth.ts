import { create } from 'zustand';

interface AuthState {
  token: string;
  userInfo: any;
  setToken: (token: string) => void;
  setUserInfo: (info: any) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('admin_token') || '',
  userInfo: JSON.parse(localStorage.getItem('admin_user') || 'null'),
  setToken: (token) => {
    localStorage.setItem('admin_token', token);
    set({ token });
  },
  setUserInfo: (userInfo) => {
    localStorage.setItem('admin_user', JSON.stringify(userInfo));
    set({ userInfo });
  },
  logout: () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    set({ token: '', userInfo: null });
  },
}));
