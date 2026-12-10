import React, { useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, XCircle, AlertTriangle, ArrowRight, Home, User, Car, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { useLanguageStore } from '../store/useLanguageStore';

export default function PaymentResult() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { clearBooking } = useCartStore();
  const { t } = useLanguageStore();

  const status = searchParams.get('status');
  const orderNumber = searchParams.get('orderNumber') || 'N/A';
  const amount = searchParams.get('amount');
  const transactionNo = searchParams.get('transactionNo');
  const bankCode = searchParams.get('bankCode');
  const responseCode = searchParams.get('responseCode');

  useEffect(() => {
    if (status === 'success') {
      clearBooking();
    }
  }, [status, clearBooking]);

  const fmt = (n: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);

  const isSuccess = status === 'success';

  return (
    <div className="min-h-screen bg-[#F5F6FA] py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-xl w-full">
        {isSuccess ? (
          /* ================= SUCCESS STATE ================= */
          <div className="bg-white rounded-3xl border border-gray-100 shadow-xl p-8 sm:p-10 text-center space-y-6">
            <div className="w-20 h-20 bg-emerald-50 border-4 border-emerald-500/20 rounded-full flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="w-10 h-10 text-emerald-600" />
            </div>

            <div>
              <span className="inline-block bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2">
                {t('payment.completedBadge')}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                {t('payment.successTitle')}
              </h1>
              <p className="text-gray-500 text-sm mt-2 max-w-md mx-auto">
                {t('payment.successDesc')}
              </p>
            </div>

            {/* Detail Receipt Box */}
            <div className="bg-gray-50 border border-gray-100 rounded-2xl p-5 text-left space-y-3 text-sm">
              <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-gray-500">{t('payment.orderCode')}</span>
                <span className="font-mono font-extrabold text-blue-600">{orderNumber}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-500">{t('payment.trxCode')}</span>
                <span className="font-mono font-bold text-gray-800">{transactionNo || `TRX-${Date.now().toString().slice(-8)}`}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-500">{t('payment.methodLabel')}</span>
                <span className="font-bold text-gray-800">{bankCode || 'VietQR / MoMo'}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-500">{t('payment.paidHighlight')}</span>
                <span className="font-extrabold text-emerald-600 text-base">{amount ? fmt(Number(amount)) : '10.000.000 ₫'}</span>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                <span className="text-gray-500">{t('payment.statusLabel')}</span>
                <span className="inline-flex items-center gap-1.5 font-bold text-emerald-600 text-xs bg-emerald-100/60 px-2.5 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" /> {t('payment.statusPaid')}
                </span>
              </div>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed">
              {t('payment.nextStep1')}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-bold py-3 px-4 rounded-xl transition-all"
              >
                <Home className="w-4 h-4" /> {t('detail.home')}
              </Link>
              {user ? (
                <Link
                  to="/profile"
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-3 px-4 rounded-xl shadow-md shadow-blue-500/20 hover:shadow-lg transition-all"
                >
                  <User className="w-4 h-4" /> {t('payment.ordersBtn')} <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <Link
                  to="/cars"
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-3 px-4 rounded-xl shadow-md shadow-blue-500/20 hover:shadow-lg transition-all"
                >
                  <Car className="w-4 h-4" /> {t('wishlist.exploreMore')} <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        ) : (
          /* ================= FAILED STATE ================= */
          <div className="bg-white rounded-3xl border border-gray-100 shadow-xl p-8 sm:p-10 text-center space-y-6">
            <div className="w-20 h-20 bg-red-50 border-4 border-red-500/20 rounded-full flex items-center justify-center mx-auto">
              <XCircle className="w-10 h-10 text-red-500" />
            </div>

            <div>
              <span className="inline-block bg-red-100 text-red-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2">
                {t('payment.failedBadge')}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                {t('payment.failedTitle')}
              </h1>
              <p className="text-gray-500 text-sm mt-2 max-w-md mx-auto">
                {t('payment.failedDesc')}
              </p>
            </div>

            <div className="bg-red-50/60 border border-red-100 rounded-2xl p-4 text-left space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">{t('payment.orderCode')}</span>
                <span className="font-mono font-bold text-gray-900">{orderNumber}</span>
              </div>
              {responseCode && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">VNPAY Code</span>
                  <span className="font-mono text-red-600 font-bold">{responseCode}</span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-bold py-3 px-4 rounded-xl transition-all"
              >
                <Home className="w-4 h-4" /> {t('auth.backHome')}
              </Link>
              <Link
                to="/booking"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-3 px-4 rounded-xl shadow-md shadow-blue-500/20 hover:shadow-lg transition-all"
              >
                {t('payment.retryBtn')} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
