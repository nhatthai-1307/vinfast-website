import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Car as CarIcon, Calendar, Clock, MapPin, CheckCircle2, Shield,
  Zap, Award, Phone, Mail, User, ChevronRight, ArrowRight,
  Sparkles, AlertCircle, FileCheck
} from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';

interface CarItem {
  _id: string;
  name: string;
  slug?: string;
  category: string;
  price: number;
  range?: number;
  specs?: {
    batteryCapacity?: string;
    acceleration?: string;
    maxPower?: string;
  };
  colors?: Array<{
    name: string;
    images: string[];
  }>;
}

interface ShowroomItem {
  _id?: string;
  name: string;
  address: string;
  city?: string;
  phone?: string;
}

const DEFAULT_SHOWROOMS: ShowroomItem[] = [
  { name: 'VinFast Landmark 81', address: 'Tầng B1, TTTM Vincom Center Landmark 81, 720A Điện Biên Phủ, P.22, Q.Bình Thạnh, TP.HCM' },
  { name: 'VinFast Ocean Park', address: 'TTTM Vincom Mega Mall Ocean Park, Gia Lâm, Hà Nội' },
  { name: 'VinFast Smart City', address: 'TTTM Vincom Mega Mall Smart City, Nam Từ Liêm, Hà Nội' },
  { name: 'VinFast Thảo Điền', address: 'TTTM Vincom Mega Mall Thảo Điền, 161 Xa Lộ Hà Nội, TP.Thủ Đức, TP.HCM' },
  { name: 'VinFast Ngô Quyền Đà Nẵng', address: 'TTTM Vincom Plaza Ngô Quyền, 910A Ngô Quyền, Sơn Trà, Đà Nẵng' },
  { name: 'VinFast Lê Thánh Tông Hải Phòng', address: 'Số 1 Lê Thánh Tông, Máy Tơ, Ngô Quyền, Hải Phòng' },
  { name: 'VinFast Cần Thơ', address: 'TTTM Vincom Plaza Xuân Khánh, 209 đường 30/4, Ninh Kiều, Cần Thơ' }
];

const TIME_SLOTS = [
  { id: '08:30 - 10:00', label: '08:30 - 10:00 (Sáng)' },
  { id: '10:00 - 11:30', label: '10:00 - 11:30 (Trưa)' },
  { id: '14:00 - 15:30', label: '14:00 - 15:30 (Chiều)' },
  { id: '15:30 - 17:00', label: '15:30 - 17:00 (Chiều muộn)' },
];

const getTomorrowDate = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
};

const heroStagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 }
  }
};

const heroFadeUp = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
  }
};

export default function TestDrive() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { t, lang } = useLanguageStore();

  const [cars, setCars] = useState<CarItem[]>([]);
  const [showrooms, setShowrooms] = useState<ShowroomItem[]>(DEFAULT_SHOWROOMS);
  const [loadingCars, setLoadingCars] = useState(true);

  // Form State
  const [selectedCarId, setSelectedCarId] = useState<string>('');
  const [date, setDate] = useState<string>(getTomorrowDate());
  const [timeSlot, setTimeSlot] = useState<string>(TIME_SLOTS[0].id);
  const [selectedShowroom, setSelectedShowroom] = useState<string>(DEFAULT_SHOWROOMS[0].name);

  const [fullName, setFullName] = useState<string>(user?.name || '');
  const [phone, setPhone] = useState<string>(user?.phone || '');
  const [email, setEmail] = useState<string>(user?.email || '');
  const [note, setNote] = useState<string>('');
  const [hasLicense, setHasLicense] = useState<boolean>(true);

  const [submitting, setSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<any>(null);

  // Load cars & showrooms
  useEffect(() => {
    const fetchData = async () => {
      setLoadingCars(true);
      try {
        const [carsRes, showroomsRes] = await Promise.allSettled([
          api.get('/cars'),
          api.get('/showrooms'),
        ]);

        if (carsRes.status === 'fulfilled') {
          const list: CarItem[] = carsRes.value.data.cars || carsRes.value.data || [];
          setCars(list);

          // Check if carId or car slug was passed in query
          const paramCarId = searchParams.get('carId');
          const paramSlug = searchParams.get('car');
          if (paramCarId && list.some(c => c._id === paramCarId)) {
            setSelectedCarId(paramCarId);
          } else if (paramSlug) {
            const matched = list.find(c => c.slug === paramSlug || c.name.toLowerCase().includes(paramSlug.toLowerCase()));
            if (matched) setSelectedCarId(matched._id);
            else if (list.length > 0) setSelectedCarId(list[0]._id);
          } else if (list.length > 0) {
            setSelectedCarId(list[0]._id);
          }
        }

        if (showroomsRes.status === 'fulfilled' && Array.isArray(showroomsRes.value.data) && showroomsRes.value.data.length > 0) {
          setShowrooms(showroomsRes.value.data);
          setSelectedShowroom(showroomsRes.value.data[0].name);
        }
      } catch (err) {
        console.error('Failed to load test drive resources', err);
      } finally {
        setLoadingCars(false);
      }
    };

    fetchData();
  }, [searchParams]);

  // Sync user state if updated
  useEffect(() => {
    if (user) {
      if (!fullName && user.name) setFullName(user.name);
      if (!email && user.email) setEmail(user.email);
      if (!phone && user.phone) setPhone(user.phone);
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCarId) {
      toast.warning('Vui lòng chọn dòng xe bạn muốn lái thử');
      return;
    }
    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      toast.warning('Vui lòng nhập đầy đủ thông tin liên hệ');
      return;
    }
    if (!hasLicense) {
      toast.error('Bạn cần có Giấy phép lái xe (GPLX) hợp lệ để tham gia buổi lái thử');
      return;
    }

    setSubmitting(true);
    try {
      const selectedCar = cars.find(c => c._id === selectedCarId);
      const res = await api.post('/test-drives', {
        customerInfo: {
          name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
        },
        carId: selectedCarId,
        date,
        timeSlot,
        showroom: selectedShowroom,
        note: note.trim() || undefined,
      });

      if (res.data.success) {
        toast.success('🎉 Đăng ký lịch lái thử thành công!');
        setSuccessData({
          ...res.data.testDrive,
          carName: selectedCar?.name || 'VinFast Electric Car',
          carImage: selectedCar?.colors?.[0]?.images?.[0] || '',
          date,
          timeSlot,
          showroom: selectedShowroom,
          customerName: fullName,
          customerPhone: phone,
          customerEmail: email,
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Có lỗi xảy ra khi gửi đăng ký. Vui lòng thử lại!';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCarObj = cars.find(c => c._id === selectedCarId);

  // ═══════════════════════════════════════════════════════════
  // SUCCESS SCREEN
  // ═══════════════════════════════════════════════════════════
  if (successData) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="min-h-screen bg-slate-50 py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center"
      >
        <div className="max-w-2xl w-full bg-white rounded-3xl shadow-xl border border-gray-100 p-8 sm:p-10 space-y-8">
          {/* Header */}
          <div className="text-center space-y-3">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
              className="w-20 h-20 bg-emerald-100 border-4 border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner"
            >
              <CheckCircle2 className="w-10 h-10" />
            </motion.div>
            <span className="inline-block text-[11px] font-extrabold uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3.5 py-1 rounded-full border border-emerald-200">
              {t('testdrive.successBadge')}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
              {t('testdrive.successTitle')}
            </h1>
            <p className="text-sm text-gray-500 max-w-md mx-auto leading-relaxed">
              {successData.customerName} — {successData.customerEmail}
            </p>
          </div>

          {/* Details Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-4"
          >
            <div className="flex items-center gap-4 border-b border-slate-200 pb-4">
              {successData.carImage && (
                <img
                  src={successData.carImage}
                  alt={successData.carName}
                  className="w-24 h-16 object-contain bg-white rounded-xl border border-gray-200 p-1"
                />
              )}
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold">{t('testdrive.selectedCarLabel')}</p>
                <h3 className="text-lg font-bold text-gray-900">{successData.carName}</h3>
                <span className="text-xs text-blue-600 font-semibold">{t('testdrive.pureElectric')}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <span className="text-gray-500">📅 {t('testdrive.date')}:</span>
                <p className="font-bold text-gray-900">{new Date(successData.date).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US')}</p>
              </div>
              <div className="space-y-1">
                <span className="text-gray-500">⏰ {t('testdrive.timeSlot')}:</span>
                <p className="font-bold text-gray-900">{successData.timeSlot}</p>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <span className="text-gray-500">📍 {t('testdrive.showroom')}:</span>
                <p className="font-bold text-gray-900">{successData.showroom}</p>
              </div>
              <div className="space-y-1">
                <span className="text-gray-500">📞 {t('auth.phone')}:</span>
                <p className="font-bold text-gray-900">{successData.customerPhone}</p>
              </div>
              <div className="space-y-1">
                <span className="text-gray-500">🆔 ID:</span>
                <p className="font-mono font-bold text-blue-600">{successData._id?.slice(-8).toUpperCase() || 'VF-DRIVE'}</p>
              </div>
            </div>
          </motion.div>

          {/* Next steps notice */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 space-y-1.5">
            <p className="font-bold flex items-center gap-1.5 text-amber-800">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              {t('testdrive.noticeTitle')}
            </p>
            <ul className="list-disc list-inside space-y-1 pl-1 text-amber-800/90">
              <li>{t('testdrive.notice1')}</li>
              <li>{t('testdrive.notice2')}</li>
              <li>{t('testdrive.notice3')}</li>
            </ul>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => navigate('/profile')}
              className="flex-1 btn-electric py-3.5 text-sm font-bold flex items-center justify-center gap-2"
            >
              {t('testdrive.viewMyDrives')} <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setSuccessData(null);
                setNote('');
              }}
              className="flex-1 bg-white border border-gray-200 hover:bg-gray-50 active:scale-[0.985] py-3.5 rounded-xl text-sm font-bold text-gray-700 transition-all shadow-sm"
            >
              {t('testdrive.bookAnother')}
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  // ═══════════════════════════════════════════════════════════
  // MAIN BOOKING FORM
  // ═══════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 pb-20">
      {/* Hero Header */}
      <section className="relative bg-gradient-to-b from-[#060f22] via-[#091530] to-[#0d1d42] text-white py-16 lg:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Decorative blur lights */}
        <div className="absolute top-10 left-1/4 w-72 h-72 bg-blue-500/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-cyan-400/15 rounded-full blur-[120px] pointer-events-none" />

        <motion.div
          initial="hidden"
          animate="visible"
          variants={heroStagger}
          className="max-w-5xl mx-auto text-center relative z-10 space-y-4"
        >
          <motion.div variants={heroFadeUp} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/15 border border-blue-400/30 text-cyan-300 text-xs font-bold tracking-wider uppercase backdrop-blur-md">
            <Zap className="w-3.5 h-3.5 text-cyan-300" />
            {t('testdrive.badge')}
          </motion.div>

          <motion.h1 variants={heroFadeUp} className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white leading-tight">
            {t('testdrive.title1')} <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-300 bg-clip-text text-transparent">{t('testdrive.title2')}</span>
          </motion.h1>

          <motion.p variants={heroFadeUp} className="text-slate-300 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            {t('testdrive.subtitle')}
          </motion.p>

          {/* 4 Value Pillars */}
          <motion.div variants={heroFadeUp} className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-6 max-w-4xl mx-auto">
            {[
              { icon: <CarIcon className="w-4 h-4 text-cyan-400" />, title: t('testdrive.p1Title'), desc: t('testdrive.p1Desc') },
              { icon: <MapPin className="w-4 h-4 text-emerald-400" />, title: t('testdrive.p2Title'), desc: t('testdrive.p2Desc') },
              { icon: <User className="w-4 h-4 text-amber-400" />, title: t('testdrive.p3Title'), desc: t('testdrive.p3Desc') },
              { icon: <Award className="w-4 h-4 text-purple-400" />, title: t('testdrive.p4Title'), desc: t('testdrive.p4Desc') },
            ].map((item, idx) => (
              <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-3.5 text-left backdrop-blur-sm hover:bg-white/10 transition-colors duration-200">
                <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center mb-2">
                  {item.icon}
                </div>
                <h4 className="text-xs font-bold text-white">{item.title}</h4>
                <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{item.desc}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* Main Form Container */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl border border-gray-200 overflow-hidden">
          <div className="p-6 sm:p-10 space-y-10">
            {/* ══════════════════════════════════════════════════
                BƯỚC 1: CHỌN MẪU XE
            ══════════════════════════════════════════════════ */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
                <span className="w-8 h-8 rounded-full bg-blue-600 text-white font-extrabold text-sm flex items-center justify-center shadow-md shadow-blue-500/30">
                  1
                </span>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-gray-900">{t('testdrive.step1Title')}</h2>
                  <p className="text-xs text-gray-500">{t('testdrive.step1Sub')}</p>
                </div>
              </div>

              {loadingCars ? (
                <div className="py-12 flex justify-center items-center">
                  <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3.5 sm:gap-4">
                  {cars.map((car) => {
                    const isSelected = selectedCarId === car._id;
                    const img = car.colors?.[0]?.images?.[0] || '';
                    return (
                      <motion.div
                        key={car._id}
                        whileHover={{ y: -3 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        onClick={() => setSelectedCarId(car._id)}
                        className={`relative rounded-2xl p-4 border-2 cursor-pointer transition-all duration-200 flex flex-col justify-between ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/40 shadow-md ring-2 ring-blue-500/20'
                            : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-sm'
                        }`}
                      >
                        {/* Selected Indicator */}
                        {isSelected && (
                          <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-sm">
                            <CheckCircle2 className="w-4 h-4" />
                          </div>
                        )}

                        {/* Car Image */}
                        <div className="h-28 sm:h-32 flex items-center justify-center overflow-hidden mb-2">
                          <img
                            src={img}
                            alt={car.name}
                            className="max-h-full max-w-full object-contain hover:scale-105 transition-transform duration-300"
                          />
                        </div>

                        {/* Car Info */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600 bg-blue-100/60 px-2 py-0.5 rounded">
                            {car.category || 'SUV'}
                          </span>
                          <h3 className="text-sm sm:text-base font-bold text-gray-900 truncate">
                            {car.name}
                          </h3>
                          <div className="flex items-center gap-2 text-[11px] text-gray-500 pt-1">
                            {car.range && (
                              <span className="flex items-center gap-1">
                                <Zap className="w-3 h-3 text-amber-500" />
                                {car.range} km
                              </span>
                            )}
                            <span className="text-gray-300">•</span>
                            <span>{car.specs?.batteryCapacity ? `${t('cars.battery')} ${car.specs.batteryCapacity}` : t('testdrive.pureElectric')}</span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ══════════════════════════════════════════════════
                BƯỚC 2: CHỌN SHOWROOM & THỜI GIAN
            ══════════════════════════════════════════════════ */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
                <span className="w-8 h-8 rounded-full bg-blue-600 text-white font-extrabold text-sm flex items-center justify-center shadow-md shadow-blue-500/30">
                  2
                </span>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-gray-900">{t('testdrive.step2Title')}</h2>
                  <p className="text-xs text-gray-500">{t('testdrive.step2Sub')}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Showroom Select */}
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-bold text-gray-700 uppercase flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-600" />
                    {t('testdrive.showroomLabel')}
                  </label>
                  <select
                    value={selectedShowroom}
                    onChange={(e) => setSelectedShowroom(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-gray-900 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                  >
                    {showrooms.map((s, idx) => (
                      <option key={idx} value={s.name}>
                        {s.name} — {s.address}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date Picker */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                    {t('testdrive.dateLabel')}
                  </label>
                  <input
                    type="date"
                    required
                    min={getTomorrowDate()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-gray-900 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all [color-scheme:light]"
                  />
                  <p className="text-[11px] text-gray-500">{t('testdrive.dateHint')}</p>
                </div>

                {/* Time Slot */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    {t('testdrive.timeSlotLabel')}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {TIME_SLOTS.map((slot) => {
                      const isTimeSelected = timeSlot === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setTimeSlot(slot.id)}
                          className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all text-left truncate ${
                            isTimeSelected
                              ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                              : 'bg-gray-50 border-gray-200 text-gray-700 hover:border-blue-400'
                          }`}
                        >
                          {slot.id}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* ══════════════════════════════════════════════════
                BƯỚC 3: THÔNG TIN KHÁCH HÀNG
            ══════════════════════════════════════════════════ */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
                <span className="w-8 h-8 rounded-full bg-blue-600 text-white font-extrabold text-sm flex items-center justify-center shadow-md shadow-blue-500/30">
                  3
                </span>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-gray-900">{t('testdrive.step3Title')}</h2>
                  <p className="text-xs text-gray-500">{t('testdrive.step3Sub')}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Full name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-blue-600" />
                    {t('auth.fullName')} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Nguyễn Văn A"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                  />
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-blue-600" />
                    {t('auth.phone')} *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="0912 345 678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                  />
                </div>

                {/* Email */}
                <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
                  <label className="text-xs font-bold text-gray-700 uppercase flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-blue-600" />
                    {t('auth.email')} *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                  />
                </div>

                {/* Note */}
                <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
                  <label className="text-xs font-bold text-gray-700 uppercase">
                    {t('testdrive.noteLabel')}
                  </label>
                  <input
                    type="text"
                    placeholder={t('testdrive.notePlaceholder')}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                  />
                </div>
              </div>

              {/* License Checkbox */}
              <div className="pt-2">
                <label className="flex items-start gap-3 cursor-pointer group bg-slate-50 border border-slate-200 p-4 rounded-2xl hover:border-blue-300 transition-colors">
                  <input
                    type="checkbox"
                    checked={hasLicense}
                    onChange={(e) => setHasLicense(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-gray-900 flex items-center gap-1.5">
                      <FileCheck className="w-4 h-4 text-emerald-600" />
                      {t('testdrive.licenseConfirm')}
                    </span>
                    <p className="text-gray-500 text-[11px] mt-0.5">
                      {t('testdrive.licenseHint')}
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* ══════════════════════════════════════════════════
                SUBMIT BUTTON & SUMMARY BAR
            ══════════════════════════════════════════════════ */}
            <div className="border-t border-gray-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-center sm:text-left">
                <p className="text-xs text-gray-500">{t('testdrive.selectedCarLabel')}</p>
                <p className="text-base font-extrabold text-blue-600">
                  {selectedCarObj ? selectedCarObj.name : t('testdrive.noCarSelected')}
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-10 py-4 btn-electric text-sm font-extrabold uppercase flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{t('testdrive.submitting')}</span>
                  </>
                ) : (
                  <>
                    <span>{t('testdrive.submitFull')}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* FAQ & Process Section */}
        <section className="mt-16 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-widest text-blue-600 bg-blue-50 px-3.5 py-1 rounded-full border border-blue-100">
              {t('testdrive.processBadge')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
              {t('testdrive.processTitle')}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: '01', title: t('testdrive.s1Title'), desc: t('testdrive.s1Desc') },
              { step: '02', title: t('testdrive.s2Title'), desc: t('testdrive.s2Desc') },
              { step: '03', title: t('testdrive.s3Title'), desc: t('testdrive.s3Desc') },
              { step: '04', title: t('testdrive.s4Title'), desc: t('testdrive.s4Desc') },
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm space-y-2 relative overflow-hidden group hover:border-blue-400 transition-colors">
                <span className="text-3xl font-black text-slate-100 group-hover:text-blue-50 transition-colors absolute top-2 right-3 pointer-events-none">
                  {item.step}
                </span>
                <span className="text-xs font-black text-blue-600 uppercase tracking-wider">{t('testdrive.stepPrefix')} {item.step}</span>
                <h3 className="text-base font-bold text-gray-900">{item.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Hotline Banner */}
        <div className="mt-12 bg-gradient-to-r from-blue-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-xl font-bold">{t('testdrive.hotlineTitle')}</h3>
            <p className="text-xs text-blue-200">{t('testdrive.hotlineDesc')}</p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="tel:1900232389"
              className="px-6 py-3 bg-white text-blue-950 hover:bg-blue-50 rounded-xl font-bold text-sm shadow-md transition-colors flex items-center gap-2 flex-shrink-0"
            >
              <Phone className="w-4 h-4 text-blue-600" />
              1900 23 23 89
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
