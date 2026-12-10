import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCompareStore } from '../store/useCompareStore';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';
import { BarChart3, Zap, Calendar, Heart, Share2, Shield, Battery, HelpCircle, Activity, Timer, ChevronRight, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import {
  translateCarDescription,
  translateEngine,
  translateChargingTime,
  translateAdas,
  translateColorName,
} from '../i18n/carTranslations';

export default function CarDetail() {
  const { t, lang } = useLanguageStore();
  const { slug } = useParams();
  const navigate = useNavigate();

  const [car, setCar] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeColor, setActiveColor] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<string>('');
  
  // 360 Spin Viewer state
  const [spinIndex, setSpinIndex] = useState(0);
  const [is360Mode, setIs360Mode] = useState(false);
  const isDragging = React.useRef(false);
  const startX = React.useRef(0);

  // Test Drive Modal state
  const [showTestDriveModal, setShowTestDriveModal] = useState(false);
  const [testDriveName, setTestDriveName] = useState('');
  const [testDriveEmail, setTestDriveEmail] = useState('');
  const [testDrivePhone, setTestDrivePhone] = useState('');
  const [testDriveDate, setTestDriveDate] = useState('');
  const [testDriveSlot, setTestDriveSlot] = useState('08:00 - 10:00');
  const [testDriveShowroom, setTestDriveShowroom] = useState('VinFast Showroom Ocean Park, Hà Nội');

  // Reviews state
  const [reviews, setReviews] = useState<any[]>([]);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  
  // Tabs state
  const [activeTab, setActiveTab] = useState<'specs'|'features'|'reviews'>('specs');

  // Zustand hook actions
  const { user } = useAuthStore();
  const addCarToCompare = useCompareStore((state) => state.addCar);
  const setBookingCar = useCartStore((state) => state.setBookingCar);

  useEffect(() => {
    const fetchCarAndReviews = async () => {
      setLoading(true);
      try {
        const carRes = await api.get(`/cars/${slug}`);
        const carData = carRes.data.car;
        setCar(carData);
        if (carData.colors && carData.colors.length > 0) {
          setActiveColor(carData.colors[0]);
          setSelectedImage(carData.colors[0].images[0]);
        }
        
        // Fetch reviews
        const reviewsRes = await api.get(`/reviews/${carData._id}`);
        setReviews(reviewsRes.data.reviews);

        if (user) {
          const favRes = await api.get('/cars/favorites');
          const isFav = favRes.data.cars.some((c: any) => c._id === carData._id);
          setIsFavorite(isFav);
        }
      } catch (err) {
        console.error('Error fetching car details:', err);
        toast.error('Không tìm thấy dòng xe này');
      } finally {
        setLoading(false);
      }
    };
    fetchCarAndReviews();
  }, [slug, user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-3xl font-black text-gray-900 mb-4">{t('detail.notFound')}</h2>
        <Link to="/cars" className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold">{t('detail.backToList')}</Link>
      </div>
    );
  }

  // 360 viewer mouse actions
  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    startX.current = e.clientX;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !car.images360 || car.images360.length === 0) return;
    const diff = e.clientX - startX.current;
    
    if (Math.abs(diff) > 15) {
      const step = diff > 0 ? 1 : -1;
      let nextIndex = spinIndex + step;
      if (nextIndex < 0) nextIndex = car.images360.length - 1;
      if (nextIndex >= car.images360.length) nextIndex = 0;
      
      setSpinIndex(nextIndex);
      startX.current = e.clientX;
    }
  };

  const handleMouseUpOrLeave = () => { isDragging.current = false; };

  const handleAddToCompare = () => {
    const success = addCarToCompare(car);
    if (success) {
      toast.success(`Đã thêm ${car.name} vào danh sách so sánh`);
    } else {
      toast.warning('Danh sách so sánh đầy (Tối đa 3 xe). Hãy dọn bớt xe cũ.');
    }
  };

  const handleBookNow = () => {
    setBookingCar(car);
    navigate('/booking');
  };

  const handleTestDriveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testDriveName || !testDrivePhone || !testDriveDate || !testDriveEmail) {
      toast.error('Vui lòng điền đầy đủ các thông tin đăng ký');
      return;
    }

    try {
      const res = await api.post('/test-drives', {
        customerInfo: { name: testDriveName, email: testDriveEmail, phone: testDrivePhone },
        carId: car._id,
        date: testDriveDate,
        timeSlot: testDriveSlot,
        showroom: testDriveShowroom,
      });

      if (res.data.success) {
        toast.success(`Đăng ký lái thử thành công! Email hẹn đã được gửi.`);
        setShowTestDriveModal(false);
        setTestDriveName(''); setTestDriveEmail(''); setTestDrivePhone(''); setTestDriveDate('');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra khi đăng ký');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) { toast.error('Vui lòng viết bình luận đánh giá'); return; }

    try {
      const res = await api.post('/reviews', { carId: car._id, rating: newRating, comment: newComment });
      if (res.data.success) {
        toast.success('Đã gửi đánh giá thành công! Cảm ơn bạn.');
        setReviews([res.data.review, ...reviews]);
        setNewComment('');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Đăng đánh giá thất bại');
    }
  };

  const handleToggleFavorite = async () => {
    if (!user) { toast.error('Vui lòng đăng nhập để lưu yêu thích'); return; }
    try {
      const res = await api.post(`/cars/${car._id}/favorite`);
      if (res.data.success) {
        setIsFavorite(!isFavorite);
        toast.success(isFavorite ? 'Đã bỏ lưu yêu thích' : 'Đã thêm vào danh sách yêu thích');
      }
    } catch (err: any) {
      toast.error('Có lỗi xảy ra khi lưu yêu thích');
    }
  };

  const vnd = (v: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(v);

  return (
    <div className="bg-white min-h-screen text-gray-900 pb-20">
      
      {/* Top Breadcrumb & Container */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="text-xs text-gray-500 mb-8 flex gap-2 font-medium">
          <Link to="/" className="hover:text-blue-600 transition-colors">{t('detail.home')}</Link> <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/cars" className="hover:text-blue-600 transition-colors">{t('detail.cars')}</Link> <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-gray-900 font-bold">{car.name}</span>
        </div>

        {/* Hero Section: 2 Columns */}
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-start relative">
          
          {/* Left Column: Image Gallery (55%) */}
          <div className="w-full lg:w-[55%]">
            <div className="sticky top-24">
              <div className="bg-gray-50/50 rounded-[2rem] p-4 sm:p-8 border border-gray-100 shadow-sm relative overflow-hidden group">
                
                <AnimatePresence mode="wait">
                  {is360Mode && car.images360 && car.images360.length > 0 ? (
                    <motion.div
                      key="360"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onMouseDown={handleMouseDown}
                      onMouseMove={handleMouseMove}
                      onMouseUp={handleMouseUpOrLeave}
                      onMouseLeave={handleMouseUpOrLeave}
                      className="w-full aspect-[4/3] flex flex-col items-center justify-center cursor-grab active:cursor-grabbing"
                    >
                      <img
                        src={car.images360[spinIndex]}
                        alt={`${car.name} 360`}
                        className="w-full h-full object-contain pointer-events-none drop-shadow-xl"
                      />
                      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center bg-white/80 backdrop-blur-md px-6 py-3 rounded-2xl shadow-lg border border-gray-100">
                        <span className="text-[10px] text-blue-600 font-bold tracking-widest uppercase mb-2">
                          {t('detail.drag360')}
                        </span>
                        <input
                          type="range" min="0" max={car.images360.length - 1} value={spinIndex}
                          onChange={(e) => setSpinIndex(Number(e.target.value))}
                          className="w-48 h-1.5 accent-blue-600 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="static"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      className="w-full aspect-[4/3] flex items-center justify-center relative"
                    >
                      <img
                        src={selectedImage}
                        alt={car.name}
                        className="w-full h-full object-contain drop-shadow-2xl group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* 360 Toggle */}
                {car.images360 && car.images360.length > 0 && (
                  <button
                    onClick={() => setIs360Mode(!is360Mode)}
                    className="absolute top-6 right-6 bg-white/90 backdrop-blur-md border border-gray-200 hover:border-blue-500 text-xs px-4 py-2 rounded-full font-bold transition-all text-gray-900 flex items-center gap-2 shadow-sm"
                  >
                    <Share2 className="w-4 h-4 text-blue-600" />
                    {is360Mode ? t('detail.viewNormal') : t('detail.view360')}
                  </button>
                )}
              </div>

              {/* Thumbnails */}
              {!is360Mode && activeColor && (
                <div className="flex gap-3 justify-center mt-6 overflow-x-auto hide-scrollbar py-2">
                  {activeColor.images.map((img: string, idx: number) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(img)}
                      className={`w-20 h-16 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                        selectedImage === img ? 'border-blue-600 shadow-md scale-105' : 'border-gray-100 hover:border-gray-300 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="Thumb" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Info Panel (45%) */}
          <div className="w-full lg:w-[45%] lg:sticky lg:top-24 space-y-8">
            
            {/* Header Info */}
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="bg-blue-50 text-blue-700 border border-blue-200/50 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                  {car.category} SUV
                </span>
                {car.isNewest && (
                  <span className="bg-gradient-to-r from-emerald-500 to-teal-400 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">
                    {t('detail.newlyLaunched')}
                  </span>
                )}
              </div>
              <h1 className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight leading-tight">{car.name}</h1>
              <p className="text-gray-500 mt-4 text-base leading-relaxed">{translateCarDescription(car.slug, car.description, lang)}</p>
            </div>

            {/* Price Block */}
            <div className="bg-gray-50/80 p-6 rounded-3xl border border-gray-100">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">{t('detail.listedPrice')}</p>
              <div className="flex items-baseline gap-2">
                <p className="text-4xl font-black text-blue-700">{vnd(car.price)}</p>
                <span className="text-sm font-medium text-gray-500">{lang === 'vi' ? 'VNĐ' : 'VND'}</span>
              </div>
              {car.batteryRentPrice > 0 && (
                <div className="mt-3 flex items-center justify-between border-t border-gray-200/60 pt-3">
                  <span className="text-xs font-medium text-gray-500">{t('detail.batteryRentPkg')}</span>
                  <span className="text-sm font-bold text-gray-900">{vnd(car.batteryRentPrice)} {t('detail.perMonth')}</span>
                </div>
              )}
            </div>

            {/* Key Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white border border-gray-100 p-4 rounded-2xl flex items-start gap-3 shadow-sm">
                <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><Activity className="w-5 h-5"/></div>
                <div>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{t('detail.rangeLabel')}</p>
                  <p className="text-base font-black text-gray-900 mt-0.5">{car.range} km</p>
                </div>
              </div>
              <div className="bg-white border border-gray-100 p-4 rounded-2xl flex items-start gap-3 shadow-sm">
                <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><Zap className="w-5 h-5"/></div>
                <div>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{t('detail.powerLabel')}</p>
                  <p className="text-base font-black text-gray-900 mt-0.5">{car.power || '43'} hp</p>
                </div>
              </div>
              <div className="bg-white border border-gray-100 p-4 rounded-2xl flex items-start gap-3 shadow-sm">
                <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><Timer className="w-5 h-5"/></div>
                <div>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{t('detail.fastChargeLabel')}</p>
                  <p className="text-base font-black text-gray-900 mt-0.5">{car.specs?.chargingTime?.split(' ')[0] || 'N/A'}</p>
                </div>
              </div>
              <div className="bg-white border border-gray-100 p-4 rounded-2xl flex items-start gap-3 shadow-sm">
                <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><Shield className="w-5 h-5"/></div>
                <div>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{t('detail.seatsLabel')}</p>
                  <p className="text-base font-black text-gray-900 mt-0.5">{car.seats} {t('home.seatsUnit')}</p>
                </div>
              </div>
            </div>

            {/* Colors */}
            <div className="space-y-4">
              <label className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                {t('detail.colorExterior')} <span className="text-gray-500 font-normal normal-case">- {translateColorName(activeColor?.name, lang)}</span>
              </label>
              <div className="flex flex-wrap gap-3">
                {car.colors.map((color: any) => (
                  <button
                    key={color.name}
                    onClick={() => {
                      setActiveColor(color);
                      setSelectedImage(color.images[0]);
                      setIs360Mode(false);
                    }}
                    title={color.name}
                    className={`w-12 h-12 rounded-full border-2 transition-all duration-300 relative ${
                      activeColor?.name === color.name ? 'border-blue-600 scale-110 shadow-md' : 'border-transparent hover:scale-105 shadow-sm'
                    }`}
                    style={{ backgroundColor: color.code === '#FFFFFF' ? '#F9FAFB' : color.code }}
                  >
                    {activeColor?.name === color.name && (
                      <CheckCircle2 className={`absolute inset-0 m-auto w-5 h-5 ${color.code === '#FFFFFF' ? 'text-gray-900' : 'text-white'}`} />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <button onClick={handleBookNow} className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white py-4 rounded-2xl font-black uppercase tracking-wider text-sm shadow-lg shadow-blue-500/30 transition-all hover:-translate-y-1">
                {t('detail.reserveBtn')}
              </button>
              
              <div className="flex gap-4">
                <button
                  onClick={() => setShowTestDriveModal(true)}
                  className="flex-1 bg-white border-2 border-gray-200 hover:border-blue-600 text-gray-900 hover:text-blue-600 py-3.5 rounded-2xl font-bold uppercase tracking-wider text-sm transition-all flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4" /> {t('detail.testDriveBtn')}
                </button>
                <button 
                  onClick={handleToggleFavorite}
                  className={`px-6 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-2xl flex items-center justify-center transition-all ${isFavorite ? 'text-red-500 border-red-200 bg-red-50' : 'text-gray-500'}`}
                >
                  <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Tabs Section */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="border-b border-gray-200 flex gap-8 overflow-x-auto hide-scrollbar">
          {[
            { id: 'specs', label: t('detail.specs') },
            { id: 'features', label: t('detail.equipment') },
            { id: 'reviews', label: `${t('detail.reviews')} (${reviews.length})` }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-4 text-sm font-bold uppercase tracking-wider whitespace-nowrap transition-colors relative ${
                activeTab === tab.id ? 'text-blue-600' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-t-full" />
              )}
            </button>
          ))}
        </div>

        <div className="py-10 min-h-[400px]">
          <AnimatePresence mode="wait">
            
            {activeTab === 'specs' && (
              <motion.div key="specs" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="grid md:grid-cols-2 gap-8">
                <div className="bg-gray-50 rounded-3xl p-6 md:p-8">
                  <h3 className="text-lg font-black text-gray-900 mb-6">{t('detail.enginePerf')}</h3>
                  <div className="space-y-4">
                    {[
                      { label: t('detail.engine'), val: translateEngine(car.specs?.engine, lang) },
                      { label: t('detail.maxPower'), val: `${car.power || 43} hp` },
                      { label: t('detail.maxTorque'), val: car.specs?.torque || '135 Nm' },
                      { label: t('home.range'), val: `${car.range} km` },
                      { label: t('detail.batteryType'), val: car.specs?.batteryType || 'LFP' },
                      { label: t('detail.batteryCapacity'), val: car.specs?.batteryCapacity || '37.23 kWh' },
                      { label: t('detail.fastChargeTime'), val: translateChargingTime(car.specs?.chargingTime, lang) },
                    ].map((item, i) => (
                      <div key={i} className="flex justify-between items-center border-b border-gray-200/60 pb-3">
                        <span className="text-gray-500 text-sm">{item.label}</span>
                        <span className="text-gray-900 font-bold text-sm text-right">{item.val}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-gray-50 rounded-3xl p-6 md:p-8">
                  <h3 className="text-lg font-black text-gray-900 mb-6">{t('detail.dimensionsDesign')}</h3>
                  <div className="space-y-4">
                    {[
                      { label: t('detail.dimensions'), val: car.specs?.dimensions || t('detail.updating') },
                      { label: t('compare.seats'), val: `${car.seats} ${t('home.seatsUnit')}` },
                      { label: t('detail.wheels'), val: car.specs?.wheels || t('detail.alloyWheels') },
                      { label: t('detail.groundClearance'), val: car.specs?.groundClearance || t('detail.updating') },
                    ].map((item, i) => (
                      <div key={i} className="flex justify-between items-center border-b border-gray-200/60 pb-3">
                        <span className="text-gray-500 text-sm">{item.label}</span>
                        <span className="text-gray-900 font-bold text-sm text-right">{item.val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'features' && (
              <motion.div key="features" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="bg-gray-50 rounded-3xl p-6 md:p-8">
                <h3 className="text-lg font-black text-gray-900 mb-6">{t('detail.adasTitle')}</h3>
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {car.specs?.adas?.map((feature: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-3 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <span className="text-sm font-medium text-gray-800">{translateAdas(feature, lang)}</span>
                    </div>
                  )) || (
                    <p className="text-gray-500 col-span-full">{t('detail.noAdasInfo')}</p>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'reviews' && (
              <motion.div key="reviews" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="max-w-3xl mx-auto">
                {/* Form */}
                {user ? (
                  <form onSubmit={handleReviewSubmit} className="bg-white border border-gray-100 p-8 rounded-3xl shadow-sm mb-10">
                    <h3 className="font-black text-gray-900 text-lg mb-4">{t('detail.submitYourReview')}</h3>
                    <div className="flex items-center gap-4 mb-6">
                      <span className="text-sm font-bold text-gray-500">{t('detail.ratingQuality')}</span>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button key={star} type="button" onClick={() => setNewRating(star)} className={`text-2xl transition-transform hover:scale-110 focus:outline-none ${newRating >= star ? 'text-yellow-400' : 'text-gray-200'}`}>
                            ★
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      rows={4} value={newComment} onChange={(e) => setNewComment(e.target.value)}
                      placeholder={t('detail.shareExperience')}
                      className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-4 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all resize-none mb-4"
                    />
                    <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl transition-colors">
                      {t('detail.submitReview')}
                    </button>
                  </form>
                ) : (
                  <div className="bg-blue-50/50 border border-blue-100 p-6 rounded-3xl text-center mb-10">
                    <p className="text-sm text-gray-600">
                      {t('detail.loginToReview')} <Link to="/login" className="text-blue-600 font-bold hover:underline">{t('detail.loginLink')}</Link> {t('detail.toWriteReview')}
                    </p>
                  </div>
                )}

                {/* List */}
                <div className="space-y-6">
                  {reviews.length === 0 ? (
                    <div className="text-center text-gray-500 py-10">{t('detail.noReviews')}</div>
                  ) : (
                    reviews.map((rev) => (
                      <div key={rev._id} className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-4">
                            <img src={rev.user?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix'} alt="avatar" className="w-12 h-12 rounded-full bg-gray-100" />
                            <div>
                              <p className="font-bold text-gray-900">{rev.user?.name || t('detail.customerDefault')}</p>
                              <p className="text-xs text-gray-400">{new Date(rev.createdAt).toLocaleDateString('vi-VN')}</p>
                            </div>
                          </div>
                          <div className="flex text-yellow-400 text-sm">
                            {Array.from({ length: rev.rating }).map((_, i) => <span key={i}>★</span>)}
                          </div>
                        </div>
                        <p className="text-gray-600 text-sm leading-relaxed">{rev.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>

      {/* Test Drive Modal */}
      <AnimatePresence>
        {showTestDriveModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl overflow-hidden">
              <div className="bg-gray-50 px-8 py-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-black text-xl text-gray-900">{t('testdrive.modalTitle')}</h3>
                <button onClick={() => setShowTestDriveModal(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-gray-200 text-gray-500 hover:text-gray-900 hover:border-gray-400 transition-colors">✕</button>
              </div>
              <div className="p-8">
                <form onSubmit={handleTestDriveSubmit} className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">{t('auth.fullName')}</label>
                    <input type="text" required value={testDriveName} onChange={(e) => setTestDriveName(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" />
                  </div>
                  <div className="grid grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">{t('auth.phone')}</label>
                      <input type="tel" required value={testDrivePhone} onChange={(e) => setTestDrivePhone(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">{t('auth.email')}</label>
                      <input type="email" required value={testDriveEmail} onChange={(e) => setTestDriveEmail(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">{t('testdrive.date')}</label>
                      <input type="date" required value={testDriveDate} onChange={(e) => setTestDriveDate(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">{t('testdrive.timeSlot')}</label>
                      <select value={testDriveSlot} onChange={(e) => setTestDriveSlot(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all">
                        <option value="08:00 - 10:00">08:00 - 10:00</option>
                        <option value="10:00 - 12:00">10:00 - 12:00</option>
                        <option value="14:00 - 16:00">14:00 - 16:00</option>
                        <option value="16:00 - 18:00">16:00 - 18:00</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">{t('testdrive.showroom')}</label>
                    <select value={testDriveShowroom} onChange={(e) => setTestDriveShowroom(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all">
                      <option value="VinFast Showroom Ocean Park, Hà Nội">VinFast Showroom Ocean Park, Hà Nội</option>
                      <option value="VinFast Showroom Smart City, Hà Nội">VinFast Showroom Smart City, Hà Nội</option>
                      <option value="VinFast Showroom Landmark 81, TP.HCM">VinFast Showroom Landmark 81, TP.HCM</option>
                      <option value="VinFast Showroom Nguyễn Văn Linh, Đà Nẵng">VinFast Showroom Nguyễn Văn Linh, Đà Nẵng</option>
                    </select>
                  </div>
                  
                  <div className="pt-4 flex gap-4">
                    <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-bold transition-colors">{t('testdrive.submit')}</button>
                    <button type="button" onClick={() => setShowTestDriveModal(false)} className="px-8 bg-white border border-gray-200 hover:bg-gray-50 py-3.5 rounded-xl font-bold transition-colors">{t('testdrive.cancel')}</button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
