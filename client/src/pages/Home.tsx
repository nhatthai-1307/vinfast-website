import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ShieldCheck, Zap, Fuel, Compass, ChevronRight,
  Calculator, Star, ArrowRight, BadgeCheck, Leaf, Sparkles, Award
} from 'lucide-react';
import api from '../services/api';
import { useLanguageStore } from '../store/useLanguageStore';
import { translateCarDescription } from '../i18n/carTranslations';

export default function Home() {
  const { t, lang } = useLanguageStore();
  const shouldReduceMotion = useReducedMotion();
  const [featuredCars, setFeaturedCars] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [carPrice, setCarPrice] = useState(850000000);
  const [prepaidPercent, setPrepaidPercent] = useState(20);
  const [loanMonths, setLoanMonths] = useState(60);
  const interestRate = 0.08;

  useEffect(() => {
    api.get('/cars?isFeatured=true')
      .then(r => setFeaturedCars(r.data.cars))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const prepaidAmount   = (carPrice * prepaidPercent) / 100;
  const loanAmount      = carPrice - prepaidAmount;
  const r               = interestRate / 12;
  const monthlyPayment  = (loanAmount * r * Math.pow(1+r, loanMonths)) / (Math.pow(1+r, loanMonths) - 1);
  const vnd = (v: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(v);

  const values = [
    { icon: ShieldCheck, title: t('home.val1Title'), desc: t('home.val1Desc'), bg: 'bg-blue-50 text-blue-700 border border-blue-200' },
    { icon: Zap, title: t('home.val2Title'), desc: t('home.val2Desc'), bg: 'bg-sky-50 text-sky-700 border border-sky-200' },
    { icon: Fuel, title: t('home.val3Title'), desc: t('home.val3Desc'), bg: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
    { icon: Compass, title: t('home.val4Title'), desc: t('home.val4Desc'), bg: 'bg-indigo-50 text-indigo-700 border border-indigo-200' },
  ];

  const testimonials = [
    {
      stars: 5, name: 'Nguyễn Hoàng Nam', role: t('home.test1Role'),
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
      text: t('home.test1Text')
    },
    {
      stars: 5, name: 'Phạm Minh Hằng', role: t('home.test2Role'),
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80',
      text: t('home.test2Text')
    },
    {
      stars: 5, name: 'Trần Tiến Dũng', role: t('home.test3Role'),
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
      text: t('home.test3Text')
    },
  ];

  const staggerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
  };

  return (
    <div className="font-sans text-slate-800 bg-[#F8FAFC] overflow-x-hidden selection:bg-blue-600 selection:text-white">

      {/* ══════════════════════════════════════════════════════
          1. HERO SECTION (Luxury Light Stage)
      ══════════════════════════════════════════════════════ */}
      <section className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-center overflow-hidden bg-gradient-to-b from-[#EDF5FF] via-[#F4F9FF] to-[#F8FAFC] pt-8 pb-16">
        
        {/* Soft Ambient Radial Lights */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[750px] h-[450px] bg-gradient-to-tr from-blue-200/40 via-sky-200/30 to-transparent blur-[120px] pointer-events-none rounded-full" />
        <div className="absolute top-1/3 -right-20 w-[400px] h-[400px] bg-indigo-100/50 blur-[100px] pointer-events-none rounded-full" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Content */}
            <motion.div
              variants={staggerVariants}
              initial="hidden"
              animate="visible"
              className="lg:col-span-6 space-y-6 text-center lg:text-left"
            >
              {/* Badge */}
              <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-100/80 border border-blue-200 text-blue-700 shadow-sm">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-bold uppercase tracking-wider">{t('home.heroBadge')}</span>
              </motion.div>

              {/* Main Headline */}
              <motion.h1 variants={itemVariants} className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.14] tracking-tight">
                {t('home.heroTitle1')}<br />
                <span className="bg-gradient-to-r from-[#0F3B8C] via-[#1D4ED8] to-[#0284C7] bg-clip-text text-transparent">
                  {t('home.heroTitle2')}
                </span>
              </motion.h1>

              {/* Subtitle */}
              <motion.p variants={itemVariants} className="text-base sm:text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                {t('home.heroSubtitle')}
              </motion.p>

              {/* Action Buttons */}
              <motion.div variants={itemVariants} className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                <Link 
                  to="/cars" 
                  className="px-8 py-3.5 rounded-full bg-gradient-to-r from-[#0F3B8C] via-[#1D4ED8] to-[#2563EB] hover:from-[#0B2A66] hover:to-[#1D4ED8] text-white font-extrabold text-sm shadow-lg shadow-blue-600/25 hover:shadow-xl hover:shadow-blue-600/35 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center gap-2 group"
                >
                  {t('home.exploreCars')}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link 
                  to="/test-drive" 
                  className="px-8 py-3.5 rounded-full bg-white hover:bg-slate-50 text-blue-700 font-bold text-sm border border-blue-200 hover:border-blue-400 shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                >
                  {t('home.bookTestDrive')}
                </Link>
              </motion.div>
            </motion.div>

            {/* Right Car Stage (Studio Car PNG with Floor Shadow) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut", delay: 0.1 }}
              className="lg:col-span-6 relative flex flex-col items-center justify-center pt-2 lg:pt-0"
            >
              {/* Studio Stage Light Backdrop */}
              <div className="absolute w-[80%] h-[120px] bg-gradient-to-t from-blue-300/30 via-sky-200/20 to-transparent blur-[50px] rounded-full bottom-6 pointer-events-none" />
              
              {/* Floor Shadow */}
              <div className="absolute w-[82%] h-7 bg-slate-900/15 blur-lg rounded-full bottom-4 pointer-events-none" />

              {/* Floating Studio Car PNG */}
              <motion.img
                animate={shouldReduceMotion ? { y: 0 } : { y: [-4, 4, -4] }}
                transition={shouldReduceMotion ? { duration: 0 } : { duration: 5, repeat: Infinity, ease: "easeInOut" }}
                src="/assets/cars/vf7_grey.png"
                alt="VinFast VF 7"
                className="relative z-10 w-full max-w-lg lg:max-w-xl h-auto object-contain drop-shadow-[0_20px_25px_rgba(0,0,0,0.18)]"
              />

              {/* Model Tag Floating */}
              <div className="relative z-20 -mt-2 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 border border-slate-200 shadow-md">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
                <span className="text-xs font-bold text-slate-800">{t('home.heroModelTag')}</span>
              </div>
            </motion.div>

          </div>

          {/* Floating Key Metrics Island */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.5 }}
            className="mt-14 p-6 sm:p-7 rounded-2xl bg-white/90 backdrop-blur-xl border border-slate-200/90 shadow-xl shadow-slate-200/50"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              
              <div className="flex items-center gap-4 sm:justify-center">
                <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-sm">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">150.000+</div>
                  <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">{t('home.statStationsSub')}</div>
                </div>
              </div>

              <div className="flex items-center gap-4 sm:justify-center pt-4 sm:pt-0">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-sm">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">10 {t('home.yearUnit')}</div>
                  <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">{t('home.statWarrantySub')}</div>
                </div>
              </div>

              <div className="flex items-center gap-4 sm:justify-center pt-4 sm:pt-0">
                <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600 shadow-sm">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">6+</div>
                  <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">{t('home.statModelsSub')}</div>
                </div>
              </div>

            </div>
          </motion.div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          2. FEATURED CARS (Clean Luxury Showcase)
      ══════════════════════════════════════════════════════ */}
      <section className="py-24 bg-white relative border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-16 gap-6">
            <div>
              <span className="inline-block px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-3">
                {t('home.featuredBadge')}
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
                {t('home.featuredTitle')}
              </h2>
              <p className="text-slate-500 mt-3 text-sm sm:text-base max-w-xl">
                {t('home.featuredSubtitle')}
              </p>
            </div>

            <Link 
              to="/cars" 
              className="inline-flex items-center gap-2 text-xs font-extrabold text-blue-700 bg-blue-50 hover:bg-blue-600 hover:text-white border border-blue-200 px-6 py-3 rounded-full transition-all duration-200 shadow-sm"
            >
              {t('nav.allCars')} <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-[440px] rounded-3xl bg-slate-100 animate-pulse border border-slate-200" />
              ))}
            </div>
          ) : featuredCars.length === 0 ? (
            <div className="text-center py-20 bg-slate-50 rounded-3xl border border-slate-200">
              <p className="text-slate-500 text-base">{t('home.emptyFeatured')}</p>
            </div>
          ) : (
            <motion.div 
              variants={staggerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8"
            >
              {featuredCars.slice(0, 3).map((car) => {
                const img = car.colors?.[0]?.images?.[0] || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80';
                return (
                  <motion.div 
                    key={car._id}
                    variants={itemVariants}
                    className="group bg-white rounded-3xl border border-slate-200/90 shadow-md hover:shadow-2xl hover:border-blue-400 hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden"
                  >
                    {/* Car Image Preview */}
                    <div className="relative h-64 bg-gradient-to-b from-slate-50 to-slate-100 flex items-center justify-center p-6 overflow-hidden border-b border-slate-100">
                      <img 
                        src={img} 
                        alt={car.name} 
                        className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-500 ease-out drop-shadow-[0_12px_15px_rgba(0,0,0,0.12)]" 
                      />
                      
                      {car.isNewest && (
                        <span className="absolute top-4 left-4 bg-emerald-600 text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow-sm uppercase">
                          {t('home.badgeNew')}
                        </span>
                      )}
                      <span className="absolute top-4 right-4 bg-white/90 backdrop-blur-md text-blue-700 border border-blue-200 text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
                        {car.category}
                      </span>
                    </div>

                    {/* Car Info */}
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                      <div>
                        <h3 className="text-2xl font-black text-slate-900 group-hover:text-blue-700 transition-colors">{car.name}</h3>
                        <p className="text-xs text-slate-500 line-clamp-1 mt-1">{translateCarDescription(car.slug, car.description || 'Pure electric SUV with advanced Level 2 ADAS safety.', lang)}</p>
                      </div>

                      {/* Specs Row */}
                      <div className="grid grid-cols-3 gap-2 py-3 px-3 bg-slate-50 border border-slate-200/70 rounded-2xl text-center">
                        <div>
                          <p className="text-sm font-black text-slate-900">{car.seats} {t('home.seatsUnit')}</p>
                          <p className="text-[10px] text-slate-500 uppercase mt-0.5 font-semibold">{t('home.specsSeats')}</p>
                        </div>
                        <div className="border-x border-slate-200">
                          <p className="text-sm font-black text-blue-600">{car.range} km</p>
                          <p className="text-[10px] text-slate-500 uppercase mt-0.5 font-semibold">{t('home.specsRange')}</p>
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900">{car.power || 150} hp</p>
                          <p className="text-[10px] text-slate-500 uppercase mt-0.5 font-semibold">{t('home.specsPower')}</p>
                        </div>
                      </div>

                      {/* Price & CTA */}
                      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase font-bold">{t('home.fromPrice')}</p>
                          <p className="text-lg font-black text-blue-700">{vnd(car.price)}</p>
                        </div>
                        <Link 
                          to={`/cars/${car.slug}`}
                          className="px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all hover:scale-105"
                        >
                          {t('home.viewDetail')}
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          3. CORE VALUES (Light Luxury Cards)
      ══════════════════════════════════════════════════════ */}
      <section className="py-24 bg-slate-50 relative border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-3">
            <span className="inline-block px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider">
              {t('home.valuesBadge')}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
              {t('home.valuesTitle')}
            </h2>
          </div>

          <motion.div 
            variants={staggerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {values.map(({ icon: Icon, title, desc, bg }) => (
              <motion.div 
                key={title} 
                variants={itemVariants}
                className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-300 hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className={`w-14 h-14 ${bg} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-black text-slate-900 mb-2">{title}</h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          4. INSTALLMENT CALCULATOR (Clean Financial Planner)
      ══════════════════════════════════════════════════════ */}
      <section className="py-24 bg-white relative border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Info & Sliders */}
            <motion.div 
              initial={{ opacity: 0, x: -25 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6 space-y-6"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-3">
                  <Calculator className="w-3.5 h-3.5" /> {t('home.calcBadge')}
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                  {t('home.calcEasyTitle')}<br />{t('home.calcEasySub')}
                </h2>
                <p className="text-slate-600 mt-3 text-sm sm:text-base leading-relaxed">
                  {t('home.calcEasyDesc')}
                </p>
              </div>

              {/* Quick Car Pickers */}
              <div className="flex gap-2.5 flex-wrap">
                {[
                  { l: 'VF 3 — 322 tr', v: 322000000 },
                  { l: 'VF 5 — 468 tr', v: 468000000 },
                  { l: 'VF 7 — 850 tr', v: 850000000 },
                  { l: 'VF 9 — 1.56 tỷ', v: 1560000000 }
                ].map(({ l, v }) => (
                  <button 
                    key={v} 
                    onClick={() => setCarPrice(v)}
                    className={`px-4 py-2 text-xs rounded-full font-bold border transition-all duration-200 ${
                      carPrice === v 
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/25' 
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>

              {/* Sliders Box */}
              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-6">
                <div>
                  <div className="flex justify-between text-xs sm:text-sm mb-2.5">
                    <span className="text-slate-600 font-bold">{t('home.calcPrepaid')} ({prepaidPercent}%)</span>
                    <span className="font-extrabold text-blue-700 text-base">{vnd(prepaidAmount)}</span>
                  </div>
                  <input 
                    type="range" min="20" max="80" step="10" value={prepaidPercent}
                    onChange={e => setPrepaidPercent(+e.target.value)}
                    className="w-full h-2.5 bg-slate-200 rounded-full appearance-none cursor-pointer accent-blue-600" 
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs sm:text-sm mb-2.5">
                    <span className="text-slate-600 font-bold">{t('home.calcDuration')} ({loanMonths})</span>
                    <span className="font-extrabold text-slate-900 text-base">{Math.round(loanMonths / 12)} {t('home.yearUnitLower')} ({loanMonths} m)</span>
                  </div>
                  <input 
                    type="range" min="12" max="96" step="12" value={loanMonths}
                    onChange={e => setLoanMonths(+e.target.value)}
                    className="w-full h-2.5 bg-slate-200 rounded-full appearance-none cursor-pointer accent-blue-600" 
                  />
                </div>
              </div>
            </motion.div>

            {/* Right Result Card */}
            <motion.div 
              initial={{ opacity: 0, x: 25 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6 p-8 rounded-3xl bg-white border border-slate-200 shadow-2xl shadow-slate-200/60"
            >
              <h3 className="text-lg font-black text-slate-900 mb-6 uppercase tracking-wider">{t('home.calcDetailedTable')}</h3>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-[11px] text-slate-500 font-bold uppercase">{t('home.calcPrepaidAmount')}</p>
                  <p className="text-base sm:text-lg font-black text-slate-900 mt-1">{vnd(prepaidAmount)}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-[11px] text-slate-500 font-bold uppercase">{t('home.calcLoanAmount')}</p>
                  <p className="text-base sm:text-lg font-black text-slate-900 mt-1">{vnd(loanAmount)}</p>
                </div>
              </div>

              <div className="p-8 rounded-2xl bg-gradient-to-br from-[#0F3B8C] via-[#1D4ED8] to-[#0284C7] text-center text-white shadow-xl shadow-blue-600/25 mb-6">
                <p className="text-xs font-bold text-blue-100 uppercase tracking-widest mb-2">{t('home.calcMonthlyInstallment')}</p>
                <p className="text-3xl sm:text-4xl font-black tracking-tight drop-shadow-sm">{vnd(monthlyPayment)}</p>
                <p className="text-[11px] text-blue-100/80 mt-3">{t('home.calcInterestNote')}</p>
              </div>

              <Link 
                to="/installment" 
                className="w-full py-3.5 rounded-full border border-slate-300 hover:border-blue-600 hover:bg-blue-50 text-slate-800 hover:text-blue-700 font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                {t('home.calcViewSchedule')} <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          5. TESTIMONIALS (Customer Reviews)
      ══════════════════════════════════════════════════════ */}
      <section className="py-24 bg-slate-50 relative border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-16 space-y-3">
            <span className="inline-block px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider">
              {t('home.testimonialsBadge')}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
              {t('home.testimonialsTitle')}
            </h2>
          </div>
          
          <motion.div 
            variants={staggerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {testimonials.map((item, i) => (
              <motion.div 
                key={i} 
                variants={itemVariants}
                className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-300 transition-all duration-300 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex gap-1">
                    {Array.from({ length: item.stars }).map((_, s) => (
                      <Star key={s} className="w-4 h-4 text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed italic">
                    {item.text}
                  </p>
                </div>

                <div className="flex items-center gap-4 pt-6 mt-6 border-t border-slate-100">
                  <img src={item.avatar} alt={item.name} className="w-11 h-11 rounded-full object-cover border border-blue-200 shadow-sm" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{item.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════
          6. FINAL CTA BANNER
      ══════════════════════════════════════════════════════ */}
      <section className="py-20 relative overflow-hidden bg-gradient-to-r from-[#0F3B8C] via-[#1D4ED8] to-[#0284C7] text-white">
        <div className="relative max-w-4xl mx-auto px-4 text-center space-y-8 z-10">
          <motion.h2 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight drop-shadow-sm"
          >
            {t('home.ctaTitle1')}<br />
            {t('home.ctaTitle2')}
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-blue-100 text-sm sm:text-base max-w-xl mx-auto leading-relaxed"
          >
            {t('home.ctaSubtitle')}
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap justify-center gap-4 pt-2"
          >
            <Link 
              to="/cars" 
              className="px-8 py-3.5 rounded-full bg-white text-blue-800 hover:bg-blue-50 font-black text-sm shadow-xl shadow-blue-900/30 hover:scale-105 active:scale-95 transition-all duration-200 flex items-center gap-2"
            >
              {t('home.ctaPriceDeposit')} <ArrowRight className="w-4 h-4" />
            </Link>

            <Link 
              to="/test-drive" 
              className="px-8 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/30 backdrop-blur-md transition-all"
            >
              {t('home.bookTestDrive')}
            </Link>
            <Link 
              to="/showrooms" 
              className="px-8 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/30 backdrop-blur-md transition-all"
            >
              {t('home.ctaFindShowroom')}
            </Link>
          </motion.div>
        </div>
      </section>

    </div>
  );
}
