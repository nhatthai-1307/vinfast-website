import { create } from 'zustand';
import api from '../services/api';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'staff' | 'customer';
  phone?: string;
  avatar?: string;
  isEmailConfirmed?: boolean;
}

interface RegisterResult {
  success: boolean;
  requireOtp?: boolean;
  email?: string;
  otpCode?: string;
  message?: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  error: string | null;
  login: (credentials: any) => Promise<{ success: boolean; requireOtp?: boolean; email?: string; otpCode?: string }>;
  register: (userData: any) => Promise<RegisterResult>;
  verifyOtp: (payload: { email: string; otpCode: string }) => Promise<boolean>;
  resendOtp: (email: string) => Promise<{ success: boolean; otpCode?: string; message?: string }>;
  loginWithGoogle: (data: { credential?: string; token?: string; email?: string; name?: string; avatar?: string; googleId?: string }) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  updateProfile: (details: any) => Promise<boolean>;
  changePassword: (payload: { currentPassword: string; newPassword: string }) => Promise<{ success: boolean; message?: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; message?: string }>;
  resetPassword: (payload: { email: string; resetToken: string; newPassword: string }) => Promise<{ success: boolean; message?: string }>;
  clearError: () => void;
}

const normalizeUser = (u: any): User | null => {
  if (!u) return null;
  return {
    ...u,
    id: u.id || u._id,
  };
};

export const useAuthStore = create<AuthState>((set) => {
  // Read initial values from localStorage
  const rawUser = localStorage.getItem('user');
  const initialUser = rawUser ? normalizeUser(JSON.parse(rawUser)) : null;
  const initialToken = localStorage.getItem('accessToken');

  // Listen to auth-expired event from API interceptor
  if (typeof window !== 'undefined') {
    window.addEventListener('auth-expired', () => {
      set({ user: null, accessToken: null, error: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' });
    });
  }

  return {
    user: initialUser,
    accessToken: initialToken,
    loading: false,
    error: null,

    loginWithGoogle: async (googleData) => {
      set({ loading: true, error: null });
      try {
        const res = await api.post('/auth/google', googleData);
        const { accessToken, refreshToken, user } = res.data;
        const normalized = normalizeUser(user);

        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('user', JSON.stringify(normalized));

        set({ user: normalized, accessToken, loading: false });
        return { success: true };
      } catch (err: any) {
        const errMsg = err.response?.data?.message || 'Đăng nhập Google thất bại';
        set({ error: errMsg, loading: false });
        return { success: false, message: errMsg };
      }
    },

    login: async (credentials) => {
      set({ loading: true, error: null });
      try {
        const res = await api.post('/auth/login', credentials);
        const { accessToken, refreshToken, user } = res.data;
        const normalized = normalizeUser(user);

        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('user', JSON.stringify(normalized));

        set({ user: normalized, accessToken, loading: false });
        return { success: true };
      } catch (err: any) {
        if (err.response?.data?.requireOtp) {
          set({ loading: false, error: err.response.data.message });
          return {
            success: false,
            requireOtp: true,
            email: err.response.data.email,
            otpCode: err.response.data.otpCode,
          };
        }
        const errMsg = err.response?.data?.message || 'Đăng nhập thất bại';
        set({ error: errMsg, loading: false });
        return { success: false };
      }
    },

    register: async (userData) => {
      set({ loading: true, error: null });
      try {
        const res = await api.post('/auth/register', userData);
        set({ loading: false });
        return {
          success: true,
          requireOtp: res.data.requireOtp,
          email: res.data.email,
          otpCode: res.data.otpCode,
          message: res.data.message,
        };
      } catch (err: any) {
        const errMsg = err.response?.data?.message || 'Đăng ký thất bại';
        set({ error: errMsg, loading: false });
        return { success: false, message: errMsg };
      }
    },

    verifyOtp: async ({ email, otpCode }) => {
      set({ loading: true, error: null });
      try {
        const res = await api.post('/auth/verify-otp', { email, otpCode });
        const { accessToken, refreshToken, user } = res.data;

        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('user', JSON.stringify(user));

        set({ user, accessToken, loading: false });
        return true;
      } catch (err: any) {
        const errMsg = err.response?.data?.message || 'Xác thực mã OTP thất bại';
        set({ error: errMsg, loading: false });
        return false;
      }
    },

    resendOtp: async (email) => {
      set({ error: null });
      try {
        const res = await api.post('/auth/resend-otp', { email });
        return {
          success: true,
          otpCode: res.data.otpCode,
          message: res.data.message,
        };
      } catch (err: any) {
        const errMsg = err.response?.data?.message || 'Gửi lại mã OTP thất bại';
        set({ error: errMsg });
        return { success: false, message: errMsg };
      }
    },

    logout: async () => {
      try {
        await api.post('/auth/logout');
      } catch (err) {
        // Ignore logout errors, clear state anyway
      } finally {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        set({ user: null, accessToken: null });
      }
    },

    updateProfile: async (details) => {
      set({ loading: true, error: null });
      try {
        const res = await api.put('/auth/update-details', details);
        const { user } = res.data;
        localStorage.setItem('user', JSON.stringify(user));
        set({ user, loading: false });
        return true;
      } catch (err: any) {
        const errMsg = err.response?.data?.message || 'Cập nhật thất bại';
        set({ error: errMsg, loading: false });
        return false;
      }
    },

    changePassword: async ({ currentPassword, newPassword }) => {
      set({ loading: true, error: null });
      try {
        const res = await api.put('/auth/change-password', { currentPassword, newPassword });
        set({ loading: false });
        return { success: true, message: res.data.message };
      } catch (err: any) {
        const errMsg = err.response?.data?.message || 'Đổi mật khẩu thất bại';
        set({ error: errMsg, loading: false });
        return { success: false, message: errMsg };
      }
    },

    forgotPassword: async (email) => {
      set({ loading: true, error: null });
      try {
        const res = await api.post('/auth/forgot-password', { email });
        set({ loading: false });
        return { success: true, message: res.data.message, devOtp: res.data.devOtp };
      } catch (err: any) {
        const errMsg = err.response?.data?.message || 'Không thể gửi yêu cầu đặt lại mật khẩu';
        set({ error: errMsg, loading: false });
        return { success: false, message: errMsg };
      }
    },

    resetPassword: async ({ email, resetToken, newPassword }) => {
      set({ loading: true, error: null });
      try {
        const res = await api.post('/auth/reset-password', { email, resetToken, newPassword });
        set({ loading: false });
        return { success: true, message: res.data.message };
      } catch (err: any) {
        const errMsg = err.response?.data?.message || 'Đặt lại mật khẩu thất bại';
        set({ error: errMsg, loading: false });
        return { success: false, message: errMsg };
      }
    },

    clearError: () => set({ error: null }),
  };
});

