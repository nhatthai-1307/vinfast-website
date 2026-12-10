import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useCompareStore } from '../store/useCompareStore';
import { useLanguageStore } from '../store/useLanguageStore';
import LanguageSwitcher from './LanguageSwitcher';
import { Car, User, LogOut, Menu, X, BarChart3, Shield, ChevronDown, Zap, Heart } from 'lucide-react';
import { toast } from 'react-toastify';
import NotificationBell from './NotificationBell';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const [isOpen, setIsOpen]           = useState(false);
  const [scrolled, setScrolled]       = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [carsOpen, setCarsOpen]       = useState(false);

  const carsRef    = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const { user, logout } = useAuthStore();
  const { comparedCars } = useCompareStore();
  const { t }            = useLanguageStore();
  const location         = useLocation();
  const navigate         = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 15);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setCarsOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (carsRef.current    && !carsRef.current.contains(e.target as Node))    setCarsOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
    toast.success(t('nav.logoutSuccess'));
    navigate('/');
  };

  const navLinks = [
    { name: t('nav.compare'),     path: '/compare' },
    { name: t('nav.testDrive'),   path: '/test-drive' },
    { name: t('nav.rental'),      path: '/rental', isNew: true },
    { name: t('nav.showrooms'),   path: '/showrooms' },
    { name: t('nav.news'),        path: '/news' },
  ];

  const carMenu = [
    { name: 'VF 3', slug: 'vf-3', label: 'Mini EV', price: `${t('nav.fromPrefix')} 322 ${t('nav.millionShort')}`, color: 'bg-sky-50 text-sky-700 border border-sky-200' },
    { name: 'VF 5', slug: 'vf-5', label: 'A-SUV',   price: `${t('nav.fromPrefix')} 468 ${t('nav.millionShort')}`, color: 'bg-blue-50 text-blue-700 border border-blue-200' },
    { name: 'VF 6', slug: 'vf-6', label: 'B-SUV',   price: `${t('nav.fromPrefix')} 675 ${t('nav.millionShort')}`, color: 'bg-teal-50 text-teal-700 border border-teal-200' },
    { name: 'VF 7', slug: 'vf-7', label: 'C-SUV',   price: `${t('nav.fromPrefix')} 850 ${t('nav.millionShort')}`, color: 'bg-indigo-50 text-indigo-700 border border-indigo-200' },
    { name: 'VF 8', slug: 'vf-8', label: 'D-SUV',   price: `${t('nav.fromPrefix')} 1.09 ${t('nav.billionShort')}`, color: 'bg-amber-50 text-amber-700 border border-amber-200' },
    { name: 'VF 9', slug: 'vf-9', label: 'E-SUV',   price: `${t('nav.fromPrefix')} 1.56 ${t('nav.billionShort')}`, color: 'bg-purple-50 text-purple-700 border border-purple-200' },
  ];

  const active = (path: string) => location.pathname === path;

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ease-out ${
          scrolled
            ? 'bg-white/90 backdrop-blur-2xl border-b border-slate-200/80 shadow-[0_8px_30px_rgb(15,23,42,0.04)] py-2.5'
            : 'bg-white/85 backdrop-blur-xl border-b border-slate-200/60 py-3.5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-12">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 flex-shrink-0 group">
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="w-10 h-10 bg-gradient-to-tr from-[#0F3B8C] via-[#1A56DB] to-[#00A8B5] rounded-xl flex items-center justify-center shadow-md shadow-blue-500/20"
              >
                <Zap className="w-5 h-5 text-white fill-white" />
              </motion.div>
              <div className="leading-tight">
                <span className="block text-xl font-black tracking-widest text-slate-900 group-hover:text-blue-700 transition-colors">
                  VINFAST
                </span>
                <span className="block text-[9px] text-blue-600 font-bold tracking-[0.25em] uppercase">
                  PREMIUM EV
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-1.5 xl:gap-3">

              {/* Dòng xe dropdown */}
              <div ref={carsRef} className="relative">
                <button
                  onClick={() => { setCarsOpen(o => !o); setProfileOpen(false); }}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold transition-all duration-200 ${
                    active('/cars') || location.pathname.startsWith('/cars/')
                      ? 'text-blue-700 bg-blue-50 border border-blue-200 shadow-sm'
                      : 'text-slate-700 hover:text-blue-600 hover:bg-slate-100/80'
                  }`}
                >
                  <Car className="w-4 h-4 text-blue-600" />
                  {t('nav.cars')}
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${carsOpen ? 'rotate-180 text-blue-600' : ''}`} />
                </button>

                <AnimatePresence>
                  {carsOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: 12, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="absolute top-full left-0 mt-3 w-[500px] bg-white rounded-2xl border border-slate-200 shadow-2xl p-5 z-50"
                    >
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                          {t('nav.ecosystem')}
                        </span>
                        <Link 
                          to="/cars" 
                          onClick={() => setCarsOpen(false)}
                          className="text-xs text-blue-600 hover:underline font-bold flex items-center gap-1"
                        >
                          {t('nav.allCars')} →
                        </Link>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        {carMenu.map((item) => (
                          <Link
                            key={item.name}
                            to={`/cars/${item.slug}`}
                            onClick={() => setCarsOpen(false)}
                            className="flex flex-col gap-1.5 p-3 rounded-xl bg-slate-50/70 hover:bg-blue-50/80 border border-slate-200/60 hover:border-blue-300 transition-all duration-200 group"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-base font-extrabold text-slate-900 group-hover:text-blue-700 transition-colors">{item.name}</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.color}`}>{item.label}</span>
                            </div>
                            <span className="text-xs text-slate-500 font-medium">{item.price}</span>
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Standard Nav Links */}
              {navLinks.map((link) => {
                const isActive = active(link.path);
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`relative flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold transition-all duration-200 ${
                      isActive
                        ? 'text-blue-700 bg-blue-50 border border-blue-200 shadow-sm'
                        : 'text-slate-700 hover:text-blue-600 hover:bg-slate-100/80'
                    }`}
                  >
                    {link.name}
                    {link.isNew && (
                      <span className="bg-blue-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-sm">
                        {t('nav.newBadge')}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Right side Actions */}
            <div className="hidden lg:flex items-center gap-2 xl:gap-3">
              {/* Language Switcher */}
              <LanguageSwitcher />

              {/* Compare Button */}
              <Link 
                to="/compare" 
                title={t('nav.compare')}
                className="relative p-2.5 rounded-full text-slate-600 hover:text-blue-600 hover:bg-slate-100 transition-all"
              >
                <BarChart3 className="w-4 h-4" />
                {comparedCars.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-blue-600 text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-sm">
                    {comparedCars.length}
                  </span>
                )}
              </Link>

              {user && (
                <>
                  <Link 
                    to="/wishlist" 
                    title={t('nav.wishlist')}
                    className="p-2.5 rounded-full text-slate-600 hover:text-rose-600 hover:bg-slate-100 transition-all"
                  >
                    <Heart className="w-4 h-4" />
                  </Link>
                  <NotificationBell />
                </>
              )}

              {/* User Profile or Auth Buttons */}
              {user ? (
                <div ref={profileRef} className="relative ml-1">
                  <button
                    onClick={() => { setProfileOpen(o => !o); setCarsOpen(false); }}
                    className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200/80 border border-slate-200 transition-all"
                  >
                    <img
                      src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=103F91&color=fff&bold=true`}
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover border border-blue-500/40"
                    />
                    <span className="text-xs font-bold text-slate-800 max-w-[90px] truncate">{user.name}</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-300 ${profileOpen ? 'rotate-180 text-blue-600' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div 
                        initial={{ opacity: 0, y: 12, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.18 }}
                        className="absolute right-0 top-full mt-3 w-64 bg-white rounded-2xl border border-slate-200 shadow-2xl p-2 z-50"
                      >
                        <div className="px-4 py-3 mb-2 bg-slate-50 border border-slate-100 rounded-xl">
                          <div className="text-sm font-bold text-slate-900">{user.name}</div>
                          <div className="text-xs text-slate-500 truncate mt-0.5">{user.email}</div>
                          <span className="inline-block mt-2 bg-blue-100 text-blue-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                            {user.role}
                          </span>
                        </div>

                        {(user.role === 'admin' || user.role === 'staff') && (
                          <Link 
                            to="/admin" 
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-3 px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:text-blue-700 hover:bg-blue-50 rounded-xl transition-colors"
                          >
                            <Shield className="w-4 h-4 text-blue-600" /> {t('nav.admin')}
                          </Link>
                        )}
                        <Link 
                          to="/profile" 
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:text-blue-700 hover:bg-blue-50 rounded-xl transition-colors"
                        >
                          <User className="w-4 h-4 text-slate-500" /> {t('nav.profile')}
                        </Link>
                        <button 
                          onClick={handleLogout}
                          className="flex items-center gap-3 w-full px-3.5 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors mt-1 border-t border-slate-100 pt-2"
                        >
                          <LogOut className="w-4 h-4" /> {t('nav.logout')}
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex items-center gap-2 ml-1">
                  <Link 
                    to="/login" 
                    className="px-4 py-2 text-xs font-bold text-slate-700 hover:text-blue-700 rounded-full hover:bg-slate-100 transition-all"
                  >
                    {t('nav.login')}
                  </Link>
                  <Link 
                    to="/register" 
                    className="px-5 py-2 text-xs font-extrabold bg-gradient-to-r from-[#0F3B8C] to-blue-600 hover:from-blue-700 hover:to-blue-500 text-white rounded-full shadow-md shadow-blue-500/25 transition-all hover:scale-[1.02]"
                  >
                    {t('nav.register')}
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu & Language Button */}
            <div className="lg:hidden flex items-center gap-2">
              <LanguageSwitcher compact />
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="Toggle menu"
              >
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile menu dropdown */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-white border-b border-slate-200 px-4 pt-4 pb-6 space-y-3 shadow-xl"
            >
              <div className="space-y-1">
                <Link
                  to="/cars"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-bold text-slate-800 hover:bg-slate-50"
                >
                  <span className="flex items-center gap-2"><Car className="w-4 h-4 text-blue-600" /> {t('nav.cars')}</span>
                  <span className="text-xs text-blue-600 font-bold">{t('nav.allCars')} →</span>
                </Link>

                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className={`block px-4 py-2.5 rounded-xl text-sm font-bold ${
                      active(link.path)
                        ? 'text-blue-700 bg-blue-50'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {link.name}
                  </Link>
                ))}
              </div>

              <div className="border-t border-slate-200 pt-4 flex flex-col gap-2">
                {user ? (
                  <>
                    <div className="flex items-center gap-3 px-3 py-2 bg-slate-50 rounded-xl border border-slate-100">
                      <img
                        src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=103F91&color=fff&bold=true`}
                        alt={user.name}
                        className="w-8 h-8 rounded-full object-cover border border-blue-400"
                      />
                      <div className="text-xs">
                        <div className="font-bold text-slate-900">{user.name}</div>
                        <div className="text-slate-500 truncate">{user.email}</div>
                      </div>
                    </div>
                    {(user.role === 'admin' || user.role === 'staff') && (
                      <Link to="/admin" onClick={() => setIsOpen(false)} className="px-4 py-2 text-sm font-bold text-blue-600">
                        {t('nav.admin')}
                      </Link>
                    )}
                    <Link to="/profile" onClick={() => setIsOpen(false)} className="px-4 py-2 text-sm font-bold text-slate-700">
                      {t('nav.profile')}
                    </Link>
                    <button onClick={handleLogout} className="text-left px-4 py-2 text-sm font-bold text-rose-600">
                      {t('nav.logout')}
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <Link
                      to="/login"
                      onClick={() => setIsOpen(false)}
                      className="text-center py-2.5 text-xs font-bold text-slate-700 border border-slate-200 bg-white rounded-xl"
                    >
                      {t('nav.login')}
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setIsOpen(false)}
                      className="text-center py-2.5 text-xs font-extrabold bg-blue-600 text-white rounded-xl shadow-md"
                    >
                      {t('nav.register')}
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
}
