import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ChatbotWidget from '../components/ChatbotWidget';
import RealtimeNotificationListener from '../components/RealtimeNotificationListener';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function MainLayout() {
  return (
    <div className="relative flex flex-col min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-blue-600 selection:text-white overflow-x-hidden">
      {/* Subtle Ambient Light Orbs for Depth */}
      <div className="pointer-events-none fixed -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-blue-200/25 blur-[130px] z-0" />
      <div className="pointer-events-none fixed top-1/3 -right-40 w-[480px] h-[480px] rounded-full bg-sky-200/20 blur-[130px] z-0" />

      {/* Realtime Socket Listener */}
      <RealtimeNotificationListener />

      {/* Toast Notifications */}
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        toastStyle={{
          borderRadius: '16px',
          boxShadow: '0 12px 32px -4px rgba(15, 23, 42, 0.08)',
          border: '1px solid #E2E8F0',
          background: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(12px)',
          color: '#0F172A',
        }}
      />

      {/* Navigation */}
      <Navbar />

      {/* Main Content */}
      <main className="relative z-10 flex-grow pt-[72px]">
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />

      {/* AI Chatbot */}
      <ChatbotWidget />
    </div>
  );
}
