import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Heart, X, Car, Battery, Users, Zap, ArrowRight, ShieldCheck } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';

export default function Wishlist() {
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const { t } = useLanguageStore();

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      const res = await api.get('/cars/favorites');
      const list = res.data.cars || res.data.data || [];
      setFavorites(Array.isArray(list) ? list : []);
    } catch (error) {
      console.error(error);
      toast.error('Không thể tải danh sách xe yêu thích');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchFavorites();
    } else {
      setLoading(false);
    }
  }, [user]);

  const removeFavorite = async (carId: string) => {
    try {
      await api.post(`/cars/${carId}/favorite`);
      setFavorites((prev) => prev.filter((car) => car._id !== carId));
      toast.success('Đã bỏ lưu xe yêu thích');
    } catch (error) {
      console.error(error);
      toast.error('Có lỗi xảy ra khi cập nhật');
    }
  };

  const vnd = (v: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(v);

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-16 flex items-center justify-center">
        <div className="text-center p-8 bg-white rounded-3xl border border-slate-200 shadow-xl max-w-md w-full mx-4">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4 border border-rose-100">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">{t('wishlist.loginTitle')}</h2>
          <p className="text-slate-500 text-sm mb-6">{t('wishlist.loginDesc')}</p>
          <Link to="/login" className="btn-primary w-full py-3 rounded-full text-sm font-bold shadow-lg shadow-blue-500/25">
            {t('wishlist.loginBtn')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-12 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-8 border-b border-slate-200 mb-10 gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shadow-sm">
                <Heart className="w-5 h-5 fill-rose-600" />
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">{t('wishlist.title')}</h1>
            </div>
            <p className="text-slate-500 text-sm mt-1">{t('wishlist.subtitle')}</p>
          </div>

          <Link 
            to="/cars" 
            className="inline-flex items-center gap-2 text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-600 hover:text-white px-5 py-2.5 rounded-full transition-all"
          >
            {t('wishlist.exploreMore')} →
          </Link>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center items-center py-24">
            <div className="animate-spin w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full"></div>
          </div>
        ) : favorites.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center shadow-md border border-slate-200/80 max-w-2xl mx-auto">
            <div className="w-20 h-20 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center mx-auto mb-4 text-slate-300">
              <Heart className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-black text-slate-800 mb-2">{t('wishlist.emptyTitle')}</h2>
            <p className="text-slate-500 text-sm max-w-md mx-auto mb-8 leading-relaxed">
              {t('wishlist.emptyDesc')}
            </p>
            <Link 
              to="/cars" 
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#0F3B8C] to-blue-600 hover:from-blue-700 hover:to-blue-500 text-white px-8 py-3.5 rounded-full font-bold text-sm shadow-lg shadow-blue-500/25 transition-all hover:scale-105"
            >
              {t('wishlist.exploreNow')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {favorites.map((car, index) => {
              const imageSrc = car.colors?.[0]?.images?.[0] || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80';
              const priceNumber = typeof car.price === 'number' ? car.price : (car.price?.base || 0);

              return (
                <motion.div
                  key={car._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: index * 0.08 }}
                  className="bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all border border-slate-200/90 relative group flex flex-col justify-between"
                >
                  {/* Remove Button */}
                  <button
                    onClick={() => removeFavorite(car._id)}
                    title="Bỏ yêu thích"
                    className="absolute top-4 right-4 z-10 w-9 h-9 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition-colors shadow-sm"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  
                  {/* Image Container */}
                  <Link to={`/cars/${car.slug}`} className="block relative h-60 bg-gradient-to-b from-slate-50 to-slate-100 overflow-hidden p-6 border-b border-slate-100 flex items-center justify-center">
                    <img
                      src={imageSrc}
                      alt={car.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 drop-shadow-[0_12px_15px_rgba(0,0,0,0.12)]"
                    />
                    <div className="absolute top-4 left-4 bg-blue-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                      {car.category || car.type || 'SUV'}
                    </div>
                  </Link>

                  {/* Body Content */}
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                    <div>
                      <Link to={`/cars/${car.slug}`}>
                        <h3 className="text-2xl font-black text-slate-900 group-hover:text-blue-700 transition-colors mb-1">
                          {car.name}
                        </h3>
                      </Link>
                      <div className="text-blue-700 font-black text-xl">
                        {vnd(priceNumber)}
                      </div>
                    </div>

                    {/* Specs Row */}
                    <div className="grid grid-cols-3 gap-2 py-3 px-3 bg-slate-50 border border-slate-200/70 rounded-2xl text-center">
                      <div className="flex flex-col items-center">
                        <div className="text-sm font-black text-slate-900">{car.seats || car.specs?.seats || 5} {t('home.seatsUnit')}</div>
                        <div className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">{t('detail.seatsLabel')}</div>
                      </div>
                      <div className="flex flex-col items-center border-x border-slate-200">
                        <div className="text-sm font-black text-blue-600">{car.range || car.specs?.range || 300} km</div>
                        <div className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">{t('detail.rangeLabel')}</div>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="text-sm font-black text-slate-900">{car.power || car.specs?.maxPower || 150} hp</div>
                        <div className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">{t('detail.powerLabel')}</div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3 pt-2">
                      <Link
                        to={`/cars/${car.slug}`}
                        className="flex-1 py-3 text-center rounded-full bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-800 hover:to-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02]"
                      >
                        {t('home.viewDetails')}
                      </Link>
                      <Link
                        to={`/booking?carId=${car._id}`}
                        className="px-5 py-3 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 font-bold text-xs transition-all"
                      >
                        {t('wishlist.reserve')}
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
