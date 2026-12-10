import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  user: mongoose.Types.ObjectId;
  type: string;
  title: string;
  message: string;
  relatedId: string;
  relatedModel: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true, enum: ['order', 'test-drive', 'rental', 'promotion', 'system'] },
  title: { type: String, required: true },
  message: { type: String, required: true },
  relatedId: { type: String, default: '' },
  relatedModel: { type: String, default: '' },
  isRead: { type: Boolean, default: false },
}, { timestamps: true });

NotificationSchema.index({ user: 1, createdAt: -1 });
NotificationSchema.index({ user: 1, isRead: 1 });

export default mongoose.model<INotification>('Notification', NotificationSchema);
