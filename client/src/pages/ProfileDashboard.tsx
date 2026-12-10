import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';
import { ShoppingBag, Calendar, User, CheckCircle2, MapPin, AlertCircle, KeyRound, Car, Clock } from 'lucide-react';
import api from '../services/api';
import { toast } from 'react-toastify';
import MonkeyPasswordInput from '../components/MonkeyPasswordInput';


export default function ProfileDashboard() {
  const { user, updateProfile, changePassword } = useAuthStore();
  const { t, lang } = useLanguageStore();
  const [searchParams] = useSearchParams();
  
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'drives' | 'rentals' | 'security'>('profile');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'orders') setActiveTab('orders');
    else if (tabParam === 'test-drives' || tabParam === 'drives') setActiveTab('drives');
    else if (tabParam === 'rentals') setActiveTab('rentals');
    else if (tabParam === 'security') setActiveTab('security');
    else if (tabParam === 'profile') setActiveTab('profile');
  }, [searchParams]);
  const [orders, setOrders] = useState<any[]>([]);
  const [drives, setDrives] = useState<any[]>([]);
  const [rentals, setRentals] = useState<any[]>([]);
  
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [isUpdating, setIsUpdating] = useState(false);

  // Change password states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [isChangingPw, setIsChangingPw] = useState(false);

  useEffect(() => {
    if (user) {
      const fetchData = async () => {
        try {
          const ordersRes = await api.get('/orders/my-orders');
          setOrders(ordersRes.data.orders || []);

          const drivesRes = await api.get('/test-drives/my-drives');
          setDrives(drivesRes.data.drives || []);

          const rentalsRes = await api.get('/rentals/my-rentals');
          setRentals(rentalsRes.data.data || rentalsRes.data.rentals || []);
        } catch (err) {
          console.error('Error fetching profile dashboard lists:', err);
        }
      };
      fetchData();
    }
  }, [user]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const success = await updateProfile({ name, phone, avatar });
      if (success) {
        toast.success('Cập nhật hồ sơ thành công!');
      } else {
        toast.error('Cập nhật thất bại, vui lòng kiểm tra lại');
      }
    } catch (err) {
      toast.error('Có lỗi xảy ra');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      toast.error('Vui lòng điền đầy đủ tất cả các trường mật khẩu');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast.error('Xác nhận mật khẩu mới không khớp');
      return;
    }
    setIsChangingPw(true);
    try {
      const res = await changePassword({ currentPassword, newPassword });
      if (res.success) {
        toast.success('Đổi mật khẩu thành công!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
      } else {
        toast.error(res.message || 'Đổi mật khẩu thất bại');
      }
    } catch (err) {
      toast.error('Có lỗi xảy ra khi đổi mật khẩu');
    } finally {
      setIsChangingPw(false);
    }
  };

  const handleCancelRental = async (id: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn hủy đơn thuê xe này?')) return;
    try {
      const res = await api.put(`/rentals/${id}/cancel`);
      if (res.data.success) {
        toast.success('Đã hủy đơn thuê xe thành công');
        setRentals(prev => prev.map(r => r._id === id ? { ...r, status: 'cancelled' } : r));
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Hủy đơn thất bại');
    }
  };


  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center text-center p-4">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Vui lòng đăng nhập</h2>
        <p className="text-gray-500 mb-8">Bạn cần có tài khoản để truy cập trang cá nhân.</p>
        <a href="/login" className="btn-electric px-8 py-3">Đăng nhập tài khoản</a>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-gray-900">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Side: Tabs Navigation Sidebar */}
        <div className="lg:col-span-1 bg-white border border-gray-100 p-6 rounded-2xl h-fit space-y-6">
          <div className="text-center space-y-3">
            <img
              src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
              alt={user.name}
              className="w-20 h-20 rounded-full border border-blue-500 mx-auto object-cover shadow-sm"
            />
            <div>
              <h3 className="font-extrabold text-sm text-gray-900">{user.name}</h3>
              <p className="text-[10px] text-blue-600 uppercase font-bold">{user.role} Account</p>
            </div>
          </div>

          <nav className="space-y-1.5 pt-4 border-t border-gray-100">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold w-full transition-all ${
                activeTab === 'profile'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <User className="w-4 h-4" /> {t('profile.tabProfile')}
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold w-full transition-all ${
                activeTab === 'orders'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <ShoppingBag className="w-4 h-4" /> {t('profile.tabOrders')} ({orders.length})
            </button>

            <button
              onClick={() => setActiveTab('drives')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold w-full transition-all ${
                activeTab === 'drives'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Calendar className="w-4 h-4" /> {t('profile.tabDrives')} ({drives.length})
            </button>

            <button
              onClick={() => setActiveTab('rentals')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold w-full transition-all ${
                activeTab === 'rentals'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Car className="w-4 h-4" /> {t('profile.tabRentals')} ({rentals.length})
            </button>

            <button
              onClick={() => setActiveTab('security')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold w-full transition-all ${
                activeTab === 'security'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <KeyRound className="w-4 h-4" /> {t('profile.tabSecurity')}
            </button>
          </nav>
        </div>

        {/* Right Side: Tab Viewports (Col span 3) */}
        <div className="lg:col-span-3 space-y-6">
          {/* Tab 1: Profile form */}
          {activeTab === 'profile' && (
            <div className="bg-white border border-gray-100 p-6 rounded-2xl space-y-6">
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-blue-600 border-b border-gray-100 pb-3">{t('profile.profileTitle')}</h3>
              
              <form onSubmit={handleUpdate} className="space-y-4 max-w-lg">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold block uppercase">{t('profile.emailNote')}</label>
                  <input
                    type="email"
                    disabled
                    value={user.email}
                    className="w-full bg-gray-100 border border-gray-100 text-gray-400 rounded-lg px-3 py-2 text-xs cursor-not-allowed focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold block uppercase">{t('auth.fullName')}</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="w-full bg-gray-50 border border-gray-100 rounded-lg px-3 py-2 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold block uppercase">{t('auth.phone')}</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0912 345 678"
                    className="w-full bg-gray-50 border border-gray-100 rounded-lg px-3 py-2 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold block uppercase">{t('profile.avatarUrl')}</label>
                  <input
                    type="text"
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-gray-50 border border-gray-100 rounded-lg px-3 py-2 text-xs text-gray-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isUpdating}
                  className="btn-electric py-2.5 px-6 text-xs font-bold uppercase"
                >
                  {isUpdating ? t('profile.saving') : t('profile.saveBtn')}
                </button>
              </form>
            </div>
          )}

          {/* Tab 2: Orders list */}
          {activeTab === 'orders' && (
            <div className="bg-white border border-gray-100 p-6 rounded-2xl space-y-6">
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-blue-600 border-b border-gray-100 pb-3">{t('profile.ordersTitle')}</h3>
              
              {orders.length === 0 ? (
                <div className="text-center py-12 text-gray-500 text-xs">
                  {t('profile.ordersEmpty')}
                  <a href="/cars" className="text-blue-600 hover:underline font-bold block mt-2">{t('profile.viewCars')}</a>
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map((ord) => {
                    let statusColor = 'bg-amber-50 text-amber-700 border-amber-200';
                    let statusText = 'Pending';
                    
                    if (ord.orderStatus === 'confirmed') {
                      statusColor = 'bg-blue-50 text-blue-700 border-blue-200';
                      statusText = 'Confirmed';
                    } else if (ord.orderStatus === 'shipping') {
                      statusColor = 'bg-purple-50 text-purple-700 border-purple-200';
                      statusText = 'Shipping';
                    } else if (ord.orderStatus === 'completed') {
                      statusColor = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                      statusText = 'Completed';
                    } else if (ord.orderStatus === 'cancelled') {
                      statusColor = 'bg-rose-50 text-rose-700 border-rose-200';
                      statusText = 'Cancelled';
                    }

                    return (
                      <div key={ord._id} className="bg-gray-50 border border-gray-100 rounded-xl p-5 space-y-4">
                        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-gray-100 pb-3 text-xs">
                          <div>
                            <p className="text-gray-900 font-bold">{t('booking.orderNumber')}: {ord.orderNumber}</p>
                            <p className="text-[10px] text-gray-400">{t('profile.orderDate')}: {new Date(ord.createdAt).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US')}</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold border ${statusColor}`}>
                            {statusText.toUpperCase()}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                          <div className="space-y-1">
                            <span className="text-gray-400 text-[10px] uppercase font-bold block">{t('profile.carInfo')}</span>
                            <span className="text-gray-900 font-bold">{ord.car?.name} ({ord.selectedColor})</span>
                            <span className="text-[10px] text-gray-500 block">{ord.purchaseOption === 'buy-battery' ? t('detail.includedBattery') : t('detail.rentBattery')}</span>
                          </div>

                          <div className="space-y-1">
                            <span className="text-gray-400 text-[10px] uppercase font-bold block">{t('profile.depositPaid')}</span>
                            <span className="text-blue-600 font-bold block">
                              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(ord.depositAmount)}
                            </span>
                            <span className="text-[10px] text-emerald-600 font-semibold block uppercase">{t('payment.statusPaid')}</span>
                          </div>

                          <div className="space-y-1">
                            <span className="text-gray-400 text-[10px] uppercase font-bold block">{t('booking.deliveryShowroom')}</span>
                            <span className="text-gray-900 flex items-start gap-1 font-semibold">
                              <MapPin className="w-3.5 h-3.5 text-blue-600 flex-shrink-0 mt-0.5" />
                              {ord.showroom}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Test drives schedule */}
          {activeTab === 'drives' && (
            <div className="bg-white border border-gray-100 p-6 rounded-2xl space-y-6">
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-blue-600 border-b border-gray-100 pb-3">{t('profile.drivesTitle')}</h3>
              
              {drives.length === 0 ? (
                <div className="text-center py-12 text-gray-500 text-xs">
                  {t('profile.drivesEmpty')}
                  <a href="/test-drive" className="text-blue-600 hover:underline font-bold block mt-2">{t('profile.bookDrive')}</a>
                </div>
              ) : (
                <div className="space-y-4">
                  {drives.map((drv) => {
                    let badgeColor = 'bg-amber-50 text-amber-700 border-amber-200';
                    let statusLabel = 'Pending';
                    if (drv.status === 'approved') {
                      badgeColor = 'bg-blue-50 text-blue-700 border-blue-200';
                      statusLabel = 'Approved';
                    } else if (drv.status === 'completed') {
                      badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                      statusLabel = 'Completed';
                    } else if (drv.status === 'cancelled') {
                      badgeColor = 'bg-rose-50 text-rose-700 border-rose-200';
                      statusLabel = 'Cancelled';
                    }

                    return (
                      <div key={drv._id} className="bg-gray-50 border border-gray-100 rounded-xl p-5 space-y-3">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-2 text-xs">
                          <h4 className="font-extrabold text-gray-900">{t('profile.drivePrefix')} {drv.car?.name}</h4>
                          <span className={`px-2.5 py-0.5 rounded text-[9px] font-bold border ${badgeColor}`}>
                            {statusLabel.toUpperCase()}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div>
                            <p className="text-gray-500 text-[10px]">{t('profile.driveTime')}</p>
                            <p className="text-gray-900 font-bold">{new Date(drv.date).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US')} ({drv.timeSlot})</p>
                          </div>
                          <div>
                            <p className="text-gray-500 text-[10px]">{t('testdrive.showroom')}:</p>
                            <p className="text-gray-900 font-bold">{drv.showroom}</p>
                          </div>
                        </div>

                        {drv.assignedStaff && (
                          <div className="mt-3 pt-3 border-t border-gray-100 text-[10px] text-gray-600 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                            {t('livechat.staffName')}: <strong>{drv.assignedStaff.name}</strong> (Hotline: {drv.assignedStaff.phone || '1900 23 23 89'})
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Tab: Rentals list */}
          {activeTab === 'rentals' && (
            <div className="bg-white border border-gray-100 p-6 rounded-2xl space-y-6">
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-blue-600 border-b border-gray-100 pb-3">{t('profile.rentalsTitle')}</h3>
              
              {rentals.length === 0 ? (
                <div className="text-center py-12 text-gray-500 text-xs">
                  {t('profile.rentalsEmpty')}
                  <a href="/rental" className="text-blue-600 hover:underline font-bold block mt-2">{t('profile.rentNow')}</a>
                </div>
              ) : (
                <div className="space-y-4">
                  {rentals.map((rent) => {
                    let badgeColor = 'bg-yellow-50 text-yellow-700 border-yellow-200';
                    let statusLabel = 'Pending';
                    if (rent.status === 'confirmed') {
                      badgeColor = 'bg-blue-50 text-blue-700 border-blue-200';
                      statusLabel = 'Confirmed';
                    } else if (rent.status === 'active') {
                      badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                      statusLabel = 'Active';
                    } else if (rent.status === 'completed') {
                      badgeColor = 'bg-green-50 text-green-700 border-green-200';
                      statusLabel = 'Completed';
                    } else if (rent.status === 'cancelled') {
                      badgeColor = 'bg-rose-50 text-rose-700 border-rose-200';
                      statusLabel = 'Cancelled';
                    }

                    return (
                      <div key={rent._id} className="bg-gray-50 border border-gray-100 rounded-xl p-5 space-y-4">
                        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-gray-100 pb-3 text-xs">
                          <div>
                            <p className="text-gray-900 font-bold">{t('profile.rentalCode')}: {rent.rentalNumber || rent.orderCode || rent._id.slice(-8).toUpperCase()}</p>
                            <p className="text-[10px] text-gray-400">{t('profile.createdDate')}: {new Date(rent.createdAt).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US')}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${badgeColor}`}>
                              {statusLabel.toUpperCase()}
                            </span>
                            {rent.status === 'pending' && (
                              <button
                                onClick={() => handleCancelRental(rent._id)}
                                className="px-3 py-1 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 rounded-full text-[10px] font-bold transition-colors"
                              >
                                {t('profile.cancelBtn')}
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                          <div className="space-y-1">
                            <span className="text-gray-400 text-[10px] uppercase font-bold block">{t('profile.rentedCar')}</span>
                            <span className="text-gray-900 font-bold block">{rent.car?.name || 'VinFast EV'}</span>
                            <span className="text-[11px] text-blue-600 font-semibold block">
                              {rent.totalDays || rent.rentalDays || Math.ceil((new Date(rent.returnDate || rent.endDate).getTime() - new Date(rent.pickupDate || rent.startDate).getTime()) / (1000 * 60 * 60 * 24)) || 1} {t('profile.daysUnit')}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <span className="text-gray-400 text-[10px] uppercase font-bold block">{t('rental.duration')}</span>
                            <p className="text-gray-800 font-medium">{t('profile.pickup')} <strong>{new Date(rent.pickupDate || rent.startDate).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US')}</strong></p>
                            <p className="text-gray-800 font-medium">{t('profile.return')} <strong>{new Date(rent.returnDate || rent.endDate).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US')}</strong></p>
                          </div>

                          <div className="space-y-1">
                            <span className="text-gray-400 text-[10px] uppercase font-bold block">{t('profile.totalCost')}</span>
                            <span className="text-blue-700 font-black text-sm block">
                              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(rent.totalAmount || rent.totalPrice || 0)}
                            </span>
                            <span className="text-[10px] text-gray-500 block">{t('profile.location')} {rent.pickupLocation || 'Showroom VinFast'}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Tab 4: Change Password */}
          {activeTab === 'security' && (
            <div className="bg-white border border-gray-100 p-6 rounded-2xl space-y-6">
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-blue-600 border-b border-gray-100 pb-3">
                {t('profile.securityTitle')}
              </h3>

              <div className="max-w-lg space-y-2">
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 flex items-start gap-2 text-xs text-amber-700">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <p>{t('profile.securityNotice')}</p>
                </div>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
                {/* Current Password */}
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold block uppercase">{t('profile.currentPw')}</label>
                  <MonkeyPasswordInput
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    autoComplete="current-password"
                  />
                </div>

                {/* New Password */}
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold block uppercase">{t('profile.newPw')}</label>
                  <MonkeyPasswordInput
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    autoComplete="new-password"
                  />
                </div>

                {/* Confirm New Password */}
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-bold block uppercase">{t('profile.confirmPw')}</label>
                  <MonkeyPasswordInput
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    autoComplete="new-password"
                  />
                  {confirmNewPassword && (
                    <div className="flex items-center gap-1.5 text-[11px] mt-1">
                      {newPassword === confirmNewPassword ? (
                        <span className="text-emerald-600 flex items-center gap-1 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {t('profile.pwMatch')}
                        </span>
                      ) : (
                        <span className="text-red-500 flex items-center gap-1 font-medium">
                          <AlertCircle className="w-3.5 h-3.5" /> {t('profile.pwMismatch')}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isChangingPw || (!!confirmNewPassword && newPassword !== confirmNewPassword)}
                  className="btn-electric py-2.5 px-6 text-xs font-bold uppercase disabled:opacity-50"
                >
                  {isChangingPw ? t('profile.saving') : t('profile.changePwBtn')}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
