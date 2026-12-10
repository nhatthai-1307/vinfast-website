import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShieldCheck, Lock, CheckCircle2, XCircle, Smartphone, Clock } from 'lucide-react';
import { useLanguageStore } from '../store/useLanguageStore';

export default function MomoSandbox() {
  const [searchParams] = useSearchParams();
  const { lang } = useLanguageStore();

  const orderNumber = searchParams.get('orderId') || 'VF-000000';
  const amount = Number(searchParams.get('amount') || 10000000);
  const orderInfo = searchParams.get('orderInfo') || `Thanh toan xe VinFast - ${orderNumber}`;
  const successUrl = searchParams.get('successUrl') || '';
  const failUrl = searchParams.get('failUrl') || '';

  const [countdown, setCountdown] = useState(600);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setCountdown((c) => (c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  const mm = String(Math.floor(countdown / 60)).padStart(2, '0');
  const ss = String(countdown % 60).padStart(2, '0');
  const fmt = (n: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);

  const handleSuccess = () => {
    if (!successUrl) return;
    setProcessing(true);
    window.location.href = successUrl;
  };

  const handleFail = () => {
    if (!failUrl) return;
    setProcessing(true);
    window.location.href = failUrl;
  };

  return (
    <div className="min-h-screen bg-[#fdf2f8] py-12 px-4 flex items-center justify-center">
      <div className="max-w-3xl w-full bg-white rounded-3xl shadow-2xl border border-pink-100 overflow-hidden grid grid-cols-1 md:grid-cols-5">
        {/* Left Pink Panel */}
        <div className="md:col-span-2 bg-gradient-to-br from-[#A50064] via-[#C20E77] to-[#D82D8B] text-white p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-white text-[#A50064] font-black text-lg flex items-center justify-center shadow">
                M
              </div>
              <div>
                <p className="font-black text-base tracking-tight">MoMo Sandbox</p>
                <p className="text-[10px] text-pink-100 uppercase tracking-widest">
                  {lang === 'vi' ? 'Cổng thanh toán thử nghiệm' : 'Test Payment Gateway'}
                </p>
              </div>
            </div>

            <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 space-y-3 text-xs border border-white/15">
              <div>
                <p className="text-pink-100 text-[10px] uppercase">{lang === 'vi' ? 'Nhà cung cấp' : 'Merchant'}</p>
                <p className="font-bold text-sm">VinFast Electric Auto</p>
              </div>
              <div>
                <p className="text-pink-100 text-[10px] uppercase">{lang === 'vi' ? 'Mã đơn hàng' : 'Order ID'}</p>
                <p className="font-mono font-bold text-sm">{orderNumber}</p>
              </div>
              <div>
                <p className="text-pink-100 text-[10px] uppercase">{lang === 'vi' ? 'Nội dung' : 'Description'}</p>
                <p className="font-medium leading-snug">{orderInfo}</p>
              </div>
              <div className="pt-2 border-t border-white/20">
                <p className="text-pink-100 text-[10px] uppercase">{lang === 'vi' ? 'Số tiền thanh toán' : 'Amount'}</p>
                <p className="text-2xl font-black mt-0.5">{fmt(amount)}</p>
              </div>
            </div>
          </div>

          <div className="bg-black/20 rounded-2xl p-3.5 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-pink-100">
              <Clock className="w-4 h-4" /> {lang === 'vi' ? 'Hết hạn sau' : 'Expires in'}
            </span>
            <span className="font-mono font-black text-lg">{mm}:{ss}</span>
          </div>
        </div>

        {/* Right Checkout Panel */}
        <div className="md:col-span-3 p-7 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="text-center space-y-3">
            <span className="inline-flex items-center gap-1.5 bg-pink-50 text-[#A50064] border border-pink-200 px-3 py-1 rounded-full text-[11px] font-bold">
              <Smartphone className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Môi trường Sandbox (Ví MoMo ảo)' : 'MoMo Sandbox Environment'}
            </span>
            <h1 className="text-xl font-black text-gray-900">
              {lang === 'vi' ? 'Quét mã QR hoặc xác nhận nhanh' : 'Scan QR or Quick Confirm'}
            </h1>

            <div className="inline-block p-3 bg-white border-2 border-pink-200 rounded-2xl shadow-sm">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`MOMO|${orderNumber}|${amount}`)}`}
                alt="MoMo Sandbox QR"
                className="w-44 h-44 object-contain"
              />
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 max-w-sm mx-auto">
              <p className="font-semibold text-slate-800">
                {lang === 'vi' ? 'Ví Test: 0912 345 678 • Số dư: 500.000.000 ₫' : 'Test Wallet: 0912 345 678 • Balance: 500,000,000 VND'}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {lang === 'vi'
                  ? 'Bấm nút bên dưới để mô phỏng kết quả trả về từ MoMo.'
                  : 'Click a button below to simulate the MoMo payment callback.'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleSuccess}
              disabled={processing}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#A50064] to-[#D82D8B] hover:opacity-95 active:scale-[0.99] text-white font-extrabold text-sm shadow-lg shadow-pink-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <CheckCircle2 className="w-5 h-5" />
              {lang === 'vi' ? 'Xác nhận thanh toán MoMo (Thành công)' : 'Confirm MoMo Payment (Success)'}
            </button>

            <button
              onClick={handleFail}
              disabled={processing}
              className="w-full py-3 px-4 rounded-xl bg-gray-100 hover:bg-red-50 text-gray-700 hover:text-red-600 border border-gray-200 hover:border-red-200 font-bold text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <XCircle className="w-4 h-4" />
              {lang === 'vi' ? 'Hủy giao dịch (Thất bại)' : 'Cancel Transaction (Failed)'}
            </button>

            <p className="text-center text-[10px] text-gray-400 flex items-center justify-center gap-1 pt-1">
              <Lock className="w-3 h-3" />
              <ShieldCheck className="w-3 h-3 text-[#A50064]" />
              HMAC-SHA256 Signed Sandbox Callback
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
