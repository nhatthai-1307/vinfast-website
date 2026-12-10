import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';
import { User, Mail, Phone, ArrowLeft, CheckCircle2, AlertCircle, ShieldCheck, RefreshCw, KeyRound, Star, TrendingUp, Users } from 'lucide-react';
import { toast } from 'react-toastify';
import MonkeyPasswordInput from '../components/MonkeyPasswordInput';
import GoogleLoginButton from '../components/GoogleLoginButton';
import { motion } from 'framer-motion';

export default function Register() {
  const { t } = useLanguageStore();
  // Step 1 Form States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Step 2 OTP States
  const [isOtpStep, setIsOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const { register, verifyOtp, resendOtp, loading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  // Countdown timer for resend OTP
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

  // Validate phone format (10 digits starting with 0)
  const isPhoneValid = phone === '' || /^(0[3|5|7|8|9])+([0-9]{8})$/.test(phone);
  // Validate email format
  const isEmailValid = email === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  // Check password match
  const isPasswordMatch = confirmPassword === '' || password === confirmPassword;

  // Handle Step 1: Submit Registration
  const handleSubmitRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || !password || !confirmPassword) {
      toast.error('Vui lòng nhập đầy đủ tất cả các trường thông tin');
      return;
    }

    if (!isEmailValid) {
      toast.error('Địa chỉ email không đúng định dạng');
      return;
    }

    if (!isPhoneValid) {
      toast.error('Số điện thoại không hợp lệ (phải gồm 10 chữ số bắt đầu bằng 0)');
      return;
    }

    if (password.length < 6) {
      toast.error('Mật khẩu phải chứa ít nhất 6 ký tự');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Xác nhận mật khẩu không trùng khớp');
      return;
    }

    const res = await register({ name: name.trim(), email: email.trim(), phone: phone.trim(), password });
    if (res.success) {
      if (res.requireOtp) {
        setPendingEmail(res.email || email.trim());
        setIsOtpStep(true);
        setCountdown(60);
        setCanResend(false);
        toast.info(`Mã xác thực OTP đã được gửi đến email ${res.email}. Vui lòng kiểm tra hộp thư.`, { autoClose: 5000 });
      } else {
        toast.success('Đăng ký tài khoản thành công!');
        navigate('/profile');
      }
    } else {
      toast.error(res.message || 'Đăng ký thất bại. Email có thể đã tồn tại.');
    }
  };

  // Handle Step 2: Submit OTP Verification
  const handleSubmitOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode || otpCode.length < 6) {
      toast.error('Vui lòng nhập đầy đủ 6 chữ số mã OTP');
      return;
    }

    const success = await verifyOtp({ email: pendingEmail, otpCode: otpCode.trim() });
    if (success) {
      toast.success('Xác thực Email thành công! Tài khoản của bạn đã được kích hoạt.');
      navigate('/profile');
    } else {
      toast.error('Mã OTP không chính xác hoặc đã hết hạn.');
    }
  };

  // Handle Resend OTP
  const handleResendOtp = async () => {
    if (!canResend) return;
    const res = await resendOtp(pendingEmail);
    if (res.success) {
      setCountdown(60);
      setCanResend(false);
      toast.info(`Mã OTP mới đã được gửi đến email ${pendingEmail}.`, { autoClose: 5000 });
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
            <h1 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">{t('auth.registerTitle')}</h1>
            <p className="text-slate-600 text-base mb-10 leading-relaxed">{t('auth.registerSubtitle')}</p>

            <div className="space-y-4">
              <motion.div custom={1} variants={staggerVariants} initial="hidden" animate="visible" className="flex items-center gap-4 p-3.5 rounded-2xl bg-white/80 backdrop-blur-md border border-white shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center flex-shrink-0">
                  <Star className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{t('auth.memberPerks')}</h3>
                  <p className="text-xs text-slate-500">{t('auth.memberPerksDesc')}</p>
                </div>
              </motion.div>
              <motion.div custom={2} variants={staggerVariants} initial="hidden" animate="visible" className="flex items-center gap-4 p-3.5 rounded-2xl bg-white/80 backdrop-blur-md border border-white shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-5 h-5 text-sky-600" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{t('auth.easyManage')}</h3>
                  <p className="text-xs text-slate-500">{t('auth.easyManageDesc')}</p>
                </div>
              </motion.div>
              <motion.div custom={3} variants={staggerVariants} initial="hidden" animate="visible" className="flex items-center gap-4 p-3.5 rounded-2xl bg-white/80 backdrop-blur-md border border-white shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center flex-shrink-0">
                  <Users className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{t('auth.support247')}</h3>
                  <p className="text-xs text-slate-500">{t('auth.support247Desc')}</p>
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
          {/* ================= STEP 2: OTP VERIFICATION FORM ================= */}
          {isOtpStep ? (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto border border-blue-100 shadow-sm mb-6">
                  <ShieldCheck className="w-8 h-8 text-blue-600" />
                </div>
                <h2 className="text-3xl font-extrabold tracking-wider text-gray-900">{t('auth.otpTitle')}</h2>
                <p className="text-sm text-gray-500 leading-relaxed max-w-xs mx-auto">
                  {t('auth.otpSentToRegister')}<br />
                  <strong className="text-blue-600 font-bold">{pendingEmail}</strong>
                </p>
              </div>

              {error && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-center text-sm flex items-center justify-center gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}

              <form onSubmit={handleSubmitOtp} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs text-gray-600 font-bold block uppercase text-center tracking-wide">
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
                  {loading ? t('auth.verifying') : t('auth.verifyAndActivate')}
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
                  {t('auth.backToEdit')}
                </button>
              </div>
            </div>
          ) : (

            /* ================= STEP 1: REGISTRATION FORM ================= */
            <>
              {/* Mobile Header */}
              <div className="lg:hidden text-center space-y-2 mb-8">
                <div className="w-14 h-14 bg-gradient-to-br from-[#103F91] to-[#00F2FE] rounded-2xl flex items-center justify-center mx-auto shadow-glow-blue">
                  <span className="text-white font-extrabold text-2xl tracking-tighter">V</span>
                </div>
                <h2 className="text-2xl font-extrabold tracking-wider text-gray-900">{t('auth.registerTitle')}</h2>
              </div>
              
              <div className="hidden lg:block mb-8">
                <h2 className="text-3xl font-extrabold text-gray-900">{t('auth.registerTitle')}</h2>
                <p className="text-gray-500 mt-2">{t('auth.registerSubtitle')}</p>
              </div>

              {/* Local Error notification */}
              {error && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-sm flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="font-medium">{error}</span>
                </motion.div>
              )}

              {/* Quick Google / Gmail Register */}
              <div className="mb-6">
                <GoogleLoginButton isRegister text={t('auth.googleSignIn')} />
                <div className="relative my-5">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-3 text-gray-400 font-semibold tracking-wider">
                      {t('common.or', 'HOẶC')}
                    </span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmitRegister} className="space-y-5">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-600 block uppercase tracking-wide">{t('auth.fullName')}</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        clearError();
                      }}
                      placeholder={t('auth.fullName')}
                      className="w-full bg-white border border-gray-200 rounded-xl pl-11 pr-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                    />
                    <User className="w-5 h-5 text-gray-400 absolute left-3.5 top-3" />
                  </div>
                </div>

                {/* Phone Number */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-600 block uppercase tracking-wide">{t('auth.phone')}</label>
                  <div className="relative">
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        clearError();
                      }}
                      placeholder={t('auth.phone')}
                      className={`w-full bg-white border rounded-xl pl-11 pr-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 transition-all ${
                        !isPhoneValid ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                      }`}
                    />
                    <Phone className="w-5 h-5 text-gray-400 absolute left-3.5 top-3" />
                  </div>
                  {!isPhoneValid && (
                    <p className="text-xs text-red-500 mt-1 font-medium">{t('auth.phone')} invalid</p>
                  )}
                </div>

                {/* Email */}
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
                      placeholder={t('auth.email')}
                      className={`w-full bg-white border rounded-xl pl-11 pr-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-4 transition-all ${
                        !isEmailValid ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'
                      }`}
                    />
                    <Mail className="w-5 h-5 text-gray-400 absolute left-3.5 top-3" />
                  </div>
                  {!isEmailValid && (
                    <p className="text-xs text-red-500 mt-1 font-medium">{t('auth.email')} invalid</p>
                  )}
                </div>

                {/* Passwords grid */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Password */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-600 block uppercase tracking-wide">{t('auth.password')}</label>
                    <MonkeyPasswordInput
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearError();
                      }}
                      placeholder="6+ chars"
                      required
                      autoComplete="new-password"
                    />
                  </div>

                  {/* Confirm Password */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-600 block uppercase tracking-wide">{t('auth.confirmPassword')}</label>
                    <MonkeyPasswordInput
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        clearError();
                      }}
                      placeholder="Re-enter"
                      required
                      autoComplete="new-password"
                    />
                  </div>
                </div>

                {/* Password match status indicators */}
                {confirmPassword && (
                  <div className="flex items-center gap-1.5 text-xs">
                    {isPasswordMatch ? (
                      <span className="text-emerald-600 flex items-center gap-1 font-semibold">
                        <CheckCircle2 className="w-4 h-4" /> Match
                      </span>
                    ) : (
                      <span className="text-red-500 flex items-center gap-1 font-semibold">
                        <AlertCircle className="w-4 h-4" /> Not match
                      </span>
                    )}
                  </div>
                )}

                {/* Submit Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 mt-2 bg-gradient-to-r from-[#103F91] to-[#00F2FE] text-white rounded-xl text-sm font-bold uppercase tracking-wider shadow-glow-blue transition-all disabled:opacity-50"
                >
                  {loading ? '...' : t('auth.btnSignUp')}
                </motion.button>
              </form>

              <div className="text-center pt-6 border-t border-gray-100">
                <p className="text-sm text-gray-500">
                  {t('auth.haveAccount')} 
                  <Link to="/login" className="text-blue-600 hover:text-blue-700 font-bold ml-2 transition-colors">
                    {t('auth.signInNow')}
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
