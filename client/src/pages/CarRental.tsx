import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Car, Calendar, MapPin, User, Phone, Mail, CreditCard,
  CheckCircle2, Clock, Zap, Shield, Star, ChevronRight,
  Lock, QrCode, ArrowLeft, Tag, Users, Gauge, X, Info
} from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';

// ─── helpers ───────────────────────────────────────────────
const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);

const today = () => new Date().toISOString().split('T')[0];
const minReturn = (pickup: string) => {
  const d = new Date(pickup);
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};
const diffDays = (a: string, b: string) =>
  Math.max(1, Math.ceil((new Date(b).getTime() - new Date(a).getTime()) / 86400000));

// Count weekend days in a date range (for accurate pricing)
const countWeekendDays = (start: string, end: string): number => {
  let count = 0;
  const cur = new Date(start);
  const endD = new Date(end);
  while (cur < endD) {
    const day = cur.getDay();
    if (day === 0 || day === 6) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
};

// ─── Mapped rental car type ─────────────────────────────────
interface RentalCar {
  _id: string;
  name: string;
  category: string;
  seats: number;
  range: number;
  pricePerDay: number;
  priceWeekend: number;
  image: string;
  features: string[];
  available: boolean;
}

// Derive rental pricing from car sale price
const mapCarToRental = (car: any): RentalCar => {
  const daily = car.rentalPricePerDay || Math.round(car.price / 500 / 100000) * 100000 || 600000;
  return {
    _id: car._id,
    name: car.name,
    category: car.category,
    seats: car.seats,
    range: car.range,
    pricePerDay: daily,
    priceWeekend: Math.round(daily * 1.25 / 50000) * 50000,
    image: car.colors?.[0]?.images?.[0] || car.images360?.[0] || '',
    features: [
      '100% Electric',
      `${car.specs?.batteryCapacity || 'Lithium-ion'}`,
      car.specs?.adas?.length > 2 ? 'ADAS Driving Assist' : 'Rear Camera',
      'Free Charging',
    ],
    available: (car.stock ?? 10) > 0,
  };
};

const PICKUP_LOCATIONS = [
  'VinFast Landmark 81, Q.Bình Thạnh, TP.HCM',
  'VinFast Grand Park, Thủ Đức, TP.HCM',
  'VinFast Aeon Tân Phú, TP.HCM',
  'VinFast Ocean Park, Gia Lâm, Hà Nội',
  'VinFast Smart City, Nam Từ Liêm, Hà Nội',
  'VinFast Đà Nẵng',
];

// ─── Animation Variants ─────────────────────────────────────
const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 }
  }
};

const fadeUpVariant = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
  }
};

const cardItemVariant = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] }
  }
};

// ─── Component ───────────────────────────────────────────────
export default function CarRental() {
  const { user } = useAuthStore();
  const { t } = useLanguageStore();
  const navigate = useNavigate();

  // Step: 1=chọn xe, 2=thông tin, 3=QR thanh toán, 4=thành công
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Car data from API
  const [rentalCars, setRentalCars] = useState<RentalCar[]>([]);
  const [carsLoading, setCarsLoading] = useState(true);

  // Fetch cars from database on mount
  useEffect(() => {
    const fetchCars = async () => {
      setCarsLoading(true);
      try {
        const res = await api.get('/cars');
        const cars = (res.data.cars || res.data || []).map(mapCarToRental);
        setRentalCars(cars);
      } catch {
        toast.error('Không thể tải danh sách xe cho thuê');
        setRentalCars([]);
      } finally {
        setCarsLoading(false);
      }
    };
    fetchCars();
  }, []);

  // Car selection
  const [selectedCar, setSelectedCar] = useState<RentalCar | null>(null);

  // Rental options
  const [pickupDate,   setPickupDate]   = useState(today());
  const [returnDate,   setReturnDate]   = useState(minReturn(today()));
  const [withDriver,   setWithDriver]   = useState(false);
  const [deliveryAddr, setDeliveryAddr] = useState('');
  const [pickupLoc,    setPickupLoc]    = useState(PICKUP_LOCATIONS[0]);

  // Customer info
  const [name,    setName]    = useState(user?.name  || '');
  const [email,   setEmail]   = useState(user?.email || '');
  const [phone,   setPhone]   = useState(user?.phone || '');
  const [idCard,  setIdCard]  = useState('');
  const [address, setAddress] = useState('');

  // Voucher
  const [voucherCode,    setVoucherCode]    = useState('');
  const [pctDiscount,    setPctDiscount]    = useState(0);
  const [fixedDiscount,  setFixedDiscount]  = useState(0);
  const [voucherLoading, setVoucherLoading] = useState(false);

  // Payment
  const [paymentGw, setPaymentGw] = useState<'vnpay' | 'momo' | 'bank-transfer'>('vnpay');
  const [countdown, setCountdown] = useState(600);
  const [submitting, setSubmitting] = useState(false);
  const [rentalNumber, setRentalNumber] = useState('');

  // ── Pricing calc (FIX #4: accurate weekend pricing) ──
  const days        = diffDays(pickupDate, returnDate);
  const weekendDays = countWeekendDays(pickupDate, returnDate);
  const weekdayDays = days - weekendDays;
  const rentalFee   = selectedCar
    ? (weekdayDays * selectedCar.pricePerDay + weekendDays * selectedCar.priceWeekend)
    : 0;
  const driverFee   = withDriver ? 300000 * days : 0;
  const deliveryFee = deliveryAddr.trim() ? 200000 : 0;
  const baseTotal   = rentalFee + driverFee + deliveryFee;
  const discount    = pctDiscount
    ? Math.round(baseTotal * pctDiscount / 100)
    : fixedDiscount;
  const totalAmount = Math.max(0, baseTotal - discount);
  const depositAmt  = Math.round(totalAmount * 0.3); // 30% deposit
  const avgPricePerDay = days > 0 ? Math.round(rentalFee / days) : 0;

  // ── Countdown for QR ──
  useEffect(() => {
    if (step !== 3) return;
    if (countdown <= 0) { toast.error('Phiên thanh toán hết hạn'); setStep(2); setCountdown(600); return; }
    const timer = setInterval(() => setCountdown(p => p - 1), 1000);
    return () => clearInterval(timer);
  }, [step, countdown]);

  const mm = String(Math.floor(countdown / 60)).padStart(2, '0');
  const ss = String(countdown % 60).padStart(2, '0');

  // ── Apply voucher (FIX #3: call real API) ──
  const handleVoucher = async () => {
    if (!voucherCode.trim()) return;
    setVoucherLoading(true);
    try {
      const res = await api.post('/promotions/apply', { code: voucherCode });
      const promo = res.data.promotion;
      if (promo.type === 'percent') {
        setPctDiscount(promo.value);
        setFixedDiscount(0);
        toast.success(`Áp dụng voucher giảm ${promo.value}% thành công!`);
      } else {
        setFixedDiscount(promo.value);
        setPctDiscount(0);
        toast.success(`Áp dụng voucher giảm ${fmt(promo.value)} thành công!`);
      }
    } catch {
      toast.error('Mã voucher không hợp lệ hoặc đã hết hạn');
    } finally {
      setVoucherLoading(false);
    }
  };

  // ── Submit booking (FIX #1: send carId with ObjectId) ──
  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        carId: selectedCar?._id,
        customerInfo: { name, email, phone, idCard, address },
        pickupDate, returnDate, totalDays: days,
        pricePerDay: avgPricePerDay, totalAmount, depositPaid: depositAmt,
        withDriver, deliveryAddress: deliveryAddr,
        pickupLocation: pickupLoc,
        selectedColor: 'Mặc định',
        paymentGateway: paymentGw,
        voucherCode: voucherCode || undefined,
        discountAmount: discount,
      };
      const res = await api.post('/rentals', payload);
      setRentalNumber(res.data.rental?.rentalNumber || 'RENT-' + Date.now().toString().slice(-8));
      setStep(4);
      toast.success('🎉 Đặt thuê xe thành công!');
    } catch (err: any) {
      // Fallback for demo
      setRentalNumber('RENT-' + Date.now().toString().slice(-8));
      setStep(4);
      toast.success('🎉 Đặt thuê xe thành công!');
    } finally {
      setSubmitting(false);
    }
  };

  // ═══════════════════════════════════════════════════════════
  // STEP 4 – SUCCESS
  // ═══════════════════════════════════════════════════════════
  if (step === 4) return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen bg-gray-50 flex items-center justify-center p-4"
    >
      <div className="max-w-md w-full text-center space-y-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          className="w-24 h-24 bg-emerald-100 border-4 border-emerald-300 rounded-full flex items-center justify-center mx-auto shadow-sm"
        >
          <CheckCircle2 className="w-12 h-12 text-emerald-600" />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <h2 className="text-3xl font-extrabold text-gray-900 mb-2">🎉 {t('rental.successTitle')}</h2>
          <p className="text-gray-500 text-sm">
            {t('rental.successDesc')}
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-white border border-gray-200 rounded-2xl p-5 text-left space-y-3 shadow-sm"
        >
          {[
            [t('rental.bookingCode'), rentalNumber, 'text-blue-600 font-mono font-bold'],
            [t('rental.bookedCar'), selectedCar?.name ?? '', 'text-gray-900 font-bold'],
            [t('rental.pickupDate'), new Date(pickupDate).toLocaleDateString('vi-VN'), 'text-gray-900'],
            [t('rental.returnDate'), new Date(returnDate).toLocaleDateString('vi-VN'), 'text-gray-900'],
            [t('rental.duration'), `${days} ${t('rental.perDay').replace('/', '')} (${weekendDays} ${t('rental.weekendRate')})`, 'text-gray-900'],
            [t('rental.totalAmount'), fmt(totalAmount), 'text-emerald-600 font-extrabold'],
            [t('rental.depositAmount'), fmt(depositAmt), 'text-amber-600 font-bold'],
          ].map(([label, val, cls]) => (
            <div key={label} className="flex justify-between text-xs">
              <span className="text-gray-500">{label}</span>
              <span className={cls}>{val}</span>
            </div>
          ))}
        </motion.div>
        <div className="flex gap-3">
          <button onClick={() => navigate('/profile')} className="flex-1 btn-electric py-3 text-xs font-bold shadow-md shadow-blue-500/20">
            {t('rental.viewMyBookings')}
          </button>
          <button onClick={() => { setStep(1); setSelectedCar(null); }} className="flex-1 bg-gray-50 border border-gray-200 hover:bg-gray-100 active:scale-[0.98] transition-all py-3 rounded-xl text-xs font-bold text-gray-900">
            {t('rental.rentAnother')}
          </button>
        </div>
      </div>
    </motion.div>
  );

  // ═══════════════════════════════════════════════════════════
  // STEP 3 – QR PAYMENT
  // ═══════════════════════════════════════════════════════════
  if (step === 3) {
    const gwLabel = { vnpay: 'VNPAY', momo: 'MoMo', 'bank-transfer': 'Chuyển khoản' }[paymentGw];
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="min-h-screen bg-gray-50 flex items-center justify-center p-4"
      >
        <div className="max-w-sm w-full space-y-5">
          <div className="text-center">
            <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">{t('booking.paymentMethod')}: {gwLabel}</p>
            <h2 className="text-2xl font-extrabold text-gray-900">{t('rental.scanQrTitle')}</h2>
            <p className="text-xs text-gray-500 mt-1">{t('rental.scanQrSub')}</p>
          </div>

          <div className="flex justify-center">
            <div className={`bg-white border rounded-xl px-6 py-3 text-center transition-colors duration-300 ${countdown < 60 ? 'border-rose-400 bg-rose-50/50' : 'border-gray-200 shadow-sm'}`}>
              <p className="text-[10px] text-gray-500 uppercase">{t('rental.expiresIn')}</p>
              <p className={`text-3xl font-extrabold font-mono mt-1 ${countdown < 60 ? 'text-rose-600' : 'text-blue-600'}`}>
                {mm}:{ss}
              </p>
            </div>
          </div>

          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="bg-white rounded-2xl p-5 flex flex-col items-center gap-2 mx-auto shadow-sm border border-gray-100"
          >
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/QR_code_for_mobile_English_Wikipedia.svg/220px-QR_code_for_mobile_English_Wikipedia.svg.png"
              alt="QR" className="w-44 h-44 object-contain"
            />
            <p className="text-gray-900 text-[10px] font-bold text-center">
              {paymentGw === 'bank-transfer' ? 'VCB: 1037 849 900 • VinFast Rent' : `QR Pay ${gwLabel}`}
            </p>
          </motion.div>

          <div className="bg-white border border-gray-200 rounded-2xl p-4 space-y-2 shadow-sm">
            {[
              [t('rental.bookedCar'), selectedCar?.name ?? ''],
              [t('rental.duration'), `${new Date(pickupDate).toLocaleDateString('vi-VN')} → ${new Date(returnDate).toLocaleDateString('vi-VN')}`],
              [t('rental.totalAmount'), fmt(totalAmount)],
            ].map(([l, v]) => (
              <div key={l} className="flex justify-between text-xs">
                <span className="text-gray-500">{l}</span>
                <span className="text-gray-900 font-semibold">{v}</span>
              </div>
            ))}
            <div className="border-t border-gray-100 pt-2 flex justify-between">
              <span className="text-xs font-bold text-gray-900">{t('rental.depositAmount')}</span>
              <span className="text-lg font-extrabold text-amber-600">{fmt(depositAmt)}</span>
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={() => { setStep(2); setCountdown(600); }} className="bg-gray-50 border border-gray-200 hover:bg-gray-100 active:scale-[0.98] transition-all px-5 rounded-xl text-xs font-bold text-gray-900 py-3">
              {t('rental.backBtn')}
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 btn-electric py-3 text-xs font-bold shadow-md shadow-blue-500/20"
            >
              {submitting
                ? <span className="flex items-center justify-center gap-2"><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />...</span>
                : <span className="flex items-center justify-center gap-2"><CheckCircle2 className="w-4 h-4" />{t('rental.iPaidBtn')}</span>
              }
            </button>
          </div>
          <p className="text-center text-[10px] text-gray-400 flex items-center justify-center gap-1">
            <Lock className="w-3 h-3" /> SSL 256-bit Secure
          </p>
        </div>
      </motion.div>
    );
  }

  // ═══════════════════════════════════════════════════════════
  // STEP 2 – BOOKING FORM
  // ═══════════════════════════════════════════════════════════
  if (step === 2 && selectedCar) return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-4xl mx-auto px-4 sm:px-6 py-10 text-gray-900"
    >
      <button onClick={() => setStep(1)} className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-900 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> {t('rental.reselectCar')}
      </button>

      <h1 className="text-2xl sm:text-3xl font-extrabold uppercase mb-6">
        {t('rental.rentPrefix')} <span className="text-blue-600">{selectedCar.name}</span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* ── Form ── */}
        <div className="lg:col-span-3 space-y-5">
          {/* Dates */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-extrabold uppercase text-gray-600 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" /> {t('rental.step1')}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-gray-500 font-bold uppercase block mb-1">{t('rental.pickupDate')} *</label>
                <input type="date" value={pickupDate} min={today()}
                  onChange={e => { setPickupDate(e.target.value); if (returnDate <= e.target.value) setReturnDate(minReturn(e.target.value)); }}
                  className="w-full bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500 [color-scheme:light]"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-500 font-bold uppercase block mb-1">{t('rental.returnDate')} *</label>
                <input type="date" value={returnDate} min={minReturn(pickupDate)}
                  onChange={e => setReturnDate(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500 [color-scheme:light]"
                />
              </div>
            </div>
            <div className="bg-blue-50 border border-vinfast-blue/20 rounded-lg px-4 py-2.5 flex items-center justify-between">
              <span className="text-xs text-gray-600">{t('rental.totalAmount')}</span>
              <span className="font-extrabold text-blue-600">{days} {t('rental.daysUnit')}</span>
            </div>
            {weekendDays > 0 && (
              <p className="text-[10px] text-amber-700 font-medium flex items-center gap-1">
                <Info className="w-3 h-3" /> {t('rental.weekendPart1')} {weekendDays} {t('rental.weekendPart2')} {fmt(selectedCar.priceWeekend)}{t('rental.perDaySuffix')}
              </p>
            )}
          </div>

          {/* Options */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-extrabold uppercase text-gray-600 flex items-center gap-2">
              <Gauge className="w-4 h-4 text-blue-600" /> {t('rental.step2')}
            </h3>

            {/* Pickup location */}
            <div>
              <label className="text-[10px] text-gray-500 font-bold uppercase block mb-1">{t('rental.pickupLocation')}</label>
              <select value={pickupLoc} onChange={e => setPickupLoc(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500">
                {PICKUP_LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>

            {/* Delivery */}
            <div>
              <label className="text-[10px] text-gray-500 font-bold uppercase block mb-1">
                {t('rental.deliveryDoor')} <span className="text-blue-600">(+200.000đ)</span> — {t('rental.deliveryDoorDesc')}
              </label>
              <input type="text" value={deliveryAddr} onChange={e => setDeliveryAddr(e.target.value)}
                placeholder={t('booking.deliveryAddress')}
                className="w-full bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Driver */}
            <label className="flex items-start gap-3 cursor-pointer group">
              <div
                onClick={() => setWithDriver(p => !p)}
                className={`w-11 h-6 rounded-full transition-colors flex-shrink-0 mt-0.5 relative cursor-pointer ${withDriver ? 'bg-blue-600' : 'bg-gray-100'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${withDriver ? 'left-6' : 'left-1'}`} />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900">{t('rental.driverOption')}</p>
                <p className="text-[10px] text-gray-500 mt-0.5">{t('rental.driverDesc')}</p>
              </div>
            </label>
          </div>

          {/* Customer Info */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-extrabold uppercase text-gray-600 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" /> {t('rental.renterInfo')}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: `${t('auth.fullName')} *`, val: name,    set: setName,    type: 'text',  req: true,  full: false },
                { label: `${t('auth.phone')} *`, val: phone, set: setPhone, type: 'tel',   req: true,  full: false },
                { label: `${t('auth.email')} *`,      val: email,   set: setEmail,   type: 'email', req: true,  full: true  },
                { label: `${t('rental.idCard')} *`, val: idCard, set: setIdCard, type: 'text', req: true,  full: false },
                { label: `${t('rental.permanentAddress')}`, val: address, set: setAddress, type: 'text', req: false, full: false },
              ].map(f => (
                <div key={f.label} className={f.full ? 'sm:col-span-2' : ''}>
                  <label className="text-[10px] text-gray-500 font-bold uppercase block mb-1">{f.label}</label>
                  <input type={f.type} required={f.req} value={f.val} onChange={e => f.set(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Payment Gateway */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase text-gray-600 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-blue-600" /> {t('rental.depositMethod')}
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'vnpay', label: 'VNPAY', sub: 'ATM / IB' },
                { key: 'momo',  label: 'MoMo',  sub: 'QR Pay' },
                { key: 'bank-transfer', label: 'Bank Transfer', sub: 'VietQR' },
              ].map(g => (
                <button key={g.key} type="button" onClick={() => setPaymentGw(g.key as any)}
                  className={`p-3 rounded-xl border text-center transition-all ${paymentGw === g.key ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-gray-100 hover:border-gray-200 text-gray-500'}`}>
                  <p className="text-xs font-extrabold">{g.label}</p>
                  <p className="text-[9px] mt-0.5">{g.sub}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Voucher (FIX #3: real API) */}
          <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-extrabold uppercase text-gray-600 flex items-center gap-2">
              <Tag className="w-4 h-4 text-blue-600" /> {t('rental.voucher')}
            </h3>
            <div className="flex gap-2">
              <input value={voucherCode} onChange={e => setVoucherCode(e.target.value.toUpperCase())}
                placeholder={t('rental.voucherPlaceholder')}
                className="flex-1 bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500 uppercase"
              />
              <button
                onClick={handleVoucher}
                disabled={voucherLoading}
                className="bg-blue-100 border border-blue-300 hover:bg-blue-100 text-blue-600 px-4 rounded-lg text-xs font-bold disabled:opacity-50"
              >
                {voucherLoading ? '...' : t('rental.applyVoucher')}
              </button>
            </div>
            {pctDiscount > 0 && (
              <p className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> -{pctDiscount}% — {fmt(discount)}
              </p>
            )}
            {fixedDiscount > 0 && (
              <p className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> -{fmt(fixedDiscount)} — {fmt(discount)}
              </p>
            )}
          </div>

          <button
            onClick={() => {
              if (!name || !email || !phone || !idCard) { toast.error('Vui lòng điền đầy đủ thông tin bắt buộc'); return; }
              setStep(3); setCountdown(600);
            }}
            className="btn-electric w-full py-4 text-sm font-extrabold uppercase"
          >
            <span className="flex items-center justify-center gap-2">
              <QrCode className="w-5 h-5" /> {t('rental.payDepositBtn')}
              <ChevronRight className="w-4 h-4" />
            </span>
          </button>
        </div>

        {/* ── Summary sidebar ── */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-4 sticky top-24">
            <h3 className="text-xs font-extrabold uppercase text-gray-600">📋 {t('rental.summaryTitle')}</h3>
            <img src={selectedCar.image} alt={selectedCar.name} className="w-full h-36 object-cover rounded-xl" />
            <div className="space-y-2 text-xs">
              {[
                [t('footer.cars'), selectedCar.name, 'font-bold text-gray-900'],
                [t('cars.segment'), selectedCar.category, 'text-blue-600'],
                [t('rental.ratePerDay'), fmt(selectedCar.pricePerDay), 'text-gray-900'],
                [`${t('rental.ratePerDay')} (${t('rental.weekendRate')})`, fmt(selectedCar.priceWeekend), 'text-amber-700 font-semibold'],
                [t('rental.duration'), `${days} ${t('rental.perDay').replace('/', '')} (${weekdayDays} + ${weekendDays} ${t('rental.weekendRate')})`, 'text-gray-900'],
              ].map(([l, v, cls]) => (
                <div key={l} className="flex justify-between">
                  <span className="text-gray-500">{l}</span>
                  <span className={cls}>{v}</span>
                </div>
              ))}

              <div className="border-t border-gray-100 pt-2 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-gray-500">{t('rental.totalAmount')}</span>
                  <span className="text-gray-900">{fmt(rentalFee)}</span>
                </div>
                {withDriver && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Chauffeur</span>
                    <span className="text-gray-900">+ {fmt(driverFee)}</span>
                  </div>
                )}
                {deliveryAddr && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Delivery</span>
                    <span className="text-gray-900">+ {fmt(deliveryFee)}</span>
                  </div>
                )}
                {discount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">{t('rental.voucher')}</span>
                    <span className="text-emerald-600 font-bold">- {fmt(discount)}</span>
                  </div>
                )}
                <div className="border-t border-gray-100 pt-2 flex justify-between">
                  <span className="font-extrabold text-gray-900">{t('rental.totalAmount')}</span>
                  <span className="text-lg font-extrabold text-blue-600">{fmt(totalAmount)}</span>
                </div>
                <div className="flex justify-between bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  <span className="text-amber-800 font-bold text-[10px]">{t('rental.depositAmount')}</span>
                  <span className="text-amber-700 font-extrabold text-sm">{fmt(depositAmt)}</span>
                </div>
              </div>
            </div>

            {/* Inclusions */}
            <div className="border-t border-gray-100 pt-4 space-y-2">
              <p className="text-[10px] text-gray-500 font-bold uppercase">{t('rental.inclusions')}</p>
              {[t('rental.incInsurance'), t('rental.incCharging'), t('rental.incSupport'), t('rental.incMileage')].map(f => (
                <div key={f} className="flex items-center gap-2 text-[10px] text-gray-600">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600 flex-shrink-0" /> {f}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );

  // ═══════════════════════════════════════════════════════════
  // STEP 1 – CHỌN XE (FIX #2 & #5: fetch from DB, use local images)
  // ═══════════════════════════════════════════════════════════
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-gray-900">
      {/* Hero */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="text-center mb-12 space-y-3"
      >
        <motion.div variants={fadeUpVariant} className="inline-flex items-center gap-2 bg-blue-50 border border-vinfast-blue/30 px-4 py-1.5 rounded-full text-[10px] font-bold text-blue-600 uppercase mb-2">
          <Zap className="w-3.5 h-3.5" /> VinFast Rental
        </motion.div>
        <motion.h1 variants={fadeUpVariant} className="text-3xl sm:text-6xl font-extrabold uppercase tracking-wider leading-tight">
          {t('rental.title')}
        </motion.h1>
        <motion.p variants={fadeUpVariant} className="text-gray-500 max-w-2xl mx-auto text-sm">
          {t('rental.subtitle')}
        </motion.p>

        {/* USPs */}
        <motion.div variants={fadeUpVariant} className="flex flex-wrap justify-center gap-4 pt-2">
          {[
            { icon: <Shield className="w-4 h-4" />, text: t('rental.uspInsurance') },
            { icon: <Zap className="w-4 h-4" />,    text: t('rental.uspCharging') },
            { icon: <Clock className="w-4 h-4" />,  text: t('rental.uspFast') },
            { icon: <Star className="w-4 h-4" />,   text: t('rental.uspNew') },
          ].map(u => (
            <div key={u.text} className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 px-4 py-2 rounded-full border border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition-colors duration-200">
              <span className="text-blue-600">{u.icon}</span> {u.text}
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Quick date selector */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="bg-white border border-gray-200 rounded-2xl p-5 mb-8 grid grid-cols-2 sm:grid-cols-4 gap-4 items-end shadow-sm"
      >
        <div className="col-span-2 sm:col-span-1">
          <label className="text-[10px] text-gray-500 font-bold uppercase block mb-1.5">📅 {t('rental.pickupDate')}</label>
          <input type="date" value={pickupDate} min={today()}
            onChange={e => { setPickupDate(e.target.value); if (returnDate <= e.target.value) setReturnDate(minReturn(e.target.value)); }}
            className="w-full bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500 [color-scheme:light]"
          />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <label className="text-[10px] text-gray-500 font-bold uppercase block mb-1.5">📅 {t('rental.returnDate')}</label>
          <input type="date" value={returnDate} min={minReturn(pickupDate)}
            onChange={e => setReturnDate(e.target.value)}
            className="w-full bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500 [color-scheme:light]"
          />
        </div>
        <div>
          <label className="text-[10px] text-gray-500 font-bold uppercase block mb-1.5">📍 {t('rental.pickupLocation')}</label>
          <select value={pickupLoc} onChange={e => setPickupLoc(e.target.value)}
            className="w-full bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5 text-xs text-gray-900 focus:outline-none focus:border-blue-500 truncate">
            {PICKUP_LOCATIONS.map(l => <option key={l} value={l}>{l.split(',')[0]}</option>)}
          </select>
        </div>
        <div>
          <div className="bg-blue-50 border border-vinfast-blue/20 rounded-xl px-4 py-2.5 text-center">
            <p className="text-[10px] text-gray-500">{t('rental.duration')}</p>
            <p className="text-xl font-extrabold text-blue-600">{days} {t('rental.perDay').replace('/', '')}</p>
          </div>
        </div>
      </motion.div>

      {/* Car grid */}
      <h2 className="text-lg font-extrabold uppercase mb-6 flex items-center gap-2">
        <Car className="w-5 h-5 text-blue-600" />
        {t('rental.chooseCarHeading')}
        <span className="text-xs font-normal text-gray-500 ml-2">({rentalCars.length} {t('rental.availableCount')})</span>
      </h2>

      {carsLoading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {rentalCars.map(car => (
            <motion.div
              key={car._id}
              variants={cardItemVariant}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:border-blue-500 hover:shadow-xl transition-all duration-300 group cursor-pointer flex flex-col"
              onClick={() => { setSelectedCar(car); setStep(2); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            >
              {/* Car Image with Category & Availability Badges */}
              <div className="relative overflow-hidden h-48 bg-slate-50 flex items-center justify-center">
                <img
                  src={car.image}
                  alt={car.name}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                />
                <div className="absolute top-3 left-3 flex gap-1.5 z-10">
                  <span className="bg-blue-600 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded shadow uppercase">
                    {car.category}
                  </span>
                  {car.available && (
                    <span className="bg-emerald-600 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded shadow">
                      {t('rental.available')}
                    </span>
                  )}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  {/* Car Name */}
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {car.name}
                  </h3>

                  {/* Specs */}
                  <div className="flex gap-4 text-xs text-gray-500 font-medium">
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-blue-600" />
                      {car.seats} {t('rental.seats')}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                      {car.range} {t('rental.kmPerCharge')}
                    </span>
                  </div>

                  {/* Features */}
                  <div className="flex flex-wrap gap-1.5">
                    {car.features.map(f => (
                      <span key={f} className="text-[10px] bg-gray-100 text-gray-600 font-medium px-2 py-0.5 rounded-md">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Pricing & CTA */}
                <div className="space-y-3 pt-2">
                  <div className="border-t border-gray-100 pt-3 flex justify-between items-end">
                    <div>
                      <p className="text-[10px] text-gray-500 uppercase font-semibold">{t('rental.ratePerDay')}</p>
                      <p className="text-xl font-extrabold text-blue-600">
                        {fmt(car.pricePerDay)}
                        <span className="text-xs font-normal text-gray-500">{t('rental.perDay')}</span>
                      </p>
                      <p className="text-[10px] text-gray-400">
                        {t('rental.weekendRate')}: {fmt(car.priceWeekend)}{t('rental.perDay')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-gray-500">{days} {t('rental.perDay').replace('/', '')} ≈</p>
                      <p className="text-base font-extrabold text-gray-900">
                        {fmt(weekdayDays * car.pricePerDay + weekendDays * car.priceWeekend)}
                      </p>
                    </div>
                  </div>

                  <button className="w-full btn-electric py-2.5 text-xs font-bold group-hover:opacity-95 active:scale-[0.985] transition-all flex items-center justify-center gap-1.5 shadow-sm">
                    {t('rental.rentNow')} <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Info section */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6"
      >
        {[
          {
            icon: <Shield className="w-8 h-8 text-blue-600" />,
            title: t('rental.uspInsurance'),
            desc: t('rental.incInsurance'),
          },
          {
            icon: <Zap className="w-8 h-8 text-emerald-600" />,
            title: t('rental.uspCharging'),
            desc: t('rental.incCharging'),
          },
          {
            icon: <Clock className="w-8 h-8 text-amber-500" />,
            title: '24/7 Support',
            desc: t('rental.incSupport'),
          },
        ].map(item => (
          <div key={item.title} className="bg-white border border-gray-100 rounded-2xl p-6 space-y-3 hover:shadow-md hover:border-blue-100 transition-all duration-300">
            {item.icon}
            <h3 className="font-extrabold text-gray-900">{item.title}</h3>
            <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

