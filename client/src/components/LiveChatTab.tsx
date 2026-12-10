import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import api from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';
import { Send, User as UserIcon, LogIn, Check, CheckCheck, Sparkles, Headphones } from 'lucide-react';
import { format } from 'date-fns';

interface ChatMessage {
  _id: string;
  roomId: string;
  sender: string;
  senderName: string;
  senderRole: string;
  message: string;
  isRead?: boolean;
  createdAt: string;
}

// Web Audio API notification sound (gentle chime)
const playChime = () => {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08); // A5
    
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // Ignore audio autoplay restrictions
  }
};

const QUICK_QUESTIONS = [
  'Bảng giá xe VinFast VF 7 mới nhất',
  'Chính sách thuê pin & sạc xe',
  'Đăng ký lái thử tại nhà',
  'Tư vấn gói hỗ trợ trả góp 0%',
];

export default function LiveChatTab() {
  const { user } = useAuthStore();
  const { t } = useLanguageStore();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [isStaffTyping, setIsStaffTyping] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const myTypingTimerRef = useRef<NodeJS.Timeout | null>(null);

  const currentUserId = user?.id || (user as any)?._id;
  const roomId = currentUserId ? `chat_${currentUserId}` : null;

  const scrollToBottom = useCallback((smooth = true) => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
    }, 80);
  }, []);

  useEffect(() => {
    if (!user || !roomId) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    const fetchMessages = async () => {
      try {
        const res = await api.get(`/chat/${roomId}/messages`);
        if (isMounted) {
          setMessages(res.data.data || []);
          scrollToBottom(false);
        }
      } catch (error) {
        console.error('Error fetching chat messages', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchMessages();

    // Setup Socket.io connection
    const token = localStorage.getItem('accessToken');
    const socketUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

    const socket = io(socketUrl, {
      query: { roomId },
      auth: { token },
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    // Explicitly join room
    socket.emit('joinRoom', roomId);

    // Receive message
    socket.on('chatMessage', (newMsg: ChatMessage) => {
      if (newMsg.roomId === roomId) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === newMsg._id)) return prev;
          return [...prev, newMsg];
        });

        // If message is from staff/admin, play chime
        if (newMsg.senderRole === 'admin' || newMsg.senderRole === 'staff') {
          playChime();
          setIsStaffTyping(false);
        }

        scrollToBottom();
      }
    });

    // Staff typing indicator
    socket.on('userTyping', (data: { roomId: string; senderRole?: string }) => {
      if (data.roomId === roomId && (data.senderRole === 'admin' || data.senderRole === 'staff')) {
        setIsStaffTyping(true);
        scrollToBottom();

        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
          setIsStaffTyping(false);
        }, 3000);
      }
    });

    socket.on('userStopTyping', (data: { roomId: string }) => {
      if (data.roomId === roomId) {
        setIsStaffTyping(false);
      }
    });

    // Messages marked as read
    socket.on('messagesRead', (data: { roomId: string }) => {
      if (data.roomId === roomId) {
        setMessages((prev) =>
          prev.map((msg) => (msg.sender === currentUserId ? { ...msg, isRead: true } : msg))
        );
      }
    });

    return () => {
      isMounted = false;
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (myTypingTimerRef.current) clearTimeout(myTypingTimerRef.current);
      socket.disconnect();
    };
  }, [user, roomId, scrollToBottom]);

  // Handle typing debounce
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInput(value);

    if (!socketRef.current || !roomId || !user) return;

    socketRef.current.emit('typing', {
      roomId,
      senderName: user.name,
      senderRole: user.role,
    });

    if (myTypingTimerRef.current) clearTimeout(myTypingTimerRef.current);
    myTypingTimerRef.current = setTimeout(() => {
      socketRef.current?.emit('stopTyping', { roomId });
    }, 1500);
  };

  const handleSend = async (customText?: string) => {
    const msgText = (customText || input).trim();
    if (!msgText || !user || !roomId) return;

    if (!customText) setInput('');

    // Emit stop typing immediately
    if (myTypingTimerRef.current) clearTimeout(myTypingTimerRef.current);
    socketRef.current?.emit('stopTyping', { roomId });

    try {
      const res = await api.post(`/chat/${roomId}/messages`, { message: msgText });
      const createdMsg = res.data.data;
      if (createdMsg) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === createdMsg._id)) return prev;
          return [...prev, createdMsg];
        });
        scrollToBottom();
      }
    } catch (error) {
      console.error('Failed to send message', error);
    }
  };

  if (!user) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-gray-50/70">
        <div className="w-16 h-16 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center mb-4 text-blue-600 shadow-sm">
          <Headphones className="w-8 h-8" />
        </div>
        <h3 className="font-bold text-gray-900 text-base mb-1.5">{t('livechat.loginTitle')}</h3>
        <p className="text-xs text-gray-500 mb-6 max-w-xs leading-relaxed">
          {t('livechat.loginDesc')}
        </p>
        <a
          href="/login"
          className="bg-blue-600 text-white px-6 py-2.5 rounded-xl text-xs font-semibold hover:bg-blue-700 active:scale-95 transition-all shadow-md shadow-blue-500/20 flex items-center gap-2"
        >
          <LogIn className="w-4 h-4" /> {t('livechat.loginBtn')}
        </a>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center gap-3 bg-gray-50/70">
        <div className="animate-spin w-7 h-7 border-3 border-blue-600 border-t-transparent rounded-full" />
        <span className="text-xs text-gray-400 font-medium">{t('livechat.loading')}</span>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full bg-slate-50">
      {/* Consultant Online Status Bar */}
      <div className="px-4 py-2.5 bg-white border-b border-gray-100 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shadow-sm">
              VF
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full" />
          </div>
          <div>
            <div className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
              {t('livechat.staffName')}
              <span className="text-[10px] font-normal px-1.5 py-0.2 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-200">
                Online
              </span>
            </div>
            <p className="text-[10px] text-gray-400">{t('livechat.responseTime')}</p>
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {messages.length === 0 ? (
          <div className="py-6 px-2 text-center">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
              <Sparkles className="w-6 h-6" />
            </div>
            <h4 className="text-xs font-bold text-gray-800 mb-1">{t('livechat.hello')} {user.name}!</h4>
            <p className="text-xs text-gray-500 max-w-xs mx-auto mb-4 leading-relaxed">
              {t('livechat.emptyDesc')}
            </p>

            <div className="space-y-1.5 max-w-xs mx-auto text-left">
              {QUICK_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(q)}
                  className="w-full text-left text-xs bg-white hover:bg-blue-50 text-gray-700 hover:text-blue-700 p-2.5 rounded-xl border border-gray-200/80 hover:border-blue-300 transition-all flex items-center justify-between group shadow-2xs"
                >
                  <span className="truncate">{q}</span>
                  <Send className="w-3 h-3 text-gray-400 group-hover:text-blue-600 flex-shrink-0 ml-2" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isMe = msg.sender === currentUserId;
            return (
              <div key={msg._id || idx} className={`flex gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}>
                {!isMe && (
                  <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center flex-shrink-0 mt-1 shadow-xs text-[11px] font-bold">
                    VF
                  </div>
                )}

                <div className={`flex flex-col max-w-[80%] ${isMe ? 'items-end' : 'items-start'}`}>
                  {!isMe && (
                    <span className="text-[10px] font-medium text-gray-500 mb-1 ml-1">
                      {msg.senderName || t('livechat.staffName')}
                    </span>
                  )}
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                      isMe
                        ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-br-xs'
                        : 'bg-white text-gray-800 rounded-bl-xs border border-gray-100/90'
                    }`}
                  >
                    {msg.message}
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-1 px-1">
                    <span>{msg.createdAt ? format(new Date(msg.createdAt), 'HH:mm') : ''}</span>
                    {isMe && (
                      msg.isRead ? (
                        <span title="Đã xem"><CheckCheck className="w-3 h-3 text-blue-500" /></span>
                      ) : (
                        <span title="Đã gửi"><Check className="w-3 h-3 text-gray-400" /></span>
                      )
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}

        {/* Staff Typing Indicator */}
        {isStaffTyping && (
          <div className="flex gap-2 items-center text-xs text-gray-500 animate-fade-in pl-1">
            <div className="w-6 h-6 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-bold">
              VF
            </div>
            <div className="bg-white border border-gray-200/80 px-3 py-1.5 rounded-2xl rounded-bl-xs shadow-2xs flex items-center gap-1">
              <span className="text-[11px] text-gray-500">{t('livechat.typing')}</span>
              <span className="flex gap-1 items-center ml-1">
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-3 bg-white border-t border-gray-100">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2 items-center"
        >
          <input
            type="text"
            value={input}
            onChange={handleInputChange}
            placeholder={t('livechat.placeholder')}
            className="flex-1 bg-gray-50 border border-gray-200 focus:border-blue-500 focus:bg-white text-gray-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none placeholder-gray-400 transition-all"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="bg-blue-600 hover:bg-blue-700 active:scale-95 text-white p-2.5 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm shadow-blue-500/20"
            title="Gửi"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
