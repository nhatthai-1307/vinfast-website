import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Youtube, MapPin, Phone, Mail, Zap, ArrowRight, Instagram } from 'lucide-react';
import { motion } from 'framer-motion';
import LanguageSwitcher from './LanguageSwitcher';
import { useLanguageStore } from '../store/useLanguageStore';

export default function Footer() {
  const year = new Date().getFullYear();
  const { t } = useLanguageStore();

  return (
    <footer className="relative bg-gradient-to-b from-white via-[#F8FAFC] to-[#EFF6FF] text-slate-600 pt-16 pb-10 border-t border-slate-200/80 overflow-hidden">
      {/* Subtle Ambient Light Glows */}
      <div className="absolute -top-24 left-1/4 w-96 h-96 bg-blue-400/10 rounded-full blur-[110px] pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-sky-400/10 rounded-full blur-[110px] pointer-events-none"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10">

        {/* Newsletter Modern Banner */}
        <div className="mb-14 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#0F3B8C] via-blue-600 to-sky-500 text-white shadow-xl shadow-blue-600/15 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center lg:text-left">
            <span className="inline-block px-3 py-0.5 rounded-full bg-white/15 backdrop-blur-md text-[10px] font-extrabold uppercase tracking-widest">
              VinFast Newsletter
            </span>
            <h4 className="text-xl sm:text-2xl font-black tracking-tight">{t('footer.newsletter')}</h4>
            <p className="text-blue-100 text-xs sm:text-sm">{t('footer.newsletterDesc')}</p>
          </div>
          <div className="w-full lg:w-auto flex flex-col sm:flex-row gap-2.5">
            <input 
              type="email" 
              placeholder={t('footer.newsletterPlaceholder')} 
              className="px-5 py-3.5 bg-white text-slate-900 placeholder-slate-400 rounded-2xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-white/60 transition-all min-w-[260px] shadow-sm"
            />
            <button className="px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold uppercase tracking-wider rounded-2xl transition-all shadow-md whitespace-nowrap">
              {t('footer.newsletterBtn')}
            </button>
          </div>
        </div>

        {/* Main footer grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 mb-12">
          
          {/* Brand - Span 4 */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-11 h-11 bg-gradient-to-tr from-[#0F3B8C] via-blue-600 to-sky-400 rounded-2xl flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <Zap className="w-5 h-5 text-white fill-white" />
              </div>
              <div className="leading-none">
                <div className="text-2xl font-black text-slate-900 tracking-tight">VINFAST</div>
                <div className="text-[10px] text-blue-600 font-extrabold tracking-[0.22em] mt-1">ELECTRIC AUTO</div>
              </div>
            </Link>
            <p className="text-sm text-slate-500 leading-relaxed">
              {t('footer.brandDesc')}
            </p>
            <div className="flex gap-3 pt-1">
              {[
                { icon: Facebook, href: '#' },
                { icon: Twitter, href: '#' },
                { icon: Youtube, href: '#' },
                { icon: Instagram, href: '#' },
              ].map((Social, i) => (
                <a
                  key={i}
                  href={Social.href}
                  className="w-10 h-10 bg-white hover:bg-blue-600 border border-slate-200/80 hover:border-blue-600 rounded-xl flex items-center justify-center transition-all hover:-translate-y-0.5 shadow-2xs hover:shadow-md hover:shadow-blue-500/20 group"
                >
                  <Social.icon className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                </a>
              ))}
            </div>
          </div>

          {/* Dòng xe - Span 2 */}
          <div className="lg:col-span-2">
            <h4 className="text-slate-900 font-extrabold text-xs mb-5 uppercase tracking-widest">{t('footer.cars')}</h4>
            <ul className="space-y-3 text-sm font-medium">
              {[
                { name: 'VF 3 — Mini EV', path: '/cars/vf-3' },
                { name: 'VF 5 Plus — A-SUV', path: '/cars/vf-5' },
                { name: 'VF 6 — B-SUV', path: '/cars/vf-6' },
                { name: 'VF 7 — C-SUV', path: '/cars/vf-7' },
                { name: 'VF 8 — D-SUV', path: '/cars/vf-8' },
                { name: 'VF 9 — E-SUV', path: '/cars/vf-9' },
              ].map((item) => (
                <li key={item.name}>
                  <Link to={item.path} className="text-slate-500 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-blue-600 transition-colors"></span>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Dịch vụ - Span 3 */}
          <div className="lg:col-span-3">
            <h4 className="text-slate-900 font-extrabold text-xs mb-5 uppercase tracking-widest">{t('footer.services')}</h4>
            <ul className="space-y-3 text-sm font-medium">
              {[
                { name: t('nav.installment'), path: '/installment' },
                { name: t('nav.compare'), path: '/compare' },
                { name: t('nav.showrooms'), path: '/showrooms' },
                { name: t('home.bookTestDrive'), path: '/test-drive' },
                { name: t('nav.rental'), path: '/rental' },
              ].map((item) => (
                <li key={item.name}>
                  <Link to={item.path} className="text-slate-500 hover:text-blue-600 transition-colors flex items-center gap-2 group">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-blue-600 transition-colors"></span>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact - Span 3 */}
          <div className="lg:col-span-3">
            <h4 className="text-slate-900 font-extrabold text-xs mb-5 uppercase tracking-widest">{t('footer.contact')}</h4>
            <ul className="space-y-4 text-sm font-medium">
              <li className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-slate-500 leading-relaxed text-xs">Khu Đô Thị Sinh Thái Vinhomes Ocean Park, Gia Lâm, Hà Nội</span>
              </li>
              <li className="flex items-center gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-slate-500 text-xs">Hotline: <a href="tel:1900232389" className="text-slate-900 font-extrabold hover:text-blue-600 transition-colors">1900 23 23 89</a></span>
              </li>
              <li className="flex items-center gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-4 h-4 text-blue-600" />
                </div>
                <a href="mailto:support@vinfastauto.com" className="text-slate-500 hover:text-blue-600 transition-colors text-xs">support@vinfastauto.com</a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-200/80 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-medium">
          <p>© {year} VinFast Auto. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <a href="#" className="hover:text-blue-600 transition-colors">{t('footer.privacy')}</a>
            <a href="#" className="hover:text-blue-600 transition-colors">{t('footer.terms')}</a>
            <a href="#" className="hover:text-blue-600 transition-colors">{t('footer.batteryPolicy')}</a>
            <LanguageSwitcher dropUp />
          </div>
        </div>
      </div>
    </footer>
  );
}
