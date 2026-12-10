import { Response, NextFunction } from 'express';
import Order from '../models/Order';
import Car from '../models/Car';
import User from '../models/User';
import TestDrive from '../models/TestDrive';
import Rental from '../models/Rental';
import { AuthRequest } from '../middleware/auth';

// @desc    Get dashboard stats for admin
// @route   GET /api/dashboard/stats
// @access  Private/Admin
export const getStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // 1. Core KPIs
    const totalUsers = await User.countDocuments({ role: 'customer' });
    const totalCars = await Car.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalTestDrives = await TestDrive.countDocuments();
    const totalRentals = await Rental.countDocuments();

    // 2. Revenue calculation (Sum of deposit amounts of completed/confirmed/pending orders except cancelled)
    const activeOrders = await Order.find({ orderStatus: { $ne: 'cancelled' } }).populate('car');
    
    let totalDepositRevenue = 0;
    let totalCarSalesValue = 0;

    activeOrders.forEach((order: any) => {
      totalDepositRevenue += order.depositAmount || 0;
      if (order.car) {
        totalCarSalesValue += order.car.price || 0;
      }
    });

    const nonCancelledRentals = await Rental.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const totalRentalRevenue = nonCancelledRentals.length > 0 ? nonCancelledRentals[0].total : 0;

    const rentalStatusRaw = await Rental.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const rentalStatusDistribution = rentalStatusRaw.map(item => ({
      name: item._id,
      value: item.count
    }));

    const orderStatusRaw = await Order.aggregate([
      { $group: { _id: '$orderStatus', count: { $sum: 1 } } }
    ]);
    const orderStatusDistribution = orderStatusRaw.map(item => ({
      name: item._id,
      value: item.count
    }));

    // 3. Get recent 5 orders
    const recentOrders = await Order.find()
      .populate('car')
      .sort({ createdAt: -1 })
      .limit(5);

    // 4. Get recent 5 test drive bookings
    const recentTestDrives = await TestDrive.find()
      .populate('car')
      .sort({ createdAt: -1 })
      .limit(5);

    // 5. Chart Data: Sales per car model
    const carSalesMap: { [key: string]: number } = {};
    activeOrders.forEach((order: any) => {
      if (order.car) {
        carSalesMap[order.car.name] = (carSalesMap[order.car.name] || 0) + 1;
      }
    });

    const carSalesData = Object.keys(carSalesMap).map(key => ({
      name: key,
      value: carSalesMap[key]
    }));

    // Top selling cars
    const topSellingCarsRaw = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      { $group: { _id: '$car', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'cars',
          localField: '_id',
          foreignField: '_id',
          as: 'carDetails'
        }
      },
      { $unwind: '$carDetails' },
      {
        $project: {
          name: '$carDetails.name',
          count: 1,
          _id: 0
        }
      }
    ]);
    const topSellingCars = topSellingCarsRaw.length > 0 ? topSellingCarsRaw : [];


    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const orderAgg = await Order.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo }, orderStatus: { $ne: 'cancelled' } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, revenue: { $sum: '$depositAmount' } } }
    ]);

    const rentalAgg = await Rental.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo }, status: { $ne: 'cancelled' } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, revenue: { $sum: '$totalAmount' } } }
    ]);

    const userRegAgg = await User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo }, role: 'customer' } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } }
    ]);

    const revenueMap: { [key: string]: number } = {};
    const userRegMap: { [key: string]: number } = {};

    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      revenueMap[monthStr] = 0;
      userRegMap[monthStr] = 0;
    }

    orderAgg.forEach(item => { if (revenueMap[item._id] !== undefined) revenueMap[item._id] += item.revenue; });
    rentalAgg.forEach(item => { if (revenueMap[item._id] !== undefined) revenueMap[item._id] += item.revenue; });
    userRegAgg.forEach(item => { if (userRegMap[item._id] !== undefined) userRegMap[item._id] += item.count; });

    const monthlyRevenue = Object.keys(revenueMap).sort().map(key => {
      const [year, month] = key.split('-');
      return { month: `T${month}`, revenue: revenueMap[key] };
    });

    const userRegistrationTrend = Object.keys(userRegMap).sort().map(key => {
      const [year, month] = key.split('-');
      return { month: `T${month}`, users: userRegMap[key] };
    });

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalCars,
        totalOrders,
        totalTestDrives,
        totalRentals,
        totalDepositRevenue,
        totalCarSalesValue,
        totalRentalRevenue
      },
      charts: {
        carSalesData: carSalesData.length > 0 ? carSalesData : topSellingCarsRaw.map(c => ({name: c.name, value: c.count})), // fallback or just empty
        monthlyRevenue,
        rentalStatusDistribution,
        orderStatusDistribution,
        topSellingCars,
        userRegistrationTrend
      },
      recentOrders,
      recentTestDrives
    });
  } catch (error) {
    next(error);
  }
};
