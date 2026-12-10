import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend, BarChart, Bar, LineChart, Line } from 'recharts';
import { Users, Car, ShoppingCart, Calendar, TrendingUp, DollarSign, ChevronRight, Key, Download, Activity, FileText, Settings, ArrowRight } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { motion } from 'framer-motion';

const COLORS = ['#103F91', '#00F2FE', '#3B82F6', '#10B981', '#F59E0B', '#EF4444'];
const DONUT_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [charts, setCharts] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [recentDrives, setRecentDrives] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        setStats(res.data.stats);
        setCharts(res.data.charts);
        setRecentOrders(res.data.recentOrders);
        setRecentDrives(res.data.recentTestDrives);
      } catch (err) {
        console.error('Error fetching admin dashboard statistics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleExport = () => {
    if (!charts || !stats) return;

    let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; 

    csvContent += "TỔNG QUAN\n";
    csvContent += `Tổng doanh thu cọc,${stats.totalDepositRevenue}\n`;
    csvContent += `Tổng doanh thu thuê xe,${stats.totalRentalRevenue}\n`;
    csvContent += `Đơn đặt cọc,${stats.totalOrders}\n`;
    csvContent += `Đơn thuê xe,${stats.totalRentals}\n`;
    csvContent += `Khách hàng,${stats.totalUsers}\n`;
    csvContent += `Lượt hẹn lái thử,${stats.totalTestDrives}\n\n`;

    csvContent += "DOANH THU THEO THÁNG\nTháng,Doanh thu\n";
    charts.monthlyRevenue?.forEach((row: any) => {
      csvContent += `${row.month},${row.revenue}\n`;
    });
    csvContent += "\n";

    csvContent += "TOP 5 XE BÁN CHẠY NHẤT\nTên xe,Số lượng\n";
    charts.topSellingCars?.forEach((row: any) => {
      csvContent += `${row.name},${row.count}\n`;
    });
    csvContent += "\n";

    csvContent += "TRẠNG THÁI ĐƠN HÀNG\nTrạng thái,Số lượng\n";
    charts.orderStatusDistribution?.forEach((row: any) => {
      csvContent += `${row.name},${row.value}\n`;
    });
    csvContent += "\n";

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Bao_Cao_Thong_Ke_${new Date().toLocaleDateString('vi-VN').replace(/\//g, '-')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-vinfast-blue border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-500 font-medium animate-pulse">Đang tải dữ liệu báo cáo...</p>
      </div>
    );
  }

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  // Combine some stats for the top 4 cards request
  const totalRevenue = (stats?.totalDepositRevenue || 0) + (stats?.totalRentalRevenue || 0);
  
  const kpiCards = [
    {
      label: 'Tổng Doanh Thu',
      value: formatCurrency(totalRevenue),
      trend: '+12%', // Mock trend
      icon: DollarSign,
      gradient: 'from-blue-500 to-cyan-400',
      link: '/admin/orders',
    },
    {
      label: 'Đơn Hàng & Thuê Xe',
      value: (stats?.totalOrders || 0) + (stats?.totalRentals || 0),
      trend: '+5.4%', // Mock trend
      icon: ShoppingCart,
      gradient: 'from-emerald-500 to-green-400',
      link: '/admin/orders',
    },
    {
      label: 'Người Dùng',
      value: stats?.totalUsers || 0,
      trend: '+18.2%', // Mock trend
      icon: Users,
      gradient: 'from-purple-500 to-pink-400',
      link: '/admin/users',
    },
    {
      label: 'Lượt Lái Thử',
      value: stats?.totalTestDrives || 0,
      trend: '+2.1%', // Mock trend
      icon: Calendar,
      gradient: 'from-orange-500 to-yellow-400',
      link: '/admin/test-drives',
    }
  ];

  const quickActions = [
    { title: 'Thêm Xe Mới', icon: Car, link: '/admin/cars', color: 'text-blue-600', bg: 'bg-blue-50' },
    { title: 'Quản lý Đơn Hàng', icon: FileText, link: '/admin/orders', color: 'text-green-600', bg: 'bg-green-50' },
    { title: 'Khách Hàng', icon: Users, link: '/admin/users', color: 'text-purple-600', bg: 'bg-purple-50' },
    { title: 'Cài Đặt Hệ Thống', icon: Settings, link: '/admin', color: 'text-gray-600', bg: 'bg-gray-100' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tổng quan hệ thống</h1>
          <p className="text-sm text-gray-500 mt-1">Theo dõi các chỉ số hoạt động kinh doanh và hiệu suất.</p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-4 py-2.5 rounded-xl font-medium transition-all shadow-sm hover:shadow"
        >
          <Download className="w-4 h-4" />
          <span>Xuất Báo Cáo</span>
        </button>
      </div>

      {/* 1. KPIs Cards (4 Top row) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((card, idx) => (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1, duration: 0.4, ease: "easeOut" }}
            key={card.label}
            onClick={() => navigate(card.link)}
            className="group relative bg-white p-6 rounded-2xl cursor-pointer shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all overflow-hidden"
          >
            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${card.gradient} opacity-5 rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-110`} />
            <div className="flex justify-between items-start mb-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.gradient} text-white flex items-center justify-center shadow-lg shadow-${card.gradient.split('-')[1]}/30`}>
                <card.icon className="w-6 h-6" />
              </div>
              <span className="flex items-center gap-1 text-sm font-semibold text-emerald-500 bg-emerald-50 px-2.5 py-1 rounded-full">
                <TrendingUp className="w-3 h-3" />
                {card.trend}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">{card.label}</p>
              <h3 className="text-2xl font-bold text-gray-900 tracking-tight">
                {/* Simple animated counter simulation using raw value */}
                {card.value}
              </h3>
            </div>
            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${card.gradient}" />
          </motion.div>
        ))}
      </div>

      {/* Quick Actions Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickActions.map((action, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + idx * 0.05 }}
            key={action.title}
          >
            <Link 
              to={action.link}
              className="flex items-center p-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all group"
            >
              <div className={`w-10 h-10 ${action.bg} rounded-full flex items-center justify-center mr-4 ${action.color} group-hover:scale-110 transition-transform`}>
                <action.icon className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-800">{action.title}</h4>
              </div>
              <ArrowRight className="w-4 h-4 ml-auto text-gray-300 group-hover:text-blue-500 transition-colors" />
            </Link>
          </motion.div>
        ))}
      </div>

      {/* 2. Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Area Chart - takes 2 cols */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <Activity className="w-5 h-5 text-vinfast-blue" />
              Biểu đồ Doanh Thu
            </h3>
            <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-gray-50 text-gray-700 outline-none focus:ring-2 focus:ring-vinfast-blue/20">
              <option>Năm nay</option>
              <option>Năm trước</option>
            </select>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts?.monthlyRevenue} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="month" stroke="#6B7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6B7280" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(tick) => `${tick / 1000000}tr`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', border: 'none', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="revenue" name="Doanh thu" stroke="#2563EB" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Donut Chart - 1 col */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm flex flex-col">
          <h3 className="text-base font-bold text-gray-800 mb-6">Trạng Thái Đơn Hàng</h3>
          <div className="flex-1 min-h-[250px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts?.orderStatusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {charts?.orderStatusDistribution?.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={DONUT_COLORS[index % DONUT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f3f4f6', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: '20px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* 3. Recent Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-8">
        {/* Recent orders */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h3 className="text-base font-bold text-gray-800">Đơn Hàng Gần Đây</h3>
            <Link to="/admin/orders" className="text-sm font-medium text-vinfast-blue hover:underline">Xem tất cả</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="py-3 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Khách Hàng</th>
                  <th className="py-3 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Mẫu Xe</th>
                  <th className="py-3 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Số Tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-gray-500 text-sm">Không có dữ liệu</td>
                  </tr>
                ) : (
                  recentOrders.map((ord, idx) => (
                    <tr key={ord._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 px-6">
                        <p className="text-sm font-semibold text-gray-900">{ord.customerInfo.name}</p>
                        <p className="text-xs text-gray-500">{new Date(ord.createdAt).toLocaleDateString('vi-VN')}</p>
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-700">{ord.car?.name}</td>
                      <td className="py-4 px-6 text-sm font-bold text-gray-900 text-right">{formatCurrency(ord.depositAmount)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Recent Test drive bookings */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h3 className="text-base font-bold text-gray-800">Lịch Lái Thử Mới</h3>
            <Link to="/admin/test-drives" className="text-sm font-medium text-vinfast-blue hover:underline">Xem tất cả</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="py-3 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Khách Hàng</th>
                  <th className="py-3 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Showroom</th>
                  <th className="py-3 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Ngày Hẹn</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentDrives.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-gray-500 text-sm">Không có dữ liệu</td>
                  </tr>
                ) : (
                  recentDrives.map((drv, idx) => (
                    <tr key={drv._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 px-6">
                        <p className="text-sm font-semibold text-gray-900">{drv.customerInfo.name}</p>
                        <p className="text-xs text-gray-500">{drv.customerInfo.phone}</p>
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-700 truncate max-w-[150px]">{drv.showroom.replace('VinFast Showroom ', '')}</td>
                      <td className="py-4 px-6 text-right">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                          {new Date(drv.date).toLocaleDateString('vi-VN')}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
