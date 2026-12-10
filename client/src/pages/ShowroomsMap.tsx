import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Search, Phone, Clock, BatteryCharging,
  Navigation, ExternalLink, X, Locate, Zap, AlertCircle, CheckCircle2
} from 'lucide-react';
import api from '../services/api';
import { useLanguageStore } from '../store/useLanguageStore';

// ============================================================
// Haversine formula – tính khoảng cách (km) giữa 2 tọa độ GPS
// ============================================================
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

interface IShowroom {
  _id: string;
  name: string;
  type: 'showroom' | 'charging-station';
  address: string;
  city: string;
  phone: string;
  lat: number;
  lng: number;
  openHours: string;
  services: string[];
  chargingPorts?: number;
  isActive: boolean;
  distanceKm?: number;
}

// ============================================================
// Main Component
// ============================================================
export default function ShowroomsMap() {
  const { t } = useLanguageStore();
  const [locationsData, setLocationsData] = useState<IShowroom[]>([]);
  const [loading, setLoading] = useState(true);

  const [filterType, setFilterType] = useState<'all' | 'showroom' | 'charging-station'>('all');
  const [filterCity, setFilterCity] = useState('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');
  const [selected, setSelected] = useState<IShowroom | null>(null);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [nearestCharger, setNearestCharger] = useState<IShowroom | null>(null);
  const [showNearestBanner, setShowNearestBanner] = useState(false);

  useEffect(() => {
    const fetchShowrooms = async () => {
      try {
        const { data } = await api.get('/showrooms');
        setLocationsData(data);
        if (data.length > 0) {
          // Select default based on TP.HCM if exists, otherwise first
          const defaultLoc = data.find((l: IShowroom) => l.city === 'TP.HCM') || data[0];
          setSelected(defaultLoc);
          if (defaultLoc.city) {
            setFilterCity(defaultLoc.city);
          }
        }
      } catch (err) {
        console.error('Error fetching showrooms', err);
      } finally {
        setLoading(false);
      }
    };
    fetchShowrooms();
  }, []);

  const cities = ['Tất cả', ...Array.from(new Set(locationsData.map(l => l.city)))];

  // Attach distance if user pos known
  const withDistance = (loc: IShowroom): IShowroom =>
    userPos
      ? { ...loc, distanceKm: haversineKm(userPos.lat, userPos.lng, loc.lat, loc.lng) }
      : loc;

  const filtered: IShowroom[] = locationsData
    .map(withDistance)
    .filter(loc => {
      const matchType = filterType === 'all' || loc.type === filterType;
      const matchCity = filterCity === 'Tất cả' || loc.city === filterCity;
      const matchSearch =
        loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        loc.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        loc.city.toLowerCase().includes(searchQuery.toLowerCase());
      return matchType && matchCity && matchSearch;
    })
    .sort((a, b) =>
      userPos && a.distanceKm !== undefined && b.distanceKm !== undefined
        ? a.distanceKm - b.distanceKm
        : 0
    );

  // ---- Find nearest CHARGER using browser GPS ----
  const findNearestCharger = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsError('Trình duyệt không hỗ trợ định vị GPS.');
      return;
    }
    setGpsLoading(true);
    setGpsError('');
    setShowNearestBanner(false);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserPos({ lat: latitude, lng: longitude });

        // Find nearest charger
        const chargers = locationsData.filter(l => l.type === 'charging-station');
        if (chargers.length === 0) {
          setGpsError('Không tìm thấy trạm sạc nào.');
          setGpsLoading(false);
          return;
        }

        const ranked = chargers
          .map(c => ({ ...c, distanceKm: haversineKm(latitude, longitude, c.lat, c.lng) }))
          .sort((a, b) => a.distanceKm - b.distanceKm);

        const nearest = ranked[0];
        setNearestCharger(nearest);
        setSelected(nearest);
        setFilterType('all');
        setFilterCity('Tất cả');
        setShowNearestBanner(true);
        setGpsLoading(false);
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === 1) setGpsError('Bạn đã từ chối quyền truy cập vị trí. Vui lòng cho phép trong cài đặt trình duyệt.');
        else setGpsError('Không thể xác định vị trí của bạn. Vui lòng thử lại.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, [locationsData]);

  const mapEmbedUrl = selected ? `https://www.google.com/maps?q=${selected.lat},${selected.lng}&z=16&output=embed` : '';

  const openDirections = () => {
    if (!selected) return;
    const dest = `${selected.lat},${selected.lng}`;
    const origin = userPos ? `${userPos.lat},${userPos.lng}` : '';
    const url = `https://www.google.com/maps/dir/?api=1${origin ? `&origin=${origin}` : ''}&destination=${dest}&travelmode=driving`;
    window.open(url, '_blank');
  };

  const openInGoogleMaps = () => {
    if (!selected) return;
    window.open(`https://www.google.com/maps/search/?api=1&query=${selected.lat},${selected.lng}`, '_blank');
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">{t('showrooms.loading')}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-gray-900"
    >
      {/* Title */}
      <div className="text-center mb-8 space-y-2">
        <h1 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-wider">
          {t('showrooms.title')}
        </h1>
        <p className="text-gray-500 max-w-xl mx-auto text-xs">
          {t('showrooms.subtitle')}
        </p>
      </div>

      {/* ==================== NEAREST CHARGER HERO BUTTON ==================== */}
      <div className="mb-6 flex flex-col items-center gap-3">
        <button
          onClick={findNearestCharger}
          disabled={gpsLoading}
          className="relative group flex items-center gap-3 bg-blue-600 px-8 py-4 rounded-2xl text-sm font-extrabold uppercase tracking-wider shadow-sm hover:opacity-95 active:scale-[0.985] transition-all disabled:opacity-60 text-white"
        >
          {gpsLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              {t('showrooms.gpsLocating')}
            </>
          ) : (
            <>
              <Locate className="w-5 h-5" />
              ⚡ {t('showrooms.findNearest')}
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full animate-pulse">
                GPS
              </span>
            </>
          )}
        </button>

        {/* GPS Error */}
        {gpsError && (
          <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-700 text-xs px-4 py-2.5 rounded-xl max-w-lg text-center">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {gpsError}
          </div>
        )}

        {/* Nearest charger result banner */}
        <AnimatePresence>
          {showNearestBanner && nearestCharger && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-2xl bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Zap className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                    <span className="text-[10px] text-green-600 font-bold uppercase">{t('showrooms.nearestCharger')}</span>
                  </div>
                  <p className="font-extrabold text-sm text-gray-900 mt-0.5">{nearestCharger.name}</p>
                  <p className="text-[10px] text-gray-500">{nearestCharger.address}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-green-600 font-extrabold text-sm">
                      📍 {nearestCharger.distanceKm!.toFixed(1)} km
                    </span>
                    <span className="text-[10px] text-gray-500">{nearestCharger.services.join(', ')}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => {
                    setSelected(nearestCharger);
                    window.open(
                      `https://www.google.com/maps/dir/?api=1${userPos ? `&origin=${userPos.lat},${userPos.lng}` : ''}&destination=${nearestCharger.lat},${nearestCharger.lng}&travelmode=driving`,
                      '_blank'
                    );
                  }}
                  className="flex items-center gap-1.5 bg-green-500 hover:bg-green-400 active:scale-[0.985] px-4 py-2 rounded-lg text-[10px] font-bold text-white transition-all shadow-xs"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  {t('showrooms.directions')}
                </button>
                <button
                  onClick={() => setShowNearestBanner(false)}
                  className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ==================== Left Panel ==================== */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          <div className="bg-white border border-gray-100 p-4 rounded-2xl space-y-3">
            {/* City pills */}
            <div>
              <p className="text-[10px] text-gray-500 font-bold uppercase mb-1.5">📍 {t('showrooms.provinceCity')}</p>
              <div className="flex flex-wrap gap-1.5">
                {cities.map((city) => (
                  <button
                    key={city}
                    onClick={() => {
                      setFilterCity(city);
                      setShowNearestBanner(false);
                      if (city !== 'Tất cả') {
                        const first = locationsData.find(l => l.city === city);
                        if (first) setSelected(first);
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                      filterCity === city
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'border-gray-200 hover:bg-gray-50 text-gray-600'
                    }`}
                  >
                    {city === 'Tất cả' ? t('common.all') : city}
                  </button>
                ))}
              </div>
            </div>

            {/* Search */}
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={t('showrooms.searchPlaceholder')}
                className="w-full bg-gray-50 border border-gray-100 focus:border-blue-300 rounded-lg px-3.5 pr-9 py-2.5 text-xs text-gray-900 placeholder-gray-400 focus:outline-none transition-colors"
              />
              {searchQuery ? (
                <button onClick={() => setSearchQuery('')} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-900">
                  <X className="w-4 h-4" />
                </button>
              ) : (
                <Search className="w-4 h-4 text-gray-400 absolute right-3 top-2.5" />
              )}
            </div>

            {/* Type filter */}
            <div className="flex gap-2">
              {(['all', 'showroom', 'charging-station'] as const).map(typeKey => (
                <button
                  key={typeKey}
                  onClick={() => setFilterType(typeKey)}
                  className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg border transition-all ${
                    filterType === typeKey
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'border-gray-100 hover:bg-gray-50'
                  }`}
                >
                  {typeKey === 'all' ? t('common.all', 'Tất cả') : typeKey === 'showroom' ? t('showrooms.filterShowroom') : t('showrooms.filterCharger')}
                </button>
              ))}
            </div>

            <p className="text-[10px] text-gray-400">
              {userPos && <span className="text-green-600 font-bold mr-1">📡 {t('showrooms.gpsActive')} •</span>}
              <span className="text-blue-600 font-bold">{filtered.length}</span> {t('showrooms.locationsCount')}
              {filterCity !== 'Tất cả' && <span> {t('showrooms.atCity')} <span className="text-gray-900 font-bold">{filterCity}</span></span>}
              {userPos && <span className="ml-1 text-gray-500">• {t('showrooms.sortedByDistance')}</span>}
            </p>
          </div>

          {/* Location Cards */}
          <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <div className="text-center py-10 text-gray-400 text-xs">
                {t('showrooms.noResults')}
              </div>
            ) : (
              filtered.map(loc => (
                <div
                  key={loc._id}
                  onClick={() => { setSelected(loc); setShowNearestBanner(false); }}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    selected?._id === loc._id
                      ? 'bg-blue-50 border-blue-500 shadow-sm'
                      : 'bg-white border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1.5">
                    <h4 className="font-bold text-xs text-gray-900 leading-tight pr-2">{loc.name}</h4>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase ${
                        loc.type === 'showroom'
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-green-500/15 text-green-600'
                      }`}>
                        {loc.type === 'showroom' ? `🏢 ${t('showrooms.filterShowroom')}` : `⚡ ${t('showrooms.filterCharger')}`}
                      </span>
                      {loc.distanceKm !== undefined && (
                        <span className="text-[9px] font-extrabold text-yellow-600">
                          📍 {loc.distanceKm < 1 ? `${(loc.distanceKm * 1000).toFixed(0)}m` : `${loc.distanceKm.toFixed(1)}km`}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-[10px] text-gray-500 mb-2 flex items-start gap-1">
                    <MapPin className="w-3 h-3 flex-shrink-0 text-blue-600 mt-0.5" />
                    {loc.address}
                  </p>
                  <div className="flex justify-between text-[10px] text-gray-500">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-blue-600" /> {loc.openHours}</span>
                    <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-blue-600" /> {loc.phone}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ==================== Right Panel: Google Map ==================== */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {selected && (
            <>
              {/* Info bar */}
              <div className="bg-white border border-gray-100 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    selected.type === 'showroom' ? 'bg-blue-50' : 'bg-green-500/20'
                  }`}>
                    {selected.type === 'showroom'
                      ? <MapPin className="w-5 h-5 text-blue-600" />
                      : <BatteryCharging className="w-5 h-5 text-green-600" />}
                  </div>
                  <div className="min-w-0">
                    <p className="font-extrabold text-sm text-gray-900 truncate">{selected.name}</p>
                    <p className="text-[10px] text-gray-500 truncate">{selected.address}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <p className="text-[10px] text-blue-600">{selected.services.join(', ')}</p>
                      {selected.distanceKm !== undefined && (
                        <span className="text-[10px] text-yellow-600 font-bold">
                          📍 {selected.distanceKm! < 1
                            ? `${(selected.distanceKm! * 1000).toFixed(0)}m`
                            : `${selected.distanceKm!.toFixed(1)}km ${t('showrooms.fromYou')}`}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={openInGoogleMaps}
                    className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 hover:bg-gray-100 px-3 py-2 rounded-lg text-[10px] font-bold text-gray-900 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    {t('showrooms.openMaps')}
                  </button>
                  <button
                    onClick={openDirections}
                    className="flex items-center gap-1.5 bg-blue-600 px-4 py-2 rounded-lg text-[10px] font-bold text-white shadow-sm hover:opacity-90 transition-opacity"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    {t('showrooms.directions')}
                  </button>
                </div>
              </div>

              {/* Google Maps iframe */}
              <div className="relative rounded-2xl overflow-hidden border border-gray-100 shadow-md" style={{ height: '490px' }}>
                <iframe
                  key={selected._id}
                  src={mapEmbedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={`Bản đồ ${selected.name}`}
                />
                <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-gray-100/80 to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-gray-100 backdrop-blur border border-gray-200 px-4 py-2 rounded-full shadow-md whitespace-nowrap">
                  <div className={`w-2 h-2 rounded-full animate-pulse ${selected.type === 'charging-station' ? 'bg-green-600' : 'bg-blue-600'}`} />
                  <span className="text-[10px] font-bold text-gray-900">{selected.name}</span>
                  {selected.distanceKm !== undefined && (
                    <span className="text-[10px] text-yellow-600 font-bold ml-1">
                      • {selected.distanceKm!.toFixed(1)}km
                    </span>
                  )}
                  <button onClick={openDirections} className="ml-2 flex items-center gap-1 text-blue-600 text-[10px] font-bold hover:underline">
                    <Navigation className="w-3 h-3" /> {t('showrooms.directions')}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: t('showrooms.showroomsStat'), value: `${locationsData.filter(l => l.type === 'showroom').length}+`, icon: '🏢' },
              { label: t('showrooms.chargersStat'), value: '150,000+', icon: '⚡' },
              { label: t('showrooms.provincesStat'), value: '63/63', icon: '📍' },
            ].map(stat => (
              <div key={stat.label} className="bg-white border border-gray-100 p-3 rounded-xl text-center shadow-xs hover:shadow-sm transition-shadow">
                <p className="text-xl">{stat.icon}</p>
                <p className="text-sm font-extrabold text-gray-900 mt-1">{stat.value}</p>
                <p className="text-[9px] text-gray-400 uppercase font-bold">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
