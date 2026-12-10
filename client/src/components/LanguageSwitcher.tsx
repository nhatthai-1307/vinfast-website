import React, { useState, useRef, useEffect } from 'react';
import { useLanguageStore } from '../store/useLanguageStore';
import { ChevronDown, Globe, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface LanguageSwitcherProps {
  compact?: boolean;
  className?: string;
  dropUp?: boolean;
}

export default function LanguageSwitcher({ compact = false, className = '', dropUp = false }: LanguageSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { lang, languages, setLang } = useLanguageStore();

  const currentLang = languages.find((l) => l.code === lang) || languages[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={dropdownRef} className={`relative inline-block text-left ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex items-center gap-1.5 rounded-full border transition-all duration-200 ${
          compact
            ? 'px-2.5 py-1.5 text-xs bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
            : 'px-3 py-1.5 text-xs font-bold bg-white/90 hover:bg-white border-slate-200 hover:border-blue-400 text-slate-800 shadow-sm'
        }`}
        title="Đổi ngôn ngữ / Select Language"
      >
        <span className="text-sm leading-none">{currentLang.flag}</span>
        <span className="font-semibold uppercase tracking-wider">{currentLang.code}</span>
        <ChevronDown
          className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-blue-600' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: dropUp ? 10 : -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: dropUp ? 8 : -8, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className={`absolute right-0 z-50 w-52 bg-white rounded-2xl border border-slate-200 shadow-2xl p-1.5 ${
              dropUp ? 'bottom-full mb-2' : 'top-full mt-2'
            }`}
          >
            <div className="px-3 py-2 border-b border-slate-100 text-[10px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-blue-600" />
              <span>Ngôn ngữ / Language</span>
            </div>

            <div className="py-1 space-y-0.5">
              {languages.map((l) => {
                const isActive = l.code === lang;
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => {
                      setLang(l.code);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200/60'
                        : 'text-slate-700 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-base leading-none">{l.flag}</span>
                      <div className="text-left">
                        <span className="block leading-tight">{l.nativeName}</span>
                        <span className="text-[10px] text-slate-400 leading-none">{l.name}</span>
                      </div>
                    </div>
                    {isActive && <Check className="w-4 h-4 text-blue-600 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
