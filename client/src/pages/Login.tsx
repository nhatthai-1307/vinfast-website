import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';
import { Mail, ArrowLeft, ShieldCheck, KeyRound, RefreshCw, AlertCircle, Shield, Zap, Car } from 'lucide-react';
import { toast } from 'react-toastify';
import MonkeyPasswordInput from '../components/MonkeyPasswordInput';
import GoogleLoginButton from '../components/GoogleLoginButton';
import { motion } from 'framer-motion';

export default function Login() {
  const { t } = useLanguageStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // OTP Verification States (in case account is not yet verified)
  const [isOtpStep, setIsOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  
  const { login, verifyOtp, resendOtp, loading, error, clearError } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  // Timer for resending OTP
  useEffect(() => {
    let timer: any;
    if (isOtpStep && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else if (countdown === 0) {
      setCanResend(true);
    }
    return () => clearInterval(timer);
  }, [isOtpStep, countdown]);

  const redirectByRole = () => {
    // If user was redirected from a protected page, go back there
    const from = (location.state as any)?.from?.pathname;
    if (from && from !== '/login') {
      navigate(from, { replace: true });
      return;
    }
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const u = JSON.parse(userStr);
      if (u.role === 'admin' || u.role === 'staff') {
        navigate('/admin');
      } else {
        navigate('/profile');
      }
    } else {
      navigate('/');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Vui lòng nhập đầy đủ email và mật khẩu');
      return;
    }

    const res = await login({ email, password });
    if (res.success) {
      toast.success('Đăng nhập thành công! Chào mừng quay trở lại.');
      redirectByRole();
    } else if (res.requireOtp) {
      setPendingEmail(res.email || email);
      setIsOtpStep(true);
      setCountdown(60);
      setCanResend(false);
      toast.info('Tài khoản chưa kích hoạt Email. Vui lòng nhập mã OTP để xác thực.');
    } else {
      toast.error('Đăng nhập thất bại. Email hoặc mật khẩu không chính xác.');
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode || otpCode.length < 6) {
      toast.error('Vui lòng nhập đầy đủ 6 chữ số mã OTP');
      return;
    }

    const success = await verifyOtp({ email: pendingEmail, otpCode: otpCode.trim() });
    if (success) {
      toast.success('Xác thực Email thành công! Đã đăng nhập vào hệ thống.');
      redirectByRole();
    } else {
      toast.error('Mã OTP không chính xác hoặc đã hết hạn.');
    }
  };

  const handleResendOtp = async () => {
    if (!canResend) return;
    const res = await resendOtp(pendingEmail);
    if (res.success) {
      setCountdown(60);
      setCanResend(false);
      toast.info(`Mã OTP mới đã được gửi đến ${pendingEmail}`);
    } else {
      toast.error(res.message || 'Không thể gửi lại mã OTP');
    }
  };

  const staggerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.5,
        ease: "easeOut"
      }
    })
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Panel - Bright Modern Showcase */}
      <div className="hidden lg:flex w-[45%] relative bg-gradient-to-br from-[#EAF2FF] via-[#F2F7FF] to-[#E0F2FE] border-r border-slate-200/80 flex-col justify-between p-12 overflow-hidden text-slate-900">
        {/* Soft Ambient Orbs */}
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.35, 0.55, 0.35] }} 
          transition={{ duration: 8, repeat: Infinity }} 
          className="absolute -top-20 -left-20 w-96 h-96 bg-blue-300/40 rounded-full blur-3xl pointer-events-none" 
        />
        <motion.div 
          animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.5, 0.3] }} 
          transition={{ duration: 10, repeat: Infinity, delay: 2 }} 
          className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-sky-300/40 rounded-full blur-3xl pointer-events-none" 
        />
        
        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-blue-700 bg-white/80 backdrop-blur-md px-3.5 py-2 rounded-full border border-slate-200/80 shadow-2xs transition-all">
            <ArrowLeft className="w-4 h-4" /> {t('auth.backHome')}
          </Link>
        </div>

        <div className="relative z-10 max-w-md">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="w-16 h-16 bg-gradient-to-br from-[#0F3B8C] via-blue-600 to-sky-400 rounded-2xl flex items-center justify-center mb-8 shadow-lg shadow-blue-500/25">
              <span className="text-white font-black text-3xl tracking-tighter">V</span>
            </div>
            <h1 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">{t('auth.welcomeBack')}</h1>
            <p className="text-slate-600 text-base mb-10 leading-relaxed">{t('auth.welcomeSub')}</p>

            <div className="space-y-4">
              <motion.div custom={1} variants={staggerVariants} initial="hidden" animate="visible" className="flex items-center gap-4 p-3.5 rounded-2xl bg-white/80 backdrop-blur-md border border-white shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center flex-shrink-0">
                  <Shield className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{t('auth.security')}</h3>
                  <p className="text-xs text-slate-500">{t('auth.securitySub')}</p>
                </div>
              </motion.div>
              <motion.div custom={2} variants={staggerVariants} initial="hidden" animate="visible" className="flex items-center gap-4 p-3.5 rounded-2xl bg-white/80 backdrop-blur-md border border-white shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center flex-shrink-0">
                  <Zap className="w-5 h-5 text-sky-600" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{t('auth.experience')}</h3>
                  <p className="text-xs text-slate-500">{t('auth.experienceSub')}</p>
                </div>
              </motion.div>
              <motion.div custom={3} variants={staggerVariants} initial="hidden" animate="visible" className="flex items-center gap-4 p-3.5 rounded-2xl bg-white/80 backdrop-blur-md border border-white shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center flex-shrink-0">
                  <Car className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{t('auth.tech')}</h3>
                  <p className="text-xs text-slate-500">{t('auth.techSub')}</p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
        
        <div className="relative z-10 text-xs font-medium text-slate-500">
          &copy; {new Date().getFullYear()} {t('auth.allRights')}
        </div>
      </div>

      {/* Right Panel - Form Area */}
      <div className="w-full lg:w-[55%] flex items-center justify-center p-4 lg:p-12 relative bg-white">
        {/* Mobile only back link */}
        <Link to="/" className="lg:hidden absolute top-6 left-6 text-xs text-gray-500 hover:text-gray-900 flex items-center gap-1.5 transition-colors">
          <ArrowLeft className="w-4 h-4" /> {t('auth.back')}
        </Link>

        <motion.div 
          initial={{ opacity: 0, x: 20 }} 
          animate={{ opacity: 1, x: 0 }} 
          transition={{ duration: 0.5 }}
          className="w-full max-w-md space-y-8"
        >
          {/* ================= OTP VERIFICATION STEP ================= */}
          {isOtpStep ? (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto border border-blue-100 shadow-sm mb-6">
                  <ShieldCheck className="w-8 h-8 text-blue-600" />
                </div>
                <h2 className="text-3xl font-extrabold tracking-wider text-gray-900">{t('auth.otpTitle')}</h2>
                <p className="text-sm text-gray-500 leading-relaxed max-w-xs mx-auto">
                  {t('auth.otpSentTo')}<br />
                  <strong className="text-blue-600 font-bold">{pendingEmail}</strong>
                </p>
              </div>

              {error && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-center text-sm flex items-center justify-center gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}

              <form onSubmit={handleVerifyOtp} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs text-gray-600 font-semibold block uppercase text-center tracking-wide">
                    {t('auth.otp6Digits')}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={otpCode}
                      onChange={(e) => {
                        setOtpCode(e.target.value.replace(/[^0-9]/g, ''));
                        clearError();
                      }}
                      placeholder="• • • • • •"
                      className="w-full bg-slate-50 border border-gray-200 text-gray-900 text-center font-mono font-black text-3xl tracking-[0.4em] placeholder-gray-300 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 rounded-2xl py-4 transition-all"
                    />
                    <KeyRound className="w-6 h-6 text-gray-400 absolute left-4 top-5" />
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading || otpCode.length < 6}
                  className="w-full py-4 bg-gradient-to-r from-[#103F91] to-[#00F2FE] text-white rounded-xl text-sm font-bold uppercase tracking-wider disabled:opacity-50 shadow-glow-blue transition-all"
                >
                  {loading ? t('auth.verifying') : t('auth.verifyAndLogin')}
                </motion.button>
              </form>

              <div className="space-y-4 pt-4 text-center border-t border-gray-100">
                <div>
                  {canResend ? (
                    <button
                      onClick={handleResendOtp}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline"
                    >
                      <RefreshCw className="w-4 h-4" /> {t('auth.resendOtp')}
                    </button>
                  ) : (
                    <p className="text-sm text-gray-400 font-medium">
                      {t('auth.resendAfter')} <strong className="text-gray-700 font-bold">{countdown}s</strong>
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsOtpStep(false);
                    setOtpCode('');
                    clearError();
                  }}
                  className="text-sm text-gray-500 hover:text-gray-900 font-medium block mx-auto transition-colors"
                >
                  {t('auth.backToLogin')}
                </button>
              </div>
            </div>
          ) : (
            /* ================= LOGIN FORM ================= */
            <>
              {/* Mobile Brand Header */}
              <div className="lg:hidden text-center space-y-2 mb-8">
                <div className="w-14 h-14 bg-gradient-to-br from-[#103F91] to-[#00F2FE] rounded-2xl flex items-center justify-center mx-auto shadow-glow-blue">
                  <span className="text-white font-extrabold text-2xl tracking-tighter">V</span>
                </div>
                <h2 className="text-2xl font-extrabold tracking-wider text-gray-900">{t('auth.loginTitle')}</h2>
              </div>
              
              <div className="hidden lg:block mb-8">
                <h2 className="text-3xl font-extrabold text-gray-900">{t('auth.loginTitle')}</h2>
                <p className="text-gray-500 mt-2">{t('auth.loginSubtitle')}</p>
              </div>

              {/* Local Error notification */}
              {error && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-sm flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="font-medium">{error}</span>
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-600 block uppercase tracking-wide">{t('auth.email')}</label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearError();
                      }}
                      placeholder="admin@gmail.com"
                      className="w-full bg-white border border-gray-200 rounded-xl pl-11 pr-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                    />
                    <Mail className="w-5 h-5 text-gray-400 absolute left-3.5 top-3" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-gray-600 block uppercase tracking-wide">{t('auth.password')}</label>
                    <Link
                      to="/forgot-password"
                      className="text-xs text-blue-600 hover:text-blue-700 font-semibold transition-colors"
                    >
                      {t('auth.forgotTitle')}
                    </Link>
                  </div>
                  <MonkeyPasswordInput
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearError();
                    }}
                    placeholder={t('auth.password')}
                    required
                    autoComplete="current-password"
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 mt-2 bg-gradient-to-r from-[#103F91] to-[#00F2FE] text-white rounded-xl text-sm font-bold uppercase tracking-wider shadow-glow-blue transition-all disabled:opacity-50"
                >
                  {loading ? '...' : t('auth.btnSignIn')}
                </motion.button>
              </form>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-3 text-gray-400 font-semibold tracking-wider">
                    {t('common.or', 'HOẶC')}
                  </span>
                </div>
              </div>

              {/* Google / Gmail Login Button */}
              <GoogleLoginButton text={t('auth.googleSignIn')} />

              <div className="text-center pt-6 border-t border-gray-100">
                <p className="text-sm text-gray-500">
                  {t('auth.noAccount')}
                  <Link to="/register" className="text-blue-600 hover:text-blue-700 font-bold ml-2 transition-colors">
                    {t('auth.signUpNow')}
                  </Link>
                </p>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
