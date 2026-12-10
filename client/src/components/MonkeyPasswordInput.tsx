import React, { useState, useRef, useEffect } from 'react';

interface MonkeyPasswordInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  className?: string;
  required?: boolean;
  id?: string;
  name?: string;
  autoComplete?: string;
}

/**
 * Password input với con khỉ hoạt hình:
 * - 🙈 Che mắt khi mật khẩu đang ẩn
 * - 🐵 Nhìn bình thường khi mật khẩu đang hiển thị
 */
export default function MonkeyPasswordInput({
  value,
  onChange,
  placeholder = 'Nhập mật khẩu',
  className = '',
  required = false,
  id,
  name,
  autoComplete,
}: MonkeyPasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const prevShow = useRef(showPassword);

  const toggle = () => {
    setIsAnimating(true);
    setShowPassword((prev) => !prev);
    setTimeout(() => setIsAnimating(false), 400);
  };

  useEffect(() => {
    prevShow.current = showPassword;
  }, [showPassword]);

  return (
    <div className="relative">
      {/* Password Input */}
      <input
        id={id}
        name={name}
        type={showPassword ? 'text' : 'password'}
        required={required}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className={`w-full bg-white border border-gray-200 rounded-lg pl-10 pr-14 py-2.5 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all ${className}`}
      />

      {/* Lock icon on the left */}
      <svg
        className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
        />
      </svg>

      {/* Monkey Toggle Button */}
      <button
        type="button"
        onClick={toggle}
        className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 active:scale-90 transition-all duration-150 select-none"
        title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
      >
        <MonkeySVG
          isLooking={showPassword}
          isAnimating={isAnimating}
        />
      </button>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────
   Monkey SVG — inline, hai trạng thái:
   - isLooking=true  → mắt mở bình thường (đang nhìn mật khẩu)
   - isLooking=false → tay che mắt (không xem)
────────────────────────────────────────────────────────────── */
function MonkeySVG({
  isLooking,
  isAnimating,
}: {
  isLooking: boolean;
  isAnimating: boolean;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      width="26"
      height="26"
      className={`transition-transform duration-300 ${
        isAnimating ? 'scale-110' : 'scale-100'
      }`}
      style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.08))' }}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* ── Tai trái ── */}
      <ellipse cx="10" cy="32" rx="7" ry="9" fill="#C8926A" />
      <ellipse cx="10" cy="32" rx="4.5" ry="6" fill="#E8B896" />

      {/* ── Tai phải ── */}
      <ellipse cx="54" cy="32" rx="7" ry="9" fill="#C8926A" />
      <ellipse cx="54" cy="32" rx="4.5" ry="6" fill="#E8B896" />

      {/* ── Đầu chính ── */}
      <ellipse cx="32" cy="30" rx="22" ry="22" fill="#D4956B" />

      {/* ── Mặt sáng hơn ── */}
      <ellipse cx="32" cy="34" rx="14" ry="12" fill="#F0C99A" />

      {/* ── Mũi ── */}
      <ellipse cx="32" cy="37" rx="4.5" ry="3" fill="#B87C52" />
      <ellipse cx="30.5" cy="36.5" rx="1.2" ry="1" fill="#8B5A35" />
      <ellipse cx="33.5" cy="36.5" rx="1.2" ry="1" fill="#8B5A35" />

      {/* ── Miệng ── */}
      <path
        d={isLooking ? 'M27 41.5 Q32 45.5 37 41.5' : 'M27 42.5 Q32 39.5 37 42.5'}
        stroke="#8B5A35"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
        className="transition-all duration-300"
      />

      {/* ═══════════════════════════════
          TRẠNG THÁI 1: ĐANG NHÌN (mắt mở)
      ════════════════════════════════ */}
      {isLooking && (
        <g>
          {/* Mắt trái */}
          <ellipse cx="24" cy="28" rx="5" ry="5.5" fill="white" />
          <ellipse cx="24.8" cy="28.5" rx="3" ry="3.2" fill="#3B2314" />
          <ellipse cx="25.5" cy="27.5" rx="1.2" ry="1.2" fill="white" />
          {/* Lông mày trái */}
          <path d="M19.5 22.5 Q24 21 28.5 22.5" stroke="#6B3E26" strokeWidth="1.5" fill="none" strokeLinecap="round" />

          {/* Mắt phải */}
          <ellipse cx="40" cy="28" rx="5" ry="5.5" fill="white" />
          <ellipse cx="40.8" cy="28.5" rx="3" ry="3.2" fill="#3B2314" />
          <ellipse cx="41.5" cy="27.5" rx="1.2" ry="1.2" fill="white" />
          {/* Lông mày phải */}
          <path d="M35.5 22.5 Q40 21 44.5 22.5" stroke="#6B3E26" strokeWidth="1.5" fill="none" strokeLinecap="round" />

          {/* Ánh sáng má */}
          <ellipse cx="19" cy="35" rx="3.5" ry="2.5" fill="#E09070" opacity="0.4" />
          <ellipse cx="45" cy="35" rx="3.5" ry="2.5" fill="#E09070" opacity="0.4" />
        </g>
      )}

      {/* ═══════════════════════════════
          TRẠNG THÁI 2: CHE MẮT (tay che)
      ════════════════════════════════ */}
      {!isLooking && (
        <g>
          {/* Mắt nhíu lại (đường cong nhỏ) */}
          <path d="M19.5 28 Q24 25 28.5 28" stroke="#5C3317" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M35.5 28 Q40 25 44.5 28" stroke="#5C3317" strokeWidth="2" fill="none" strokeLinecap="round" />

          {/* ── TAY TRÁI CHE MẮT ── */}
          {/* Cánh tay trái */}
          <path
            d="M5 42 Q12 30 22 26"
            stroke="#C8926A"
            strokeWidth="9"
            fill="none"
            strokeLinecap="round"
          />
          {/* Bàn tay trái (hình tròn to) */}
          <circle cx="22" cy="26" r="9" fill="#C8926A" />
          <circle cx="22" cy="26" r="6.5" fill="#D4A07A" />
          {/* Ngón tay trái */}
          <ellipse cx="15" cy="20" rx="3.5" ry="5" fill="#C8926A" transform="rotate(-30 15 20)" />
          <ellipse cx="20" cy="17" rx="3.5" ry="5.5" fill="#C8926A" transform="rotate(-10 20 17)" />
          <ellipse cx="26" cy="17" rx="3.5" ry="5.5" fill="#C8926A" transform="rotate(10 26 17)" />
          <ellipse cx="31" cy="19" rx="3" ry="5" fill="#C8926A" transform="rotate(25 31 19)" />

          {/* ── TAY PHẢI CHE MẮT ── */}
          {/* Cánh tay phải */}
          <path
            d="M59 42 Q52 30 42 26"
            stroke="#C8926A"
            strokeWidth="9"
            fill="none"
            strokeLinecap="round"
          />
          {/* Bàn tay phải */}
          <circle cx="42" cy="26" r="9" fill="#C8926A" />
          <circle cx="42" cy="26" r="6.5" fill="#D4A07A" />
          {/* Ngón tay phải */}
          <ellipse cx="49" cy="20" rx="3.5" ry="5" fill="#C8926A" transform="rotate(30 49 20)" />
          <ellipse cx="44" cy="17" rx="3.5" ry="5.5" fill="#C8926A" transform="rotate(10 44 17)" />
          <ellipse cx="38" cy="17" rx="3.5" ry="5.5" fill="#C8926A" transform="rotate(-10 38 17)" />
          <ellipse cx="33" cy="19" rx="3" ry="5" fill="#C8926A" transform="rotate(-25 33 19)" />

          {/* Má đỏ xấu hổ */}
          <ellipse cx="16" cy="36" rx="4" ry="2.5" fill="#E07060" opacity="0.45" />
          <ellipse cx="48" cy="36" rx="4" ry="2.5" fill="#E07060" opacity="0.45" />
        </g>
      )}

      {/* ── Tóc đầu ── */}
      <ellipse cx="32" cy="10" rx="14" ry="7" fill="#6B3E26" />
      <ellipse cx="18" cy="16" rx="6" ry="8" fill="#6B3E26" />
      <ellipse cx="46" cy="16" rx="6" ry="8" fill="#6B3E26" />
    </svg>
  );
}
