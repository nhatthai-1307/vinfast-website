import React, { useState, useEffect, useRef } from 'react';
import { Bell, Check, ShoppingBag, Calendar, Car, Tag, Info } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import { useNavigate, Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

interface Notification {
  _id: string;
  type: string;
  title: string;
  message: string;
  relatedId: string;
  relatedModel: string;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationBell() {
  const { t, lang } = useLanguageStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuthStore();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;

    fetchUnreadCount();
    
    // Refresh count every 30 seconds
    const interval = setInterval(fetchUnreadCount, 30000);

    const socketUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
    const currentUserId = user.id || (user as any)._id;
    const socket: Socket = io(socketUrl, { transports: ['websocket', 'polling'] });
    socket.on('newNotification', (data: { userId: string, notification: Notification }) => {
      if (data.userId === currentUserId) {
        setUnreadCount(prev => prev + 1);
        setNotifications(prev => [data.notification, ...prev]);
      }
    });

    return () => {
      clearInterval(interval);
      socket.disconnect();
    };
  }, [user]);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchUnreadCount = async () => {
    try {
      const res = await api.get('/notifications/unread-count');
      if (res.data.count !== undefined) setUnreadCount(res.data.count);
    } catch (error) {
      console.error('Failed to fetch unread count', error);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications?limit=10');
      if (res.data.notifications) setNotifications(res.data.notifications);
    } catch (error) {
      console.error('Failed to fetch notifications', error);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark as read', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark all as read', error);
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsRead(notification._id);
    }
    setIsOpen(false);

    // Navigation logic based on type
    if (notification.type === 'order') navigate('/profile?tab=orders');
    else if (notification.type === 'test-drive') navigate('/profile?tab=test-drives');
    else if (notification.type === 'rental') navigate('/profile?tab=rentals');
    // For admin users, they might want to navigate to admin sections instead, but simplistic mapping here
    if (user?.role === 'admin' || user?.role === 'staff') {
        if (notification.type === 'order') navigate('/admin/orders');
        else if (notification.type === 'test-drive') navigate('/admin/test-drives');
        else if (notification.type === 'rental') navigate('/admin/rentals');
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'order': return <ShoppingBag className="w-5 h-5 text-blue-600" />;
      case 'test-drive': return <Calendar className="w-5 h-5 text-green-600" />;
      case 'rental': return <Car className="w-5 h-5 text-orange-600" />;
      case 'promotion': return <Tag className="w-5 h-5 text-purple-600" />;
      default: return <Info className="w-5 h-5 text-gray-600" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl shadow-slate-200/80 border border-slate-100 z-50 overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800">{t('notif.title')}</h3>
              {unreadCount > 0 && (
                <button 
                  onClick={markAllAsRead}
                  className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-medium"
                >
                  <Check className="w-3 h-3" />
                  {t('notif.markAllRead')}
                </button>
              )}
            </div>

            <div className="max-h-[400px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-slate-500 flex flex-col items-center">
                  <Bell className="w-8 h-8 mb-2 text-slate-300" />
                  <p className="text-sm">{t('notif.empty')}</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {notifications.map((notification) => (
                    <div 
                      key={notification._id}
                      onClick={() => handleNotificationClick(notification)}
                      className={`p-4 hover:bg-slate-50 cursor-pointer transition-colors flex gap-3 ${!notification.isRead ? 'bg-blue-50/30' : ''}`}
                    >
                      <div className="mt-1 flex-shrink-0">
                        {getIcon(notification.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-1">
                          <h4 className={`text-sm ${!notification.isRead ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                            {notification.title}
                          </h4>
                          {!notification.isRead && (
                            <span className="w-2 h-2 bg-blue-600 rounded-full mt-1.5 flex-shrink-0"></span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2 mb-1">{notification.message}</p>
                        <span className="text-[10px] text-slate-400">
                          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true, ...(lang === 'vi' ? { locale: vi } : {}) })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 p-2 text-center bg-slate-50">
              <Link 
                to={user?.role === 'admin' || user?.role === 'staff' ? '/admin/orders' : '/profile?tab=orders'} 
                onClick={() => setIsOpen(false)}
                className="text-xs font-bold text-blue-600 hover:text-blue-800 inline-block py-1"
              >
                {t('notif.viewAll')}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
