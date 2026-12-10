import { Request, Response } from 'express';
import Showroom from '../models/Showroom';

export const getShowrooms = async (req: Request, res: Response) => {
  try {
    const { city, type, search, all } = req.query;
    const filter: any = all === 'true' ? {} : { isActive: true };

    if (city && city !== 'Tất cả') {
      filter.city = city;
    }
    
    if (type && type !== 'all') {
      filter.type = type;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } }
      ];
    }

    const showrooms = await Showroom.find(filter).sort({ createdAt: -1 });
    res.json(showrooms);
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getShowroomById = async (req: Request, res: Response) => {
  try {
    const showroom = await Showroom.findById(req.params.id);
    if (!showroom) return res.status(404).json({ success: false, message: 'Not found' });
    res.json(showroom);
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createShowroom = async (req: Request, res: Response) => {
  try {
    const showroom = new Showroom(req.body);
    await showroom.save();
    res.status(201).json({ success: true, showroom });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateShowroom = async (req: Request, res: Response) => {
  try {
    const showroom = await Showroom.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!showroom) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, showroom });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteShowroom = async (req: Request, res: Response) => {
  try {
    const showroom = await Showroom.findByIdAndDelete(req.params.id);
    if (!showroom) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, message: 'Deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
