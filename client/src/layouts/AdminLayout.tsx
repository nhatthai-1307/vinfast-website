import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { 
  LayoutDashboard, Car, ShoppingCart, Calendar, Users, 
  LogOut, Home, KeyRound, Tag, Newspaper, MapPin, 
  MessageCircle, Search, Bell, Menu, X 
} from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import RealtimeNotificationListener from '../components/RealtimeNotificationListener';
import NotificationBell from '../components/NotificationBell';

export default function AdminLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Route protection
  if (!user || (user.role !== 'admin' && user.role !== 'staff')) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center text-center p-4">
        <div className="w-16 h-16 bg-rose-50 rounded-2xl border border-rose-200 flex items-center justify-center mb-6 text-rose-600 shadow-sm">
          <ShoppingCart className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 mb-2">QUYỀN TRUY CẬP BỊ TỪ CHỐI</h1>
        <p className="text-slate-500 max-w-md mb-8 text-sm">
          Trang này chỉ dành cho Quản trị viên & Nhân viên của VinFast. Vui lòng đăng nhập với tài khoản hợp lệ.
        </p>
        <div className="flex gap-4">
          <Link to="/login" className="btn-electric py-2.5 px-6 text-sm">
            Đăng nhập ngay
          </Link>
          <Link to="/" className="btn-outline py-2.5 px-6 text-sm">
            Quay lại trang chủ
          </Link>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    toast.success('Đăng xuất thành công');
    navigate('/');
  };

  const adminMenu = [
    { name: 'Tổng quan',           path: '/admin',              icon: LayoutDashboard },
    { name: 'Quản lý xe',          path: '/admin/cars',         icon: Car },
    { name: 'Đơn hàng',            path: '/admin/orders',       icon: ShoppingCart },
    { name: 'Lái thử',             path: '/admin/test-drives',  icon: Calendar },
    { name: 'Cho thuê xe',         path: '/admin/rentals',      icon: KeyRound },
    { name: 'Khuyến mãi',          path: '/admin/promotions',   icon: Tag },
    { name: 'Showrooms',           path: '/admin/showrooms',    icon: MapPin },
    { name: 'Tin tức',             path: '/admin/articles',     icon: Newspaper },
    { name: 'Người dùng',          path: '/admin/users',        icon: Users },
    { name: 'Chat',                path: '/admin/chat',         icon: MessageCircle },
  ];

  const currentMenuName = adminMenu.find(item => item.path === location.pathname)?.name || 'Trang Quản Trị';

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans text-slate-900">
      <RealtimeNotificationListener />
      <ToastContainer theme="light" />

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/30 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Modern Light Sidebar */}
      <aside 
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between transform transition-transform duration-300 ease-out shadow-xl md:shadow-[4px_0_24px_rgba(15,23,42,0.03)]
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <div className="flex-1 flex flex-col min-h-0 overflow-y-auto custom-scrollbar">
          {/* Logo */}
          <div className="p-6 flex items-center justify-between border-b border-slate-100">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-gradient-to-tr from-[#0F3B8C] via-blue-600 to-sky-400 rounded-xl flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <span className="text-white font-black text-lg">V</span>
              </div>
              <div className="leading-tight">
                <span className="block font-black text-lg tracking-wider text-slate-900">VF ADMIN</span>
                <span className="block text-[10px] font-bold text-blue-600 tracking-widest uppercase">Portal 2.0</span>
              </div>
            </Link>
            <button 
              className="md:hidden text-slate-400 hover:text-slate-800 p-1 rounded-lg hover:bg-slate-100"
              onClick={() => setMobileMenuOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <div className="px-4 pt-5 pb-2">
            <span className="px-3 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
              Hệ thống quản lý
            </span>
          </div>
          <nav className="px-3 py-1 flex-1 space-y-1">
            {adminMenu.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all relative group ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-500/20'
                      : 'text-slate-600 hover:bg-blue-50/70 hover:text-blue-700'
                  }`}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 transition-colors ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer / User Profile */}
        <div className="p-4 mt-auto border-t border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-3 mb-3 p-2 rounded-xl bg-white border border-slate-200/70 shadow-2xs">
            <img
              src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
              alt={user.name}
              className="w-9 h-9 rounded-full border-2 border-blue-500 object-cover"
            />
            <div className="overflow-hidden">
              <div className="text-xs font-extrabold text-slate-900 truncate">{user.name}</div>
              <div className="text-[10px] text-blue-600 uppercase tracking-wider font-bold">{user.role} Portal</div>
            </div>
          </div>
          
          <div className="space-y-1">
            <Link
              to="/"
              className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-white hover:text-blue-600 hover:shadow-2xs transition-all"
            >
              <Home className="w-4 h-4 text-slate-400" />
              Về Trang Khách Hàng
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2.5 w-full text-left px-3.5 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Đăng xuất
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header */}
        <header className="h-16 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-2xs flex items-center justify-between px-4 md:px-8 z-20 sticky top-0">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden text-slate-600 hover:text-slate-900 p-1.5 rounded-xl hover:bg-slate-100"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight hidden sm:block">
                {currentMenuName}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input 
                type="text"
                placeholder="Tìm kiếm nhanh..."
                className="pl-10 pr-4 py-2 bg-slate-100/80 border border-slate-200/70 rounded-full text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition-all outline-none w-64"
              />
            </div>
            
            <NotificationBell />

            <Link to="/profile" className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 border border-slate-200/80 transition-all">
              <img 
                src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'} 
                alt="Avatar" 
                className="w-7 h-7 rounded-full object-cover border border-blue-400"
              />
              <span className="text-xs font-bold text-slate-700 hidden sm:inline max-w-[100px] truncate">{user.name}</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 bg-[#F8FAFC]">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
