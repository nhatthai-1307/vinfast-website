import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, ArrowUpDown, Zap, X, BarChart3, ChevronDown, Battery, Timer, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { toast } from 'react-toastify';
import { useCompareStore } from '../store/useCompareStore';
import { useLanguageStore } from '../store/useLanguageStore';

export default function CarsList() {
  const { t } = useLanguageStore();
  const [cars, setCars] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]       = useState('');
  const [category, setCategory]   = useState('');
  const [seats, setSeats]         = useState('');
  const [minPrice, setMinPrice]   = useState('');
  const [maxPrice, setMaxPrice]   = useState('');
  const [sortBy, setSortBy]       = useState('name');
  
  const addCarToCompare = useCompareStore((state) => state.addCar);

  const fetchCars = async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      if (search)   p.append('search', search);
      if (category) p.append('category', category);
      if (seats)    p.append('seats', seats);
      if (minPrice) p.append('minPrice', minPrice);
      if (maxPrice) p.append('maxPrice', maxPrice);
      if (sortBy)   p.append('sortBy', sortBy);
      const res = await api.get(`/cars?${p.toString()}`);
      setCars(res.data.cars);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCars(); }, [category, seats, minPrice, maxPrice, sortBy]);

  const handleSearchSubmit = (e: React.FormEvent) => { e.preventDefault(); fetchCars(); };
  
  const handleClearFilters = () => { 
    setSearch(''); setCategory(''); setSeats(''); setMinPrice(''); setMaxPrice(''); setSortBy('name'); 
  };

  const handleCompare = (car: any, e: React.MouseEvent) => {
    e.preventDefault();
    const success = addCarToCompare(car);
    if (success) {
      toast.success(`Đã thêm ${car.name} vào danh sách so sánh`);
    } else {
      toast.warning('Danh sách so sánh đầy (Tối đa 3 xe). Hãy dọn bớt xe cũ.');
    }
  };

  const vnd = (v: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(v);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  return (
    <div className="min-h-screen bg-vinfast-carbon-950 text-white">
      {/* Dark Hero Section for CarsList */}
      <div className="relative pt-24 pb-16 px-4 overflow-hidden bg-vinfast-carbon-950">
        {/* Background gradient effects */}
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] bg-cyan-500/20 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />
        
        <div className="max-w-7xl mx-auto relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-block py-1 px-3 rounded-full bg-blue-900/40 border border-blue-500/30 text-cyan-400 text-xs font-bold uppercase tracking-widest mb-4">
              {t('cars.badge')}
            </span>
            <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300 tracking-tight mb-4">
              {t('cars.title')}
            </h1>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">
              {t('cars.subtitle')}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Sticky Filter Bar */}
      <div className="sticky top-16 z-40 bg-white/90 backdrop-blur-lg border-y border-gray-200 shadow-sm transition-all text-gray-800">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            
            {/* Search Input */}
            <form onSubmit={handleSearchSubmit} className="w-full md:w-80 relative group">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
              </div>
              <input
                type="text"
                placeholder={t('cars.searchPlaceholder')}
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full bg-gray-100/50 border border-gray-200 text-gray-900 text-sm rounded-2xl focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 block pl-12 pr-4 py-3 transition-all outline-none shadow-inner"
              />
            </form>

            {/* Filter Pills - scrollable on mobile */}
            <div className="flex-1 w-full overflow-x-auto hide-scrollbar flex items-center gap-3 pb-2 md:pb-0 md:flex-wrap">
              <div className="flex items-center gap-2 min-w-max">
                <span className="text-xs font-bold text-gray-500 uppercase mr-2">{t('cars.segment')}</span>
                {['', 'Mini', 'A-SUV', 'B-SUV', 'C-SUV', 'D-SUV', 'E-SUV'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      category === cat 
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {cat === '' ? t('cars.all') : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions: Sort & Clear */}
            <div className="flex items-center gap-4 min-w-max">
              <div className="relative group glass-panel rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm">
                <select 
                  value={sortBy} 
                  onChange={e => setSortBy(e.target.value)}
                  className="appearance-none bg-transparent pl-4 pr-10 py-2.5 text-sm font-bold text-gray-700 outline-none cursor-pointer w-full"
                >
                  <option value="name">{t('cars.sortName')}</option>
                  <option value="price-asc">{t('cars.sortPriceAsc')}</option>
                  <option value="price-desc">{t('cars.sortPriceDesc')}</option>
                  <option value="newest">{t('cars.sortNewest')}</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
              
              {(search || category || seats || minPrice || maxPrice || sortBy !== 'name') && (
                <button 
                  onClick={handleClearFilters}
                  className="text-sm font-bold text-gray-500 hover:text-red-500 transition-colors flex items-center gap-1"
                >
                  <X className="w-4 h-4" /> {t('cars.clearFilters')}
                </button>
              )}
            </div>
            
          </div>
        </div>
      </div>

      {/* Main Content Area - Light Background */}
      <div className="bg-gray-50 text-gray-900 min-h-screen pt-12 pb-24">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">{t('cars.results')}</h2>
              <p className="text-gray-500 mt-1">{t('cars.found')} <span className="font-bold text-blue-600">{loading ? '...' : cars.length}</span> {t('cars.modelsMatching')}</p>
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {[1,2,3,4,5,6,7,8].map(i => (
                <div key={i} className="bg-white rounded-3xl h-[480px] overflow-hidden border border-gray-100 shadow-sm">
                  <div className="h-[220px] bg-gray-200 animate-pulse" />
                  <div className="p-6 space-y-4">
                    <div className="h-6 bg-gray-200 rounded animate-pulse w-3/4" />
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-1/3" />
                    <div className="h-8 bg-gray-200 rounded animate-pulse w-1/2 mt-4" />
                    <div className="flex gap-2 mt-6">
                      <div className="h-10 bg-gray-200 rounded animate-pulse flex-1" />
                      <div className="h-10 bg-gray-200 rounded animate-pulse flex-1" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : cars.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
              <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                <Zap className="w-10 h-10 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{t('cars.empty')}</h3>
              <p className="text-gray-500 max-w-md text-center mb-6">{t('cars.emptyDesc')}</p>
              <button onClick={handleClearFilters} className="btn-electric py-3 px-8 rounded-xl font-bold">
                {t('cars.clearFilters')}
              </button>
            </div>
          ) : (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-50px" }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
            >
              {cars.map(car => {
                const img = car.colors?.[0]?.images?.[0] || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80';
                
                return (
                  <motion.div key={car._id} variants={itemVariants}
                    className="group bg-white rounded-3xl border border-transparent hover:border-blue-500/20 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col relative"
                  >
                    {/* Image Header */}
                    <div className="relative aspect-[16/10] overflow-hidden bg-gray-100 rounded-t-3xl">
                      <img src={img} alt={car.name} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out" />
                      <div className="absolute inset-0 bg-gradient-to-t from-gray-900/40 via-transparent to-transparent opacity-60" />
                      
                      {/* Badges */}
                      <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
                        {car.isNewest && (
                          <span className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-[10px] font-black px-3 py-1.5 rounded-full shadow-lg shadow-blue-500/30 tracking-widest uppercase">
                            {t('home.badgeNew')}
                          </span>
                        )}
                        {car.status === 'upcoming' && (
                          <span className="bg-amber-500 text-white text-[10px] font-black px-3 py-1.5 rounded-full shadow-lg tracking-widest uppercase">
                            UPCOMING
                          </span>
                        )}
                      </div>

                      {/* Compare Button */}
                      <button 
                        onClick={(e) => handleCompare(car, e)}
                        title={t('cars.btnCompare')}
                        className="absolute top-4 left-4 w-9 h-9 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-gray-600 hover:text-blue-600 hover:bg-white shadow-sm transition-colors z-10"
                      >
                        <BarChart3 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Body */}
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="mb-4">
                        <h3 className="text-2xl font-black text-gray-900 group-hover:text-blue-600 transition-colors">{car.name}</h3>
                        <p className="text-sm text-blue-600 font-bold uppercase tracking-wider mt-1">{car.category} SUV</p>
                      </div>

                      {/* Stats Grid */}
                      <div className="grid grid-cols-3 gap-2 mb-6">
                        <div className="bg-gray-50 rounded-xl p-2.5 flex flex-col items-center justify-center text-center">
                          <Activity className="w-4 h-4 text-gray-400 mb-1" />
                          <p className="text-[10px] text-gray-500 uppercase font-bold">{t('home.specsRange')}</p>
                          <p className="text-xs font-black text-gray-900">{car.range} km</p>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-2.5 flex flex-col items-center justify-center text-center">
                          <Battery className="w-4 h-4 text-gray-400 mb-1" />
                          <p className="text-[10px] text-gray-500 uppercase font-bold">{t('cars.battery')}</p>
                          <p className="text-xs font-black text-gray-900">{car.specs?.batteryCapacity || 'N/A'}</p>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-2.5 flex flex-col items-center justify-center text-center">
                          <Timer className="w-4 h-4 text-gray-400 mb-1" />
                          <p className="text-[10px] text-gray-500 uppercase font-bold">10-70%</p>
                          <p className="text-xs font-black text-gray-900">{car.specs?.chargingTime?.split(' ')[0] || 'N/A'}</p>
                        </div>
                      </div>

                      <div className="mt-auto">
                        <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">{t('home.fromPrice')}</p>
                        <p className="text-2xl font-black text-blue-700 mb-6">{vnd(car.price)}</p>
                        
                        <div className="flex gap-3">
                          <Link to={`/cars/${car.slug}`}
                            className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white text-center text-sm font-bold py-3 rounded-xl shadow-md shadow-blue-500/25 transition-all group-hover:scale-[1.02]">
                            {t('cars.btnDetail')}
                          </Link>
                          <button 
                            onClick={(e) => handleCompare(car, e)}
                            className="px-4 py-3 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold text-sm rounded-xl transition-colors border border-gray-200">
                            {t('cars.btnCompare')}
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
