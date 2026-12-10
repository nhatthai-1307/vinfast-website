import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';
import { Mail, ArrowLeft, KeyRound, Lock, CheckCircle2, RefreshCw, AlertCircle, ShieldCheck, HelpCircle, Shield, Clock } from 'lucide-react';
import { toast } from 'react-toastify';
import MonkeyPasswordInput from '../components/MonkeyPasswordInput';
import { motion } from 'framer-motion';

type Step = 'email' | 'otp' | 'newPassword' | 'success';

export default function ForgotPassword() {
  const { t } = useLanguageStore();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [canResend, setCanResend] = useState(false);

  const { forgotPassword, resetPassword, loading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  // Countdown timer for resend
  useEffect(() => {
    let timer: any;
    if (step === 'otp' && countdown > 0) {
      timer = setInterval(() => setCountdown((prev) => prev - 1), 1000);
    } else if (countdown === 0 && step === 'otp') {
      setCanResend(true);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Vui lòng nhập địa chỉ email');
      return;
    }
    const res: any = await forgotPassword(email.trim());
    if (res.success) {
      setStep('otp');
      setCountdown(90);
      setCanResend(false);
      toast.success('Mã đặt lại mật khẩu đã được gửi đến email của bạn. Vui lòng kiểm tra cả mục Spam/Thư rác.');
      if (res.devOtp) {
        toast.info(`Mã xác thực (Dev): ${res.devOtp}`, { autoClose: 10000 });
      }
    } else {
      toast.error(res.message || 'Không thể gửi yêu cầu. Vui lòng thử lại.');
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    const res: any = await forgotPassword(email.trim());
    if (res.success) {
      setCountdown(90);
      setCanResend(false);
      toast.success('Đã gửi lại mã đặt lại mật khẩu mới.');
      if (res.devOtp) {
        toast.info(`Mã xác thực (Dev): ${res.devOtp}`, { autoClose: 10000 });
      }
    } else {
      toast.error(res.message || 'Không thể gửi lại mã. Vui lòng thử lại.');
    }
  };

  const handleVerifyToken = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetToken || resetToken.trim().length < 6) {
      toast.error('Vui lòng nhập đủ 6 chữ số mã xác thực');
      return;
    }
    setStep('newPassword');
    clearError();
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Mật khẩu xác nhận không trùng khớp');
      return;
    }
    const res = await resetPassword({ email: email.trim(), resetToken: resetToken.trim(), newPassword });
    if (res.success) {
      setStep('success');
      toast.success('Đặt lại mật khẩu thành công!');
    } else {
      toast.error(res.message || 'Đặt lại mật khẩu thất bại. Mã có thể đã hết hạn.');
      // If token invalid, go back to OTP step
      if (res.message?.includes('hết hạn') || res.message?.includes('không hợp lệ')) {
        setStep('otp');
        setResetToken('');
      }
    }
  };

  const isPasswordMatch = confirmPassword === '' || newPassword === confirmPassword;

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

  // Helper to determine active step indicator
  const getStepNumber = () => {
    switch(step) {
      case 'email': return 1;
      case 'otp': return 2;
      case 'newPassword': return 3;
      case 'success': return 4;
      default: return 1;
    }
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
            <ArrowLeft className="w-4 h-4" /> Quay lại trang chủ
          </Link>
        </div>

        <div className="relative z-10 max-w-md">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="w-16 h-16 bg-gradient-to-br from-[#0F3B8C] via-blue-600 to-sky-400 rounded-2xl flex items-center justify-center mb-8 shadow-lg shadow-blue-500/25">
              <HelpCircle className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">{t('auth.forgotSideTitle')}</h1>
            <p className="text-slate-600 text-base mb-10 leading-relaxed">{t('auth.forgotDesc')}</p>

            <div className="space-y-4">
              <motion.div custom={1} variants={staggerVariants} initial="hidden" animate="visible" className="flex items-center gap-4 p-3.5 rounded-2xl bg-white/80 backdrop-blur-md border border-white shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{t('auth.emailVerifyTitle')}</h3>
                  <p className="text-xs text-slate-500">{t('auth.emailVerifyDesc')}</p>
                </div>
              </motion.div>
              <motion.div custom={2} variants={staggerVariants} initial="hidden" animate="visible" className="flex items-center gap-4 p-3.5 rounded-2xl bg-white/80 backdrop-blur-md border border-white shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center flex-shrink-0">
                  <Shield className="w-5 h-5 text-sky-600" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{t('auth.highSecTitle')}</h3>
                  <p className="text-xs text-slate-500">{t('auth.highSecDesc')}</p>
                </div>
              </motion.div>
              <motion.div custom={3} variants={staggerVariants} initial="hidden" animate="visible" className="flex items-center gap-4 p-3.5 rounded-2xl bg-white/80 backdrop-blur-md border border-white shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{t('auth.fastTitle')}</h3>
                  <p className="text-xs text-slate-500">{t('auth.fastDesc')}</p>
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
      <div className="w-full lg:w-[55%] flex flex-col items-center justify-center p-4 lg:p-12 relative bg-white">
        {/* Mobile only back link */}
        <Link to="/login" className="lg:hidden absolute top-6 left-6 text-xs text-gray-500 hover:text-gray-900 flex items-center gap-1.5 transition-colors">
          <ArrowLeft className="w-4 h-4" /> {t('auth.back')}
        </Link>

        {/* Top Step Indicators */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2 flex items-center gap-3">
          {[1, 2, 3].map((s) => (
            <div 
              key={s} 
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                getStepNumber() === s ? 'bg-blue-600 w-8' : 
                getStepNumber() > s ? 'bg-blue-300' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>

        <motion.div 
          key={step}
          initial={{ opacity: 0, x: 20 }} 
          animate={{ opacity: 1, x: 0 }} 
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          {/* ========= STEP: SUCCESS ========= */}
          {step === 'success' && (
            <div className="space-y-8 text-center">
              <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto border border-green-100 shadow-sm">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>
              <div>
                <h2 className="text-3xl font-extrabold tracking-wider text-gray-900">{t('auth.resetSuccessTitle')}</h2>
                <p className="text-sm text-gray-500 mt-4 leading-relaxed">
                  {t('auth.resetSuccessDesc')}
                </p>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/login')}
                className="w-full py-4 mt-4 bg-gradient-to-r from-[#103F91] to-[#00F2FE] text-white rounded-xl text-sm font-bold uppercase tracking-wider shadow-glow-blue transition-all"
              >
                {t('auth.loginNow')}
              </motion.button>
            </div>
          )}

          {/* ========= STEP: EMAIL ========= */}
          {step === 'email' && (
            <div className="space-y-8">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto border border-amber-100 shadow-sm">
                  <KeyRound className="w-8 h-8 text-amber-600" />
                </div>
                <div>
                  <h2 className="text-3xl font-extrabold tracking-wider text-gray-900">{t('auth.forgotTitle')}</h2>
                  <p className="text-sm text-gray-500 leading-relaxed mt-2">
                    {t('auth.forgotSubtitle')}
                  </p>
                </div>
              </div>

              {error && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-sm flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="font-medium">{error}</span>
                </motion.div>
              )}

              <form onSubmit={handleSendEmail} className="space-y-6">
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
                      className="w-full bg-white border border-gray-200 rounded-xl pl-11 pr-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                    />
                    <Mail className="w-5 h-5 text-gray-400 absolute left-3.5 top-3" />
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 mt-2 bg-gradient-to-r from-[#103F91] to-[#00F2FE] text-white rounded-xl text-sm font-bold uppercase tracking-wider shadow-glow-blue transition-all disabled:opacity-50"
                >
                  {loading ? '...' : t('auth.btnReset')}
                </motion.button>
              </form>

              <div className="text-center pt-6 border-t border-gray-100">
                <p className="text-sm text-gray-500">
                  {t('auth.haveAccount')}{' '}
                  <Link to="/login" className="text-blue-600 hover:text-blue-700 font-bold ml-1 transition-colors">
                    {t('auth.signInNow')}
                  </Link>
                </p>
              </div>
            </div>
          )}

          {/* ========= STEP: OTP VERIFICATION ========= */}
          {step === 'otp' && (
            <div className="space-y-8">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto border border-blue-100 shadow-sm">
                  <ShieldCheck className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-3xl font-extrabold tracking-wider text-gray-900">{t('auth.enterCodeTitle')}</h2>
                  <p className="text-sm text-gray-500 leading-relaxed mt-2">
                    {t('auth.codeSentTo')}<br />
                    <strong className="text-blue-600 font-bold">{email}</strong>
                  </p>
                </div>
              </div>

              {error && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-sm flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="font-medium">{error}</span>
                </motion.div>
              )}

              <form onSubmit={handleVerifyToken} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs text-gray-600 font-bold block uppercase text-center tracking-wide">
                    {t('auth.resetCodeLabel')}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={resetToken}
                      onChange={(e) => {
                        setResetToken(e.target.value.replace(/[^0-9]/g, ''));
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
                  disabled={resetToken.length < 6}
                  className="w-full py-4 mt-2 bg-gradient-to-r from-[#103F91] to-[#00F2FE] text-white rounded-xl text-sm font-bold uppercase tracking-wider shadow-glow-blue transition-all disabled:opacity-50"
                >
                  {t('auth.continueReset')}
                </motion.button>
              </form>

              <div className="space-y-4 pt-6 text-center border-t border-gray-100">
                <div>
                  {canResend ? (
                    <button
                      onClick={handleResend}
                      disabled={loading}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline disabled:opacity-50"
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
                  onClick={() => { setStep('email'); setResetToken(''); clearError(); }}
                  className="text-sm text-gray-500 hover:text-gray-900 font-medium block mx-auto transition-colors"
                >
                  {t('auth.backToEmail')}
                </button>
              </div>
            </div>
          )}

          {/* ========= STEP: NEW PASSWORD ========= */}
          {step === 'newPassword' && (
            <div className="space-y-8">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-gradient-to-br from-[#103F91] to-[#00F2FE] rounded-2xl flex items-center justify-center mx-auto shadow-glow-blue">
                  <Lock className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-3xl font-extrabold tracking-wider text-gray-900">{t('auth.newPwTitle')}</h2>
                  <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                    {t('auth.newPwDesc')} <strong className="text-blue-600">{email}</strong>
                  </p>
                </div>
              </div>

              {error && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-sm flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="font-medium">{error}</span>
                </motion.div>
              )}

              <form onSubmit={handleResetPassword} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-600 block uppercase tracking-wide">{t('profile.newPw')}</label>
                  <MonkeyPasswordInput
                    value={newPassword}
                    onChange={(e) => { setNewPassword(e.target.value); clearError(); }}
                    placeholder={t('auth.min6Chars')}
                    required
                    autoComplete="new-password"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-600 block uppercase tracking-wide">{t('profile.confirmPw')}</label>
                  <MonkeyPasswordInput
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); clearError(); }}
                    placeholder={t('auth.reenterPw')}
                    required
                    autoComplete="new-password"
                  />
                  {confirmPassword && (
                    <div className="flex items-center gap-1.5 text-xs mt-2">
                      {isPasswordMatch ? (
                        <span className="text-emerald-600 flex items-center gap-1 font-semibold">
                          <CheckCircle2 className="w-4 h-4" /> {t('profile.pwMatch')}
                        </span>
                      ) : (
                        <span className="text-red-500 flex items-center gap-1 font-semibold">
                          <AlertCircle className="w-4 h-4" /> {t('profile.pwMismatch')}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading || !isPasswordMatch || newPassword.length < 6}
                  className="w-full py-4 mt-4 bg-gradient-to-r from-[#103F91] to-[#00F2FE] text-white rounded-xl text-sm font-bold uppercase tracking-wider shadow-glow-blue transition-all disabled:opacity-50"
                >
                  {loading ? t('auth.processing') : t('auth.confirmReset')}
                </motion.button>
              </form>

              <div className="pt-6 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => { setStep('otp'); clearError(); }}
                  className="text-sm text-gray-500 hover:text-gray-900 font-medium block mx-auto text-center transition-colors"
                >
                  {t('auth.backToCode')}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
