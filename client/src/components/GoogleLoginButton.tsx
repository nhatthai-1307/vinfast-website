import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';

interface GoogleLoginButtonProps {
  text?: string;
  isRegister?: boolean;
}

export default function GoogleLoginButton({ text, isRegister = false }: GoogleLoginButtonProps) {
  const { loginWithGoogle, loading } = useAuthStore();
  const { t } = useLanguageStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const tokenClientRef = useRef<any>(null);

  // Initialize official Google Identity Services
  useEffect(() => {
    if (!googleClientId || !googleClientId.trim()) return;

    const scriptId = 'google-gsi-client';

    const initGsi = () => {
      if ((window as any).google?.accounts?.oauth2) {
        try {
          tokenClientRef.current = (window as any).google.accounts.oauth2.initTokenClient({
            client_id: googleClientId,
            scope: 'email profile openid',
            callback: async (tokenResponse: any) => {
              if (tokenResponse?.access_token) {
                setSubmitting(true);
                try {
                  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                    headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                  });
                  const userInfo = await res.json();

                  if (userInfo?.email) {
                    const loginRes = await loginWithGoogle({
                      email: userInfo.email,
                      name: userInfo.name,
                      avatar: userInfo.picture,
                      googleId: userInfo.sub,
                    });

                    if (loginRes.success) {
                      toast.success(isRegister ? 'Đăng ký tài khoản Google thành công!' : 'Đăng nhập Google thành công!');
                      const from = (location.state as any)?.from?.pathname || '/';
                      navigate(from, { replace: true });
                    } else {
                      toast.error(loginRes.message || 'Đăng nhập Google thất bại');
                    }
                  }
                } catch {
                  toast.error('Lỗi khi lấy thông tin tài khoản Google');
                } finally {
                  setSubmitting(false);
                }
              }
            },
          });
        } catch (e) {
          console.warn('Google Token Client init error', e);
        }
      }
    };

    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initGsi;
      document.body.appendChild(script);
    } else {
      initGsi();
    }
  }, [googleClientId, isRegister, loginWithGoogle, navigate, location]);

  const handleButtonClick = () => {
    const google = (window as any).google;
    if (googleClientId && googleClientId.trim()) {
      if (tokenClientRef.current) {
        tokenClientRef.current.requestAccessToken({ prompt: 'select_account' });
        return;
      } else if (google?.accounts?.oauth2) {
        try {
          tokenClientRef.current = google.accounts.oauth2.initTokenClient({
            client_id: googleClientId,
            scope: 'email profile openid',
            callback: async (tokenResponse: any) => {
              if (tokenResponse?.access_token) {
                setSubmitting(true);
                try {
                  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                    headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                  });
                  const userInfo = await res.json();

                  if (userInfo?.email) {
                    const loginRes = await loginWithGoogle({
                      email: userInfo.email,
                      name: userInfo.name,
                      avatar: userInfo.picture,
                      googleId: userInfo.sub,
                    });

                    if (loginRes.success) {
                      toast.success(isRegister ? 'Đăng ký tài khoản Google thành công!' : 'Đăng nhập Google thành công!');
                      const from = (location.state as any)?.from?.pathname || '/';
                      navigate(from, { replace: true });
                    } else {
                      toast.error(loginRes.message || 'Đăng nhập Google thất bại');
                    }
                  }
                } catch {
                  toast.error('Lỗi khi lấy thông tin tài khoản Google');
                } finally {
                  setSubmitting(false);
                }
              }
            },
          });
          tokenClientRef.current.requestAccessToken({ prompt: 'select_account' });
          return;
        } catch (err) {
          console.warn('Error launching Google Popup', err);
        }
      }
    }

    toast.info('Đang kết nối dịch vụ xác thực Google, vui lòng thử lại sau giây lát...');
  };

  return (
    <motion.button
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      type="button"
      onClick={handleButtonClick}
      disabled={loading || submitting}
      className="w-full py-3.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-400 rounded-xl font-semibold text-xs text-slate-700 hover:text-slate-900 transition-all flex items-center justify-center gap-3 shadow-2xs hover:shadow-sm disabled:opacity-50"
    >
      {/* Official Google 'G' SVG Logo */}
      <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
        <path
          fill="#4285F4"
          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.03h3.88c2.27-2.09 3.665-5.17 3.665-9.12z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.03c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.13C3.27 21.37 7.34 24 12 24z"
        />
        <path
          fill="#FBBC05"
          d="M5.28 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.58H1.26C.46 8.17 0 9.99 0 12s.46 3.83 1.26 5.42l4.02-3.13z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.27 2.63 1.26 6.58l4.02 3.13c.95-2.83 3.6-4.96 6.72-4.96z"
        />
      </svg>
      <span>
        {submitting
          ? t('google.authenticating')
          : text || (isRegister ? t('google.registerBtn') : t('google.loginBtn'))}
      </span>
    </motion.button>
  );
}
