import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import api from '../../services/api';
import { useAuthStore } from '../../store/useAuthStore';
import { 
  MessageSquare, Send, User, Check, CheckCheck, 
  Search, Phone, Mail, RefreshCw, Sparkles, AlertCircle 
} from 'lucide-react';
import { format } from 'date-fns';

interface Room {
  _id: string;
  lastMessage: any;
  unreadCount: number;
  customer?: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    avatar?: string;
  };
}

interface MessageItem {
  _id: string;
  roomId: string;
  sender: string;
  senderName: string;
  senderRole: string;
  message: string;
  isRead?: boolean;
  createdAt: string;
}

// Gentle notification chime for admin
const playAdminChime = () => {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
    osc.frequency.exponentialRampToValueAtTime(987.77, ctx.currentTime + 0.1); // B5

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // Ignore audio restrictions
  }
};

export default function AdminChat() {
  const { user } = useAuthStore();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [input, setInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [isCustomerTyping, setIsCustomerTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const customerTypingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const scrollToBottom = useCallback((smooth = true) => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
    }, 80);
  }, []);

  const fetchRooms = useCallback(async () => {
    try {
      const res = await api.get('/chat/rooms');
      setRooms(res.data.data || []);
    } catch (error) {
      console.error('Error fetching chat rooms', error);
    } finally {
      setLoadingRooms(false);
    }
  }, []);

  // Initialize socket and listeners
  useEffect(() => {
    fetchRooms();

    const socketUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
    const token = localStorage.getItem('accessToken');

    const socket = io(socketUrl, {
      auth: { token },
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    // Join admin broadcast channel
    socket.emit('joinAdminChannel');

    // Handle incoming messages from any customer across system
    socket.on('adminNewMessage', (data: { roomId: string; message: any }) => {
      playAdminChime();
      fetchRooms();

      // If this message belongs to currently open room, append it directly
      setSelectedRoom((currentSelectedRoom) => {
        if (currentSelectedRoom === data.roomId) {
          setMessages((prev) => {
            if (prev.some((m) => m._id === data.message._id)) return prev;
            return [...prev, data.message];
          });
          scrollToBottom();

          // Mark read
          api.get(`/chat/${data.roomId}/messages`).catch(() => {});
          socket.emit('markRead', { roomId: data.roomId });
        }
        return currentSelectedRoom;
      });
    });

    // Handle messages in current room
    socket.on('chatMessage', (newMsg: MessageItem) => {
      setSelectedRoom((currentSelectedRoom) => {
        if (currentSelectedRoom === newMsg.roomId) {
          setMessages((prev) => {
            if (prev.some((m) => m._id === newMsg._id)) return prev;
            return [...prev, newMsg];
          });
          scrollToBottom();
        }
        return currentSelectedRoom;
      });
    });

    // Customer typing indicator
    socket.on('userTyping', (data: { roomId: string; senderRole?: string }) => {
      setSelectedRoom((currentSelectedRoom) => {
        if (currentSelectedRoom === data.roomId && data.senderRole !== 'admin' && data.senderRole !== 'staff') {
          setIsCustomerTyping(true);
          scrollToBottom();

          if (customerTypingTimeoutRef.current) clearTimeout(customerTypingTimeoutRef.current);
          customerTypingTimeoutRef.current = setTimeout(() => {
            setIsCustomerTyping(false);
          }, 3000);
        }
        return currentSelectedRoom;
      });
    });

    socket.on('userStopTyping', (data: { roomId: string }) => {
      setSelectedRoom((currentSelectedRoom) => {
        if (currentSelectedRoom === data.roomId) {
          setIsCustomerTyping(false);
        }
        return currentSelectedRoom;
      });
    });

    // Messages marked as read by customer
    socket.on('messagesRead', (data: { roomId: string }) => {
      setSelectedRoom((currentSelectedRoom) => {
        if (currentSelectedRoom === data.roomId) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.senderRole === 'admin' || msg.senderRole === 'staff' ? { ...msg, isRead: true } : msg
            )
          );
        }
        return currentSelectedRoom;
      });
    });

    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      if (customerTypingTimeoutRef.current) clearTimeout(customerTypingTimeoutRef.current);
      socket.disconnect();
    };
  }, [fetchRooms, scrollToBottom]);

  // Select room handler
  const selectRoom = async (roomId: string) => {
    if (selectedRoom === roomId) return;

    if (socketRef.current) {
      if (selectedRoom) {
        socketRef.current.emit('leaveRoom', selectedRoom);
      }
      socketRef.current.emit('joinRoom', roomId);
      socketRef.current.emit('markRead', { roomId });
    }

    setSelectedRoom(roomId);
    setIsCustomerTyping(false);
    setLoadingMessages(true);

    try {
      const res = await api.get(`/chat/${roomId}/messages`);
      setMessages(res.data.data || []);
      scrollToBottom(false);

      // Reset unread count locally for this room
      setRooms((prev) =>
        prev.map((r) => (r._id === roomId ? { ...r, unreadCount: 0 } : r))
      );
    } catch (error) {
      console.error('Error fetching messages for room', error);
    } finally {
      setLoadingMessages(false);
    }
  };

  // Handle typing debounce from admin
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInput(val);

    if (!socketRef.current || !selectedRoom || !user) return;

    socketRef.current.emit('typing', {
      roomId: selectedRoom,
      senderName: user.name,
      senderRole: user.role,
    });

    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socketRef.current?.emit('stopTyping', { roomId: selectedRoom });
    }, 1500);
  };

  const handleSend = async () => {
    if (!input.trim() || !selectedRoom) return;

    const msgText = input.trim();
    setInput('');

    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    socketRef.current?.emit('stopTyping', { roomId: selectedRoom });

    try {
      const res = await api.post(`/chat/${selectedRoom}/messages`, { message: msgText });
      const createdMsg = res.data.data;
      if (createdMsg) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === createdMsg._id)) return prev;
          return [...prev, createdMsg];
        });
        scrollToBottom();
      }
      fetchRooms();
    } catch (error) {
      console.error('Failed to send admin message', error);
    }
  };

  const selectedRoomData = rooms.find((r) => r._id === selectedRoom);

  const filteredRooms = rooms.filter((room) => {
    const q = searchQuery.toLowerCase();
    const name = room.customer?.name?.toLowerCase() || '';
    const email = room.customer?.email?.toLowerCase() || '';
    return name.includes(q) || email.includes(q);
  });

  const totalUnread = rooms.reduce((acc, curr) => acc + (curr.unreadCount || 0), 0);

  return (
    <div className="h-[calc(100vh-7.5rem)] bg-white rounded-2xl border border-gray-200 shadow-sm flex overflow-hidden">
      {/* Left Panel: Conversation List */}
      <div className="w-80 md:w-96 border-r border-gray-200 flex flex-col bg-gray-50/50">
        {/* Panel Header */}
        <div className="p-4 border-b border-gray-200 bg-white">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <MessageSquare className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-gray-900">Chat Tư Vấn</h2>
            </div>
            {totalUnread > 0 && (
              <span className="px-2.5 py-0.5 bg-red-500 text-white rounded-full text-xs font-bold shadow-xs">
                {totalUnread} mới
              </span>
            )}
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm khách hàng theo tên, email..."
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-all placeholder-gray-400"
            />
          </div>
        </div>

        {/* Room List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
          {loadingRooms ? (
            <div className="p-8 text-center text-gray-400 text-xs flex flex-col items-center gap-2">
              <div className="animate-spin w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full" />
              Đang tải danh sách...
            </div>
          ) : filteredRooms.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-xs">
              {searchQuery ? 'Không tìm thấy cuộc trò chuyện phù hợp' : 'Chưa có cuộc trò chuyện nào'}
            </div>
          ) : (
            filteredRooms.map((room) => {
              const isSelected = selectedRoom === room._id;
              const hasUnread = room.unreadCount > 0;

              return (
                <button
                  key={room._id}
                  onClick={() => selectRoom(room._id)}
                  className={`w-full text-left p-3 rounded-xl transition-all flex gap-3 items-center border ${
                    isSelected
                      ? 'bg-blue-50 border-blue-200 shadow-xs'
                      : 'bg-white hover:bg-gray-100/80 border-transparent hover:border-gray-200'
                  }`}
                >
                  {/* Customer Avatar */}
                  <div className="relative flex-shrink-0">
                    {room.customer?.avatar ? (
                      <img
                        src={room.customer.avatar}
                        alt="avatar"
                        className="w-11 h-11 rounded-full object-cover border border-gray-200"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
                        {room.customer?.name ? room.customer.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                    )}
                    {hasUnread && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center shadow-xs">
                        {room.unreadCount > 9 ? '9+' : room.unreadCount}
                      </span>
                    )}
                  </div>

                  {/* Customer Info & Last Message */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-0.5">
                      <span className={`text-xs truncate ${isSelected ? 'font-bold text-blue-900' : 'font-semibold text-gray-900'}`}>
                        {room.customer?.name || 'Khách vãng lai'}
                      </span>
                      <span className="text-[10px] text-gray-400 whitespace-nowrap ml-2">
                        {room.lastMessage?.createdAt ? format(new Date(room.lastMessage.createdAt), 'HH:mm') : ''}
                      </span>
                    </div>

                    <p className={`text-xs truncate ${hasUnread ? 'font-bold text-gray-900' : 'text-gray-500'}`}>
                      {room.lastMessage?.senderRole === 'admin' || room.lastMessage?.senderRole === 'staff'
                        ? 'Bạn: '
                        : ''}
                      {room.lastMessage?.message || 'Chưa có tin nhắn'}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Panel: Chat Room View */}
      <div className="flex-1 flex flex-col bg-white">
        {selectedRoom ? (
          <>
            {/* Chat Room Header */}
            <div className="px-6 py-3.5 border-b border-gray-200 bg-white flex items-center justify-between shadow-2xs">
              <div className="flex items-center gap-3">
                <div className="relative">
                  {selectedRoomData?.customer?.avatar ? (
                    <img
                      src={selectedRoomData.customer.avatar}
                      alt="avatar"
                      className="w-10 h-10 rounded-full object-cover border border-gray-200"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                      {selectedRoomData?.customer?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
                    {selectedRoomData?.customer?.name || 'Khách hàng'}
                    <span className="text-[10px] font-medium px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full border border-blue-200">
                      Khách hàng
                    </span>
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                    {selectedRoomData?.customer?.email && (
                      <span className="flex items-center gap-1">
                        <Mail className="w-3 h-3 text-gray-400" />
                        {selectedRoomData.customer.email}
                      </span>
                    )}
                    {selectedRoomData?.customer?.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3 text-gray-400" />
                        {selectedRoomData.customer.phone}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={() => selectRoom(selectedRoom)}
                title="Làm mới cuộc trò chuyện"
                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-3.5 bg-gray-50/60 custom-scrollbar">
              {loadingMessages ? (
                <div className="h-full flex items-center justify-center text-xs text-gray-400 gap-2">
                  <div className="animate-spin w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full" />
                  Đang tải tin nhắn...
                </div>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 text-xs">
                  <MessageSquare className="w-8 h-8 text-gray-300 mb-2" />
                  Chưa có tin nhắn nào trong cuộc trò chuyện này.
                </div>
              ) : (
                messages.map((msg, idx) => {
                  const isAdmin = msg.senderRole === 'admin' || msg.senderRole === 'staff';
                  return (
                    <div
                      key={msg._id || idx}
                      className={`flex gap-2 ${isAdmin ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isAdmin && (
                        <div className="w-7 h-7 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-1">
                          {msg.senderName?.charAt(0).toUpperCase() || 'K'}
                        </div>
                      )}

                      <div className={`flex flex-col max-w-[70%] ${isAdmin ? 'items-end' : 'items-start'}`}>
                        {!isAdmin && (
                          <span className="text-[10px] text-gray-500 font-medium mb-1 ml-1">
                            {msg.senderName || 'Khách hàng'}
                          </span>
                        )}
                        <div
                          className={`rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-2xs ${
                            isAdmin
                              ? 'bg-blue-600 text-white rounded-br-xs font-normal'
                              : 'bg-white text-gray-900 rounded-bl-xs border border-gray-200/90'
                          }`}
                        >
                          {msg.message}
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-1 px-1">
                          <span>{msg.createdAt ? format(new Date(msg.createdAt), 'HH:mm') : ''}</span>
                          {isAdmin && (
                            msg.isRead ? (
                              <span title="Khách đã xem"><CheckCheck className="w-3.5 h-3.5 text-blue-500" /></span>
                            ) : (
                              <span title="Đã gửi"><Check className="w-3.5 h-3.5 text-gray-400" /></span>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              {/* Customer Typing Indicator */}
              {isCustomerTyping && (
                <div className="flex gap-2 items-center text-xs text-gray-500 pl-1 animate-fade-in">
                  <div className="w-6 h-6 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-[10px] font-bold">
                    K
                  </div>
                  <div className="bg-white border border-gray-200 px-3 py-1.5 rounded-2xl rounded-bl-xs shadow-2xs flex items-center gap-1.5">
                    <span className="text-[11px] text-gray-500">Khách hàng đang soạn tin</span>
                    <span className="flex gap-1 items-center">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="p-4 border-t border-gray-200 bg-white">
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
                  placeholder="Nhập tin nhắn phản hồi cho khách hàng (Enter để gửi)..."
                  className="flex-1 bg-gray-50 border border-gray-200 text-gray-900 px-4 py-2.5 text-xs rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all placeholder-gray-400"
                />
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="bg-blue-600 hover:bg-blue-700 active:scale-95 text-white px-5 py-2.5 rounded-xl font-semibold text-xs flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm shadow-blue-500/20"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Gửi</span>
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-gray-50/40">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 shadow-sm border border-blue-100">
              <MessageSquare className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-gray-800 text-base mb-1">Kênh Chat Hỗ Trợ Khách Hàng</h3>
            <p className="text-xs text-gray-500 max-w-sm leading-relaxed mb-4">
              Chọn một khách hàng từ danh sách bên trái để xem lịch sử trò chuyện và phản hồi realtime.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Hệ thống Socket.io đang kết nối sẵn sàng</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
