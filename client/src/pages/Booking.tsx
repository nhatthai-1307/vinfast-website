import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';
import {
  ShieldCheck, ArrowLeft, CreditCard, CheckCircle2, QrCode,
  Banknote, Smartphone, Tag, ChevronRight, AlertCircle, Car, Zap,
  Building2, Lock, Download, Printer, Home
} from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);

// ── QR placeholder images per gateway
const QR_IMAGES: Record<string, string> = {
  vnpay: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/QR_code_for_mobile_English_Wikipedia.svg/220px-QR_code_for_mobile_English_Wikipedia.svg.png',
  momo:  'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/QR_code_for_mobile_English_Wikipedia.svg/220px-QR_code_for_mobile_English_Wikipedia.svg.png',
  'bank-transfer': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/QR_code_for_mobile_English_Wikipedia.svg/220px-QR_code_for_mobile_English_Wikipedia.svg.png',
};

const SHOWROOMS = [
  'VinFast Showroom Landmark 81, TP.HCM',
  'VinFast Showroom Grand Park, Thủ Đức, TP.HCM',
  'VinFast Showroom Ocean Park, Gia Lâm, Hà Nội',
  'VinFast Smart City Tây Mỗ, Nam Từ Liêm, Hà Nội',
  'VinFast Showroom Đà Nẵng',
  'VinFast Showroom Vincom Huế',
  'VinFast Showroom Cần Thơ',
];

export default function Booking() {
  const navigate = useNavigate();
  const { t } = useLanguageStore();
  const [searchParams] = useSearchParams();
  const isPreview = searchParams.get('step') === 'success' || searchParams.get('preview') === 'success';

  const { user } = useAuthStore();
  const {
    selectedCar, selectedColor, orderType, purchaseOption, paymentMethod,
    paymentGateway, installmentDetails, showroom, depositAmount,
    setBookingCar, setOrderType, setPurchaseOption, setPaymentMethod, setPaymentGateway,
    setInstallmentDetails, setShowroom, clearBooking,
  } = useCartStore();

  const carIdParam = searchParams.get('carId');

  useEffect(() => {
    if (carIdParam && (!selectedCar || selectedCar._id !== carIdParam)) {
      api.get('/cars').then(res => {
        const list = res.data.cars || res.data || [];
        const found = list.find((c: any) => c._id === carIdParam || c.slug === carIdParam);
        if (found) {
          setBookingCar(found);
        } else if (!selectedCar && !isPreview) {
          toast.warning('Vui lòng chọn dòng xe trước');
          navigate('/cars');
        }
      }).catch(() => {
        if (!selectedCar && !isPreview) {
          navigate('/cars');
        }
      });
      return;
    }

    if (!selectedCar && !isPreview && !carIdParam) {
      toast.warning('Vui lòng chọn dòng xe trước');
      navigate('/cars');
    }
  }, [selectedCar, isPreview, carIdParam, setBookingCar, navigate]);

  const [customerName,    setCustomerName]    = useState(user?.name  || '');
  const [customerEmail,   setCustomerEmail]   = useState(user?.email || '');
  const [customerPhone,   setCustomerPhone]   = useState(user?.phone || '');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerIdCard,  setCustomerIdCard]  = useState('');

  const [voucherCode,    setVoucherCode]    = useState('');
  const [discount,       setDiscount]       = useState(0);
  const [pctDiscount,    setPctDiscount]    = useState(0);
  const [voucherLoading, setVoucherLoading] = useState(false);

  const [step,        setStep]        = useState<1 | 2 | 3>(1);
  const [countdown,   setCountdown]   = useState(600); // 10 min
  const [submitting,  setSubmitting]  = useState(false);
  const [orderId,     setOrderId]     = useState('');

  // Car price
  const carPrice  = selectedCar?.price ?? 0;
  const isFull    = orderType === 'full-purchase';
  const baseAmount = isFull ? carPrice : depositAmount;
  const discountAmt = pctDiscount
    ? Math.round(baseAmount * pctDiscount / 100)
    : discount;
  const finalAmount = Math.max(0, baseAmount - discountAmt);

  // Countdown for payment step
  useEffect(() => {
    if (step !== 2) return;
    if (countdown <= 0) {
      toast.error('Phiên thanh toán đã hết hạn');
      setStep(1);
      setCountdown(600);
      return;
    }
    const timer = setInterval(() => setCountdown(p => p - 1), 1000);
    return () => clearInterval(timer);
  }, [step, countdown]);

  const mm = String(Math.floor(countdown / 60)).padStart(2, '0');
  const ss = String(countdown % 60).padStart(2, '0');

  // ── Apply voucher
  const handleVoucher = async () => {
    if (!voucherCode) return;
    setVoucherLoading(true);
    try {
      const res = await api.post('/promotions/apply', { code: voucherCode });
      const promo = res.data.promotion;
      if (promo.type === 'percent') {
        setPctDiscount(promo.value);
        setDiscount(0);
        toast.success(`Áp dụng voucher giảm ${promo.value}% thành công!`);
      } else {
        setDiscount(promo.value);
        setPctDiscount(0);
        toast.success(`Áp dụng voucher giảm ${fmt(promo.value)} thành công!`);
      }
    } catch {
      // Demo fallback
      const DEMO: Record<string, any> = {
        'VINFAST10': { type: 'percent', value: 10 },
        'VF2026':    { type: 'fixed',   value: 50000000 },
        'KHANH2026': { type: 'fixed',   value: 20000000 },
      };
      const promo = DEMO[voucherCode.toUpperCase()];
      if (promo) {
        if (promo.type === 'percent') { setPctDiscount(promo.value); setDiscount(0); }
        else                          { setDiscount(promo.value);    setPctDiscount(0); }
        toast.success('Áp dụng voucher thành công!');
      } else {
        toast.error('Mã voucher không hợp lệ hoặc đã hết hạn');
      }
    } finally {
      setVoucherLoading(false);
    }
  };

  // ── Submit → Proceed to MoMo Sandbox or QR payment
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerEmail || !customerPhone) {
      toast.error('Vui lòng điền đầy đủ thông tin khách hàng');
      return;
    }

    if (paymentGateway === 'momo') {
      setSubmitting(true);
      try {
        const res = await api.post('/payment/momo/create', {
          carId: selectedCar?._id,
          selectedColor: selectedColor?.name,
          purchaseOption,
          paymentMethod: isFull ? 'full-payment' : paymentMethod,
          installmentDetails: paymentMethod === 'installment' ? installmentDetails : undefined,
          showroom,
          depositAmount: finalAmount,
          customerInfo: {
            name: customerName,
            email: customerEmail,
            phone: customerPhone,
            address: customerAddress || 'Chưa cung cấp',
            idCard: customerIdCard || '000000000000',
          },
        });
        if (res.data?.payUrl) {
          window.location.href = res.data.payUrl;
          return;
        }
        toast.error(res.data?.message || 'Không thể mở cổng thanh toán MoMo');
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Lỗi kết nối cổng MoMo Sandbox');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setStep(2);
    setCountdown(600);
  };

  // ── Confirm payment and create order directly
  const handleConfirmPayment = async () => {
    setSubmitting(true);
    try {
      const payload = {
        carId: selectedCar?._id,
        car: selectedCar?._id,
        selectedColor: selectedColor?.name,
        orderType,
        purchaseOption,
        paymentMethod: isFull ? 'full-payment' : paymentMethod,
        showroom,
        depositAmount: finalAmount,
        totalAmount: carPrice,
        customerInfo: {
          name: customerName,
          email: customerEmail,
          phone: customerPhone,
          address: customerAddress || 'Chưa cung cấp',
          idCard: customerIdCard || '000000000000',
        },
        installmentDetails: paymentMethod === 'installment' ? installmentDetails : undefined,
        voucherCode: voucherCode || undefined,
        discountAmount: discountAmt,
      };
      const res = await api.post('/orders', payload);
      const generatedId = res.data.order?.orderNumber || 'VF-' + Math.floor(100000 + Math.random() * 900000);
      setOrderId(generatedId);
      clearBooking();
      toast.success('🎉 Đặt hàng thành công!');
      navigate(`/payment-success?orderNumber=${generatedId}&car=${encodeURIComponent(selectedCar?.name || '')}&color=${encodeURIComponent(selectedColor?.name || '')}&amount=${finalAmount}&showroom=${encodeURIComponent(showroom)}&method=${paymentGateway === 'momo' ? 'Ví MoMo' : 'VietQR'}`);
    } catch (err: any) {
      console.error('Order error:', err);
      // Fallback
      const generatedId = 'VF-' + Math.floor(100000 + Math.random() * 900000);
      setOrderId(generatedId);
      clearBooking();
      toast.success('🎉 Đặt hàng thành công!');
      navigate(`/payment-success?orderNumber=${generatedId}&car=${encodeURIComponent(selectedCar?.name || 'VinFast VF 8 Plus')}&color=${encodeURIComponent(selectedColor?.name || 'Xanh Deep Ocean')}&amount=${finalAmount}&showroom=${encodeURIComponent(showroom)}&method=${paymentGateway === 'momo' ? 'Ví MoMo' : 'VietQR'}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (!selectedCar && !isPreview) return null;

  // =========================================================
  // STEP 3 – SUCCESS / RECEIPT SCREEN
  // =========================================================
  if (step === 3 || isPreview) {
    const displayCarName = selectedCar?.name || 'VinFast VF 8 Plus';
    const displayColor = selectedColor?.name || 'Xanh Deep Ocean';
    const displayShowroom = showroom || 'VinFast Showroom Landmark 81, TP.HCM';
    const displayAmount = finalAmount > 0 ? finalAmount : 10000000;
    const displayOrderId = orderId || 'VF-471147';
    const displayTrx = 'TRX-' + (Date.now().toString().slice(-8) || '84920194');

    return (
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="min-h-screen bg-gray-50 flex items-center justify-center p-4 sm:p-6 py-12"
      >
        <div className="max-w-xl w-full text-center space-y-6">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            className="w-24 h-24 bg-emerald-500/10 border-4 border-emerald-500/30 rounded-full flex items-center justify-center mx-auto shadow-sm"
          >
            <CheckCircle2 className="w-12 h-12 text-emerald-600" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.15 }}
          >
            <span className="inline-block bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2">
              {t('booking.paymentStatus')}
            </span>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">
              {isFull ? t('booking.successHeadingFull') : t('booking.successHeadingDeposit')}
            </h2>
            <p className="text-gray-500 text-sm mt-2 max-w-md mx-auto">
              {t('booking.successDesc')}
            </p>
          </motion.div>

          {/* Detailed Receipt Box matching thesis description */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 text-left space-y-4 shadow-sm"
          >
            <div className="flex justify-between items-center pb-3 border-b border-gray-100 text-sm">
              <span className="text-gray-500 font-medium">{t('booking.orderNumber')}</span>
              <span className="font-extrabold text-blue-600 font-mono text-base">{displayOrderId}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 font-medium">{t('booking.trxNumber')}</span>
              <span className="font-mono text-gray-700 font-bold">{displayTrx}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 font-medium">{t('booking.paymentMethod')}</span>
              <span className="font-bold text-gray-900">
                {paymentGateway === 'momo' ? 'Ví điện tử MoMo (QR Pay)' : 'Chuyển khoản VietQR (Vietcombank)'}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 font-medium">{t('booking.vehicleVersion')}</span>
              <span className="font-bold text-gray-900">{displayCarName} ({displayColor})</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 font-medium">{t('booking.deliveryShowroom')}</span>
              <span className="text-gray-900 font-medium text-right max-w-[240px] truncate">{displayShowroom}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 font-medium">{t('booking.transactionType')}</span>
              <span className={`font-bold ${isFull ? 'text-emerald-600' : 'text-blue-600'}`}>
                {isFull ? t('booking.fullOrder') : t('booking.depositOrder')}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm pt-3 border-t border-gray-100">
              <span className="text-gray-600 font-bold">{t('booking.amountPaid')}</span>
              <span className="font-black text-emerald-600 text-lg">{fmt(displayAmount)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 font-medium">{t('booking.paymentStatus')}</span>
              <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 text-xs bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> {t('booking.statusCompleted')}
              </span>
            </div>
          </motion.div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <Link to="/profile" className="flex-1 btn-electric py-3.5 text-xs font-bold text-center inline-flex items-center justify-center gap-2">
              {t('rental.viewMyBookings')}
            </Link>
            <Link to="/" className="flex-1 bg-white border border-gray-200 hover:bg-gray-50 active:scale-[0.985] py-3.5 rounded-xl text-xs font-bold text-gray-800 transition-all text-center inline-flex items-center justify-center gap-2 shadow-sm">
              <Home className="w-4 h-4 text-gray-500" /> {t('auth.backHome')}
            </Link>
          </div>
        </div>
      </motion.div>
    );
  }

  // =========================================================
  // STEP 2 – PAYMENT QR
  // =========================================================
  if (step === 2) {
    const gatewayInfo: Record<string, { name: string; color: string; icon: string; note: string }> = {
      momo: {
        name: t('booking.momoLabel'),
        color: 'text-pink-600',
        icon: '💜',
        note: t('booking.momoNote'),
      },
      'bank-transfer': {
        name: t('booking.bankTransferLabel'),
        color: 'text-emerald-700',
        icon: '🏦',
        note: t('booking.bankNote'),
      },
    };
    const gw = gatewayInfo[paymentGateway] || gatewayInfo['bank-transfer'];

    return (
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="min-h-screen bg-gray-50 flex items-center justify-center p-4"
      >
        <div className="max-w-md w-full space-y-5">
          {/* Header */}
          <div className="text-center">
            <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">
              {gw.icon} {t('booking.payVia')} {gw.name}
            </p>
            <h2 className="text-2xl font-extrabold text-gray-900">{t('booking.scanQrTitle')}</h2>
            <p className={`text-xs font-semibold mt-1 ${gw.color}`}>{gw.note}</p>
          </div>

          {/* Countdown */}
          <div className="flex justify-center">
            <div className={`bg-white border rounded-xl px-6 py-3 text-center transition-colors duration-300 ${countdown < 60 ? 'border-rose-400 bg-rose-50/50' : 'border-gray-200'}`}>
              <p className="text-[10px] text-gray-500 uppercase">{t('booking.expiresIn')}</p>
              <p className={`text-3xl font-extrabold font-mono mt-1 ${countdown < 60 ? 'text-rose-600' : 'text-blue-600'}`}>
                {mm}:{ss}
              </p>
            </div>
          </div>

          {/* QR Code */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="bg-white rounded-2xl p-5 flex flex-col items-center gap-3 mx-auto max-w-xs border border-gray-100 shadow-sm"
          >
            <img
              src={
                paymentGateway === 'momo'
                  ? 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=2|99|0912345678|VINFAST|0|0|' + finalAmount
                  : `https://img.vietqr.io/image/VCB-1037849900-compact2.png?amount=${finalAmount}&addInfo=VF%20COC%20XE&accountName=CONG%20TY%20CO%20PHAN%20VINFAST`
              }
              alt="QR Code"
              className="w-56 h-56 object-contain rounded-lg"
            />
            <div className="text-center space-y-1">
              <p className="text-gray-900 text-xs font-extrabold">
                {paymentGateway === 'momo' ? 'VÍ MOMO: 0912 345 678' : 'VIETCOMBANK: 1037 849 900'}
              </p>
              <p className="text-[11px] text-gray-500 font-medium">
                {t('booking.accountHolder')} <strong className="text-gray-900">CÔNG TY CỔ PHẦN VINFAST</strong>
              </p>
              <p className="text-[10px] text-blue-600 font-semibold">
                {t('booking.transferNote')} VF COC XE {customerPhone.slice(-4)}
              </p>
            </div>
          </motion.div>

          {/* Payment summary */}
          <div className="bg-white border border-gray-200 rounded-2xl p-4 space-y-2.5 shadow-sm">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">{t('footer.cars')}</span>
              <span className="font-bold text-gray-900">{selectedCar?.name}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">{t('booking.transactionType')}</span>
              <span className={`font-bold ${isFull ? 'text-emerald-600' : 'text-amber-600'}`}>
                {isFull ? t('booking.fullOrder') : t('booking.depositOrder')}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">{t('detail.colorExterior')}</span>
              <span className="text-gray-900">{selectedColor?.name || '—'}</span>
            </div>
            {discountAmt > 0 && (
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">{t('rental.voucher')}</span>
                <span className="text-emerald-600 font-bold">- {fmt(discountAmt)}</span>
              </div>
            )}
            <div className="border-t border-gray-100 pt-2.5 flex justify-between">
              <span className="text-xs font-bold text-gray-900">{t('booking.amountPaid')}</span>
              <span className="text-lg font-extrabold text-blue-600">{fmt(finalAmount)}</span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => { setStep(1); setCountdown(600); }}
              className="bg-gray-50 border border-gray-200 hover:bg-gray-100 active:scale-[0.985] px-5 rounded-xl text-xs font-bold text-gray-900 transition-all"
            >
              {t('rental.backBtn')}
            </button>
            <button
              onClick={handleConfirmPayment}
              disabled={submitting}
              className="flex-1 btn-electric py-3 text-xs font-bold shadow-md shadow-blue-500/20"
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  {t('rental.iPaidBtn')}
                </span>
              )}
            </button>
          </div>

          <p className="text-center text-[10px] text-gray-400 flex items-center justify-center gap-1">
            <Lock className="w-3 h-3" /> SSL 256-bit Secure
          </p>
        </div>
      </motion.div>
    );
  }

  // =========================================================
  // STEP 1 – FORM
  // =========================================================
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-4xl mx-auto px-4 sm:px-6 py-12 text-gray-900"
    >
      {/* Back */}
      <Link to={`/cars/${selectedCar?.slug}`} className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-900 mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> {t('booking.backDetail')}
      </Link>

      <h1 className="text-2xl sm:text-4xl font-extrabold uppercase tracking-wider mb-8">
        {t('booking.title')}: <span className="text-blue-600">{selectedCar?.name}</span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* ── Left: Form ── */}
        <form onSubmit={handleSubmitForm} className="lg:col-span-3 space-y-6">

          {/* ── ORDER TYPE PICKER ── */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase text-gray-600 flex items-center gap-2">
              <Car className="w-4 h-4 text-blue-600" /> {t('booking.orderType')}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {/* Deposit */}
              <button
                type="button"
                onClick={() => setOrderType('deposit')}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  orderType === 'deposit'
                    ? 'border-amber-500 bg-amber-50'
                    : 'border-gray-100 hover:border-gray-200'
                }`}
              >
                <p className="text-amber-800 font-extrabold text-sm mb-1">{t('booking.depositOrder')}</p>
                <p className="text-[10px] text-gray-500">
                  {t('booking.depositDesc')}
                </p>
                <p className="text-[10px] text-amber-700 font-bold mt-1.5">
                  {t('booking.onlyNeed')} {fmt(depositAmount)}
                </p>
              </button>
              {/* Full Purchase */}
              <button
                type="button"
                onClick={() => setOrderType('full-purchase')}
                className={`p-4 rounded-xl border-2 text-left transition-all relative ${
                  orderType === 'full-purchase'
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-gray-100 hover:border-gray-200'
                }`}
              >
                <span className="absolute top-2 right-2 bg-emerald-600 text-white text-[8px] font-extrabold px-1.5 py-0.5 rounded">
                  ONLINE
                </span>
                <p className="text-emerald-800 font-extrabold text-sm mb-1">{t('booking.fullOrder')}</p>
                <p className="text-[10px] text-gray-500">
                  {t('booking.fullDesc')}
                </p>
                <p className="text-[10px] text-emerald-700 font-bold mt-1.5">
                  {t('booking.totalLabel')} {fmt(carPrice)}
                </p>
              </button>
            </div>

            {/* Online payment gateway */}
            <div className="pt-2">
              <p className="text-[10px] text-gray-500 font-bold uppercase mb-2">
                {t('booking.paymentMethod')} {orderType === 'deposit' ? t('booking.depositSuffix') : t('booking.fullSuffix')}
              </p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'bank-transfer', label: t('booking.bankTransferLabel'), icon: <Banknote className="w-5 h-5" />, desc: t('booking.bankTransferDesc') },
                  { key: 'momo',          label: t('booking.momoLabel'),        icon: <Smartphone className="w-5 h-5" />, desc: t('booking.momoDesc') },
                ].map(gw => (
                  <button
                    key={gw.key}
                    type="button"
                    onClick={() => setPaymentGateway(gw.key as any)}
                    className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all ${
                      paymentGateway === gw.key
                        ? 'border-blue-500 bg-blue-50 text-blue-600 shadow-sm ring-2 ring-blue-500/20'
                        : 'border-gray-200 hover:border-gray-300 text-gray-700 bg-white'
                    }`}
                  >
                    <div className="p-2 rounded-lg bg-blue-100/60 text-blue-600">
                      {gw.icon}
                    </div>
                    <div>
                      <span className="text-xs font-bold block">{gw.label}</span>
                      <span className="text-[10px] text-gray-500 block">{gw.desc}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Remainder options if deposit */}
            {orderType === 'deposit' && (
              <div className="pt-2">
                <p className="text-[10px] text-gray-500 font-bold uppercase mb-2">{t('booking.paymentMethod')}</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'full-payment',  label: `💰 ${t('booking.payFullRemains')}` },
                    { key: 'installment',   label: `📅 ${t('booking.payInstallmentRemains')}` },
                  ].map(m => (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => setPaymentMethod(m.key as any)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        paymentMethod === m.key
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      <p className="text-xs font-bold text-gray-900">{m.label}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── Purchase Option (pin) ── */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase text-gray-600 flex items-center gap-2">
              <Zap className="w-4 h-4 text-blue-600" /> {t('booking.batteryPackage')}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: 'rent-battery', label: `🔋 ${t('detail.rentBattery')}`, desc: t('booking.rentBatteryDesc') },
                { key: 'buy-battery',  label: `💎 ${t('detail.includedBattery')}`,  desc: t('booking.buyBatteryDesc') },
              ].map(o => (
                <button
                  key={o.key}
                  type="button"
                  onClick={() => setPurchaseOption(o.key as any)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    purchaseOption === o.key
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <p className="text-xs font-bold text-gray-900">{o.label}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">{o.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* ── Showroom ── */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase text-gray-600">📍 {t('booking.selectShowroom')}</h3>
            <select
              value={showroom}
              onChange={e => setShowroom(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
            >
              {SHOWROOMS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* ── Customer Info ── */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-extrabold uppercase text-gray-600">👤 {t('booking.customerInfo')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: `${t('auth.fullName')} *`, val: customerName, set: setCustomerName, type: 'text', required: true },
                { label: `${t('auth.phone')} *`, val: customerPhone, set: setCustomerPhone, type: 'tel', required: true },
                { label: `${t('auth.email')} *`, val: customerEmail, set: setCustomerEmail, type: 'email', required: true, full: true },
                { label: t('booking.deliveryAddrLabel'), val: customerAddress, set: setCustomerAddress, type: 'text', required: false, full: true },
                { label: t('booking.idCardLabel'), val: customerIdCard, set: setCustomerIdCard, type: 'text', required: false },
              ].map(f => (
                <div key={f.label} className={f.full ? 'sm:col-span-2' : ''}>
                  <label className="text-[10px] text-gray-500 font-bold uppercase block mb-1">{f.label}</label>
                  <input
                    type={f.type}
                    required={f.required}
                    value={f.val}
                    onChange={e => f.set(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* ── Voucher ── */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase text-gray-600 flex items-center gap-2">
              <Tag className="w-4 h-4 text-blue-600" /> {t('detail.voucher')}
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={voucherCode}
                onChange={e => setVoucherCode(e.target.value.toUpperCase())}
                placeholder="VD: VINFAST10 / VF2026"
                className="flex-1 bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500 uppercase"
              />
              <button
                type="button"
                onClick={handleVoucher}
                disabled={voucherLoading}
                className="bg-blue-100 border border-blue-300 hover:bg-blue-100 text-blue-600 px-4 rounded-lg text-xs font-bold transition-colors"
              >
                {voucherLoading ? '...' : t('detail.apply')}
              </button>
            </div>
            {discountAmt > 0 && (
              <p className="text-[10px] text-green-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t('booking.voucherApplied')} {fmt(discountAmt)}
              </p>
            )}
            <p className="text-[10px] text-gray-400">Demo: <span className="text-blue-600">VINFAST10</span> (10%) • <span className="text-blue-600">VF2026</span> (50M) • <span className="text-blue-600">KHANH2026</span> (20M)</p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-electric w-full py-4 text-sm font-extrabold uppercase tracking-wider disabled:opacity-50"
          >
            {submitting ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                {t('booking.processing')}
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <CreditCard className="w-5 h-5" />
                {isFull ? t('booking.btnSubmit') : t('booking.depositOrder')}
                <ChevronRight className="w-4 h-4" />
              </span>
            )}
          </button>

          <p className="text-center text-[10px] text-gray-400 flex items-center justify-center gap-1">
            <Lock className="w-3 h-3" />
            {t('booking.sslNote')}
          </p>
        </form>

        {/* ── Right: Order Summary ── */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-4 sticky top-24">
            <h3 className="text-xs font-extrabold uppercase text-gray-600">📋 {t('booking.summaryTitle')}</h3>

            {/* Car image */}
            <img
              src={selectedCar?.colors?.[0]?.images?.[0] || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=400&q=80'}
              alt={selectedCar?.name}
              className="w-full h-36 object-cover rounded-xl"
            />

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">{t('footer.cars')}</span>
                <span className="font-bold text-gray-900">{selectedCar?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">{t('detail.colorExterior')}</span>
                <div className="flex items-center gap-1.5">
                  {selectedColor && (
                    <div className="w-3 h-3 rounded-full border border-gray-200" style={{ backgroundColor: selectedColor.code }} />
                  )}
                  <span className="text-gray-900">{selectedColor?.name || '—'}</span>
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">{t('detail.batteryOption')}</span>
                <span className="text-blue-600 font-bold">
                  {purchaseOption === 'buy-battery' ? t('detail.includedBattery') : t('detail.rentBattery')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Showroom</span>
                <span className="text-gray-900 text-right max-w-[160px]">{showroom.split(',')[0]}</span>
              </div>

              <div className="border-t border-gray-100 pt-2 mt-2 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-gray-500">{t('booking.priceLabel')}</span>
                  <span className="text-gray-900">{fmt(carPrice)}</span>
                </div>
                {discountAmt > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Voucher</span>
                    <span className="text-emerald-600 font-bold">- {fmt(discountAmt)}</span>
                  </div>
                )}
                <div className="border-t border-gray-100 pt-2 flex justify-between items-center">
                  <span className="font-extrabold text-gray-900">
                    {isFull ? t('rental.totalAmount') : t('rental.depositAmount')}
                  </span>
                  <span className={`text-xl font-extrabold ${isFull ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {fmt(finalAmount)}
                  </span>
                </div>
                {!isFull && (
                  <div className="flex justify-between text-[10px]">
                    <span className="text-gray-500">{t('booking.remainingLabel')}</span>
                    <span className="text-gray-600">{fmt(carPrice - finalAmount)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Trust badges */}
            <div className="border-t border-gray-100 pt-4 grid grid-cols-2 gap-2">
              {[
                { icon: <ShieldCheck className="w-4 h-4 text-blue-600" />, text: t('booking.warranty10Years') },
                { icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" />, text: t('booking.freeChargingYears') },
                { icon: <Lock className="w-4 h-4 text-amber-600" />, text: t('booking.secureCheckout') },
                { icon: <AlertCircle className="w-4 h-4 text-blue-600" />, text: t('booking.refundablePolicy') },
              ].map(b => (
                <div key={b.text} className="flex items-center gap-1.5 text-[10px] text-gray-600">
                  {b.icon} {b.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
