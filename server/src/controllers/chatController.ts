import { Request, Response } from 'express';
import ChatMessage from '../models/ChatMessage';
import User from '../models/User';

export const getChatRooms = async (req: Request, res: Response) => {
  try {
    const rooms = await ChatMessage.aggregate([
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$roomId',
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: { $cond: [{ $and: [{ $eq: ['$isRead', false] }, { $ne: ['$senderRole', 'admin'] }, { $ne: ['$senderRole', 'staff'] }] }, 1, 0] }
          }
        }
      },
      { $sort: { 'lastMessage.createdAt': -1 } }
    ]);

    const existingCustomerIds = new Set<string>();

    const populatedRooms = await Promise.all(rooms.map(async (room) => {
      const rawId = room._id.replace('chat_', '');
      let customer = null;
      if (rawId && rawId.length === 24) {
        existingCustomerIds.add(rawId);
        customer = await User.findById(rawId).select('name email avatar phone');
      }
      return {
        ...room,
        customer: customer || {
          _id: rawId,
          name: room.lastMessage?.senderName || 'Khách hàng',
          email: '',
        }
      };
    }));

    // Also fetch all other registered customers who haven't messaged yet
    const otherCustomers = await User.find({
      role: 'customer',
      _id: { $nin: Array.from(existingCustomerIds) }
    }).select('name email avatar phone').sort({ createdAt: -1 });

    const customerRooms = otherCustomers.map((cust) => ({
      _id: `chat_${cust._id}`,
      lastMessage: null,
      unreadCount: 0,
      customer: cust
    }));

    const allRooms = [...populatedRooms, ...customerRooms];

    res.status(200).json({ success: true, data: allRooms });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getChatMessages = async (req: Request, res: Response) => {
  try {
    const { roomId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;

    const messages = await ChatMessage.find({ roomId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    // Mark as read
    const userRole = (req as any).user.role;
    let updated = false;
    if (userRole === 'admin' || userRole === 'staff') {
      const result = await ChatMessage.updateMany(
        { roomId, isRead: false, senderRole: 'customer' },
        { $set: { isRead: true } }
      );
      if (result.modifiedCount > 0) updated = true;
    } else {
      const result = await ChatMessage.updateMany(
        { roomId, isRead: false, senderRole: { $in: ['admin', 'staff'] } },
        { $set: { isRead: true } }
      );
      if (result.modifiedCount > 0) updated = true;
    }

    const io = req.app.get('io');
    if (io && updated) {
      io.to(roomId).emit('messagesRead', { roomId });
    }

    res.status(200).json({ success: true, data: messages.reverse() });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const sendMessage = async (req: Request, res: Response) => {
  try {
    const { roomId } = req.params;
    const { message } = req.body;
    const user = (req as any).user;

    const newMessage = await ChatMessage.create({
      roomId,
      sender: user._id,
      senderName: user.name,
      senderRole: user.role,
      message,
    });

    const io = req.app.get('io');
    if (io) {
      // Emit to room for both customer and admin viewing this room
      io.to(roomId).emit('chatMessage', newMessage);
      io.to(roomId).emit('receiveMessage', newMessage); // For backward compatibility
      
      // If customer sent message, broadcast to admin channel so admin can update conversation list & badge
      if (user.role === 'customer' || !['admin', 'staff'].includes(user.role)) {
        io.to('admin_channel').emit('adminNewMessage', {
          roomId,
          message: newMessage,
        });
      }
    }

    res.status(201).json({ success: true, data: newMessage });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
