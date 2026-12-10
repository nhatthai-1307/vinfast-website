import mongoose, { Schema, Document } from 'mongoose';

export interface IShowroom extends Document {
  name: string;
  type: 'showroom' | 'charging-station';
  address: string;
  city: string;
  phone: string;
  lat: number;
  lng: number;
  openHours: string;
  services: string[];
  chargingPorts?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ShowroomSchema = new Schema({
  name: { type: String, required: true, trim: true },
  type: { type: String, required: true, enum: ['showroom', 'charging-station'] },
  address: { type: String, required: true },
  city: { type: String, required: true },
  phone: { type: String, default: '' },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  openHours: { type: String, default: '08:00 - 20:00' },
  services: [{ type: String }],
  chargingPorts: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model<IShowroom>('Showroom', ShowroomSchema);
