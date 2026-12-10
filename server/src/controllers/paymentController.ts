import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { VNPay, ignoreLogger } from 'vnpay';
import Order from '../models/Order';
import Car from '../models/Car';
import { AuthRequest } from '../middleware/auth';
import sendEmail from '../utils/sendEmail';

// Initialize VNPay instance
const vnpay = new VNPay({
  tmnCode: process.env.VNP_TMN_CODE || 'CGXZLS0Z',
  secureSecret: process.env.VNP_HASH_SECRET || 'XNBCJFAEZJHL2KHVUZZXBHRAVELKMF0W',
  vnpayHost: 'https://sandbox.vnpayment.vn',
  testMode: true,
  hashAlgorithm: 'SHA512' as any,
  enableLog: false,
  loggerFn: ignoreLogger,
});

// @desc    Create VNPay Payment URL
// @route   POST /api/payment/create_payment_url
// @access  Public (Guest or logged in user)
export const createPaymentUrl = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {
      customerInfo,
      carId,
      selectedColor,
      purchaseOption,
      paymentMethod,
      installmentDetails,
      showroom,
      depositAmount,
      bankCode,
    } = req.body;

    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy dòng xe cần đặt cọc' });
    }

    if (car.stock <= 0) {
      return res.status(400).json({ success: false, message: 'Rất tiếc, dòng xe này hiện đã hết hàng trong kho' });
    }

    const orderNumber = `VF-${Math.floor(100000 + Math.random() * 900000)}`;
    const finalDeposit = Number(depositAmount) || 10000000;

    const defaultColor = (car.colors && car.colors.length > 0) ? car.colors[0].name : 'Trắng / Mặc định';
    const colorToSave = selectedColor || defaultColor;

    // Create Order with pending status
    const orderData: any = {
      orderNumber,
      customerInfo,
      car: carId,
      selectedColor: colorToSave,
      purchaseOption: purchaseOption || 'rent-battery',
      paymentMethod: paymentMethod || 'full-payment',
      showroom: showroom || 'VinFast Showroom Landmark 81, TP.HCM',
      depositAmount: finalDeposit,
      paymentStatus: 'pending',
      orderStatus: 'pending',
    };

    if (req.user) {
      orderData.user = req.user.id;
    }

    if (paymentMethod === 'installment') {
      orderData.installmentDetails = installmentDetails;
    }

    const order = await Order.create(orderData);

    const returnUrl = process.env.VNP_RETURN_URL || 'http://localhost:5000/api/payment/vnpay_return';
    const ipAddr =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
      req.socket.remoteAddress ||
      '127.0.0.1';
    const cleanIp = ipAddr.includes('::') ? '127.0.0.1' : ipAddr;

    const paymentUrl = vnpay.buildPaymentUrl({
      vnp_Amount: finalDeposit,
      vnp_IpAddr: cleanIp,
      vnp_TxnRef: orderNumber,
      vnp_OrderInfo: `Thanh toan dat coc xe ${car.name} - Ma don ${orderNumber}`,
      vnp_OrderType: 'other' as any,
      vnp_ReturnUrl: returnUrl,
      vnp_Locale: 'vn' as any,
      ...(bankCode ? { vnp_BankCode: bankCode } : {}),
    });

    res.json({
      success: true,
      paymentUrl,
      orderNumber,
      orderId: order._id,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    VNPay Return URL callback handler
// @route   GET /api/payment/vnpay_return
// @access  Public
export const vnpayReturn = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = req.query as Record<string, any>;
    const verifyResult = vnpay.verifyReturnUrl(query as any);

    const orderNumber = query.vnp_TxnRef;
    const responseCode = query.vnp_ResponseCode;
    const transactionNo = query.vnp_TransactionNo || '';
    const bankCode = query.vnp_BankCode || '';
    const payDate = query.vnp_PayDate || '';
    const amount = Number(query.vnp_Amount) / 100;

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

    // Verify hash checksum
    if (!verifyResult.isVerified) {
      console.error('VNPay Checksum verification failed!');
      return res.redirect(`${frontendUrl}/payment-result?status=checksum_failed&orderNumber=${orderNumber}`);
    }

    const order = await Order.findOne({ orderNumber }).populate('car');
    if (!order) {
      return res.redirect(`${frontendUrl}/payment-result?status=not_found&orderNumber=${orderNumber}`);
    }

    // Response code '00' = Success
    if (responseCode === '00' && verifyResult.isSuccess) {
      order.paymentStatus = 'paid';
      order.orderStatus = 'confirmed';
      order.vnpayTransactionId = transactionNo;
      order.vnpayBankCode = bankCode;
      order.vnpayPayDate = payDate;
      await order.save();

      // Decrease Car stock
      if (order.car) {
        const car = await Car.findById(order.car);
        if (car && car.stock > 0) {
          car.stock -= 1;
          await car.save();
        }
      }

      // Send confirmation email
      try {
        const carName = (order.car as any)?.name || 'VinFast Electric Car';
        const carPrice = (order.car as any)?.price || 0;
        const formattedPrice = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(carPrice);
        const formattedDeposit = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.depositAmount);

        const customerName = order.customerInfo?.name || 'Quý khách';
        const customerEmail = order.customerInfo?.email;

        const emailSubject = `[VinFast] Xác nhận thanh toán đặt cọc thành công qua VNPAY - Đơn hàng ${orderNumber}`;
        const emailHtml = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
            <h2 style="color: #103F91; border-bottom: 2px solid #103F91; padding-bottom: 10px;">THANH TOÁN ĐẶT CỌC THÀNH CÔNG QUA VNPAY</h2>
            <p>Kính chào quý khách <strong>${customerName}</strong>,</p>
            <p>VinFast xin trân trọng thông báo giao dịch đặt cọc trực tuyến của quý khách qua cổng <strong>VNPAY</strong> đã được xử lý thành công.</p>
            
            <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
              <tr style="background-color: #f8f9fa;">
                <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Mã đơn hàng</th>
                <td style="padding: 10px; border: 1px solid #ddd;"><strong>${orderNumber}</strong></td>
              </tr>
              <tr>
                <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Mã giao dịch VNPAY</th>
                <td style="padding: 10px; border: 1px solid #ddd; color: #2563eb;"><strong>${transactionNo}</strong></td>
              </tr>
              <tr style="background-color: #f8f9fa;">
                <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Ngân hàng thanh toán</th>
                <td style="padding: 10px; border: 1px solid #ddd;">${bankCode}</td>
              </tr>
              <tr>
                <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Mẫu xe đặt cọc</th>
                <td style="padding: 10px; border: 1px solid #ddd;">${carName} (${order.selectedColor})</td>
              </tr>
              <tr style="background-color: #f8f9fa;">
                <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Số tiền đặt cọc đã thanh toán</th>
                <td style="padding: 10px; border: 1px solid #ddd; color: #22c55e;"><strong>${formattedDeposit}</strong></td>
              </tr>
              <tr>
                <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Trạng thái đơn hàng</th>
                <td style="padding: 10px; border: 1px solid #ddd; color: #2563eb;"><strong>Đã xác nhận cọc</strong></td>
              </tr>
              <tr style="background-color: #f8f9fa;">
                <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Showroom nhận xe</th>
                <td style="padding: 10px; border: 1px solid #ddd;">${order.showroom}</td>
              </tr>
            </table>
            
            <p>Nhân viên tư vấn của VinFast sẽ liên hệ với quý khách trong vòng 24 giờ để hỗ trợ làm hợp đồng và bàn giao xe.</p>
            <p style="margin-top: 30px; font-size: 12px; color: #666; border-top: 1px solid #eee; padding-top: 10px;">
              Cảm ơn quý khách đã tin tưởng và đồng hành cùng VinFast Electric Auto!
            </p>
          </div>
        `;

        if (customerEmail) {
          await sendEmail({
            email: customerEmail,
            subject: emailSubject,
            message: `Thanh toán VNPAY thành công cho đơn cọc xe VinFast ${carName}. Mã đơn: ${orderNumber}. Mã GD VNPAY: ${transactionNo}.`,
            html: emailHtml,
          });
        }
      } catch (mailErr) {
        console.error('Error sending confirmation email:', mailErr);
      }

      // Realtime notification via Socket.IO
      const io = req.app.get('io');
      if (io) {
        io.emit('newOrder', {
          orderNumber,
          carName: (order.car as any)?.name || 'VinFast',
          customerName: order.customerInfo?.name || 'Khách hàng',
          depositAmount: order.depositAmount,
          paymentStatus: 'paid',
          createdAt: new Date(),
        });
      }

      return res.redirect(
        `${frontendUrl}/payment-result?status=success&orderNumber=${orderNumber}&amount=${amount}&transactionNo=${transactionNo}&bankCode=${bankCode}`
      );
    } else {
      // Payment Failed or Cancelled by User
      order.paymentStatus = 'failed';
      await order.save();

      return res.redirect(
        `${frontendUrl}/payment-result?status=failed&orderNumber=${orderNumber}&responseCode=${responseCode}`
      );
    }
  } catch (error) {
    next(error);
  }
};

// Helper: Get MoMo Sandbox credentials
const getMomoConfig = () => ({
  partnerCode: process.env.MOMO_PARTNER_CODE || 'MOMO',
  accessKey: process.env.MOMO_ACCESS_KEY || 'F8BBA842ECF85',
  secretKey: process.env.MOMO_SECRET_KEY || 'K951B6PE1waDMi640xX08PD3vg6EkVlz',
  endpoint: process.env.MOMO_ENDPOINT || 'https://test-payment.momo.vn/v2/gateway/api/create',
});

// Helper: Mark order paid, decrement stock once, send email & emit socket
const finalizePaidMomoOrder = async (
  orderNumber: string,
  transId: string,
  payType: string,
  app: any
) => {
  const order = await Order.findOne({ orderNumber }).populate('car');
  if (!order) return null;

  const alreadyPaid = order.paymentStatus === 'paid';
  order.paymentStatus = 'paid';
  order.orderStatus = 'confirmed';
  order.vnpayTransactionId = transId || order.vnpayTransactionId;
  order.vnpayBankCode = `MoMo (${payType || 'Wallet'})`;
  await order.save();

  if (!alreadyPaid && order.car) {
    const car = await Car.findById(order.car);
    if (car && car.stock > 0) {
      car.stock -= 1;
      await car.save();
    }

    try {
      const carName = (order.car as any)?.name || 'VinFast Electric Car';
      const formattedDeposit = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.depositAmount);
      const customerName = order.customerInfo?.name || 'Quý khách';
      const customerEmail = order.customerInfo?.email;

      if (customerEmail) {
        await sendEmail({
          email: customerEmail,
          subject: `[VinFast] Xác nhận thanh toán thành công qua MoMo - Đơn hàng ${orderNumber}`,
          message: `Thanh toán MoMo thành công cho đơn xe VinFast ${carName}. Mã đơn: ${orderNumber}. Mã GD MoMo: ${transId}. Số tiền: ${formattedDeposit}.`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
              <h2 style="color: #A50064; border-bottom: 2px solid #A50064; padding-bottom: 10px;">THANH TOÁN THÀNH CÔNG QUA VÍ MOMO</h2>
              <p>Kính chào quý khách <strong>${customerName}</strong>,</p>
              <p>VinFast xin thông báo giao dịch thanh toán qua cổng <strong>MoMo</strong> đã được xử lý thành công.</p>
              <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                <tr style="background-color: #f8f9fa;">
                  <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Mã đơn hàng</th>
                  <td style="padding: 10px; border: 1px solid #ddd;"><strong>${orderNumber}</strong></td>
                </tr>
                <tr>
                  <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Mã giao dịch MoMo</th>
                  <td style="padding: 10px; border: 1px solid #ddd; color: #A50064;"><strong>${transId}</strong></td>
                </tr>
                <tr style="background-color: #f8f9fa;">
                  <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Mẫu xe</th>
                  <td style="padding: 10px; border: 1px solid #ddd;">${carName} (${order.selectedColor})</td>
                </tr>
                <tr>
                  <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Số tiền đã thanh toán</th>
                  <td style="padding: 10px; border: 1px solid #ddd; color: #22c55e;"><strong>${formattedDeposit}</strong></td>
                </tr>
                <tr style="background-color: #f8f9fa;">
                  <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Showroom nhận xe</th>
                  <td style="padding: 10px; border: 1px solid #ddd;">${order.showroom}</td>
                </tr>
              </table>
              <p>Chuyên viên VinFast sẽ liên hệ với quý khách trong vòng 24 giờ.</p>
            </div>
          `,
        });
      }
    } catch (mailErr) {
      console.error('Error sending MoMo confirmation email:', mailErr);
    }

    const io = app?.get('io');
    if (io) {
      io.emit('newOrder', {
        orderNumber,
        carName: (order.car as any)?.name || 'VinFast',
        customerName: order.customerInfo?.name || 'Khách hàng',
        depositAmount: order.depositAmount,
        paymentStatus: 'paid',
        createdAt: new Date(),
      });
    }
  }

  return order;
};

// @desc    Create MoMo Sandbox Payment URL
// @route   POST /api/payment/momo/create
// @access  Public (Guest or logged in user)
export const createMomoPayment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {
      customerInfo,
      carId,
      selectedColor,
      purchaseOption,
      paymentMethod,
      installmentDetails,
      showroom,
      depositAmount,
    } = req.body;

    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy dòng xe cần đặt' });
    }
    if (car.stock <= 0) {
      return res.status(400).json({ success: false, message: 'Rất tiếc, dòng xe này hiện đã hết hàng trong kho' });
    }

    const amountNum = Math.round(Number(depositAmount) || 10000000);
    if (amountNum < 1000) {
      return res.status(400).json({
        success: false,
        message: 'Số tiền thanh toán tối thiểu là 1.000đ.',
      });
    }

    const orderNumber = `VF-${Math.floor(100000 + Math.random() * 900000)}`;
    const defaultColor = (car.colors && car.colors.length > 0) ? car.colors[0].name : 'Trắng / Mặc định';

    const orderData: any = {
      orderNumber,
      customerInfo,
      car: carId,
      selectedColor: selectedColor || defaultColor,
      purchaseOption: purchaseOption || 'rent-battery',
      paymentMethod: paymentMethod || 'full-payment',
      showroom: showroom || 'VinFast Showroom Landmark 81, TP.HCM',
      depositAmount: amountNum,
      paymentStatus: 'pending',
      orderStatus: 'pending',
    };

    if (req.user) {
      orderData.user = req.user.id;
    }
    if (paymentMethod === 'installment') {
      orderData.installmentDetails = installmentDetails;
    }

    const order = await Order.create(orderData);

    const { partnerCode, accessKey, secretKey, endpoint } = getMomoConfig();
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:5000';
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const redirectUrl = `${backendUrl}/api/payment/momo_return`;
    const ipnUrl = `${backendUrl}/api/payment/momo_ipn`;
    const requestId = `${orderNumber}-${Date.now()}`;
    const orderInfo = `Thanh toan xe ${car.name} - ${orderNumber}`;
    const requestType = 'payWithMethod';
    const extraData = '';

    // Try real MoMo Sandbox API when within MoMo's 50M test limit
    if (amountNum <= 50000000) {
      try {
        const rawSignature =
          `accessKey=${accessKey}&amount=${amountNum}&extraData=${extraData}` +
          `&ipnUrl=${ipnUrl}&orderId=${orderNumber}&orderInfo=${orderInfo}` +
          `&partnerCode=${partnerCode}&redirectUrl=${redirectUrl}` +
          `&requestId=${requestId}&requestType=${requestType}`;

        const signature = crypto
          .createHmac('sha256', secretKey)
          .update(rawSignature)
          .digest('hex');

        const momoPayload = {
          partnerCode,
          partnerName: 'VinFast Electric Auto',
          storeId: 'VinFastStore',
          requestId,
          amount: amountNum,
          orderId: orderNumber,
          orderInfo,
          redirectUrl,
          ipnUrl,
          lang: 'vi',
          requestType,
          autoCapture: true,
          extraData,
          signature,
        };

        const momoRes = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(momoPayload),
        });

        const contentType = momoRes.headers.get('content-type') || '';
        if (momoRes.ok && contentType.includes('application/json')) {
          const momoData: any = await momoRes.json();
          if (momoData.resultCode === 0 && momoData.payUrl) {
            return res.json({
              success: true,
              payUrl: momoData.payUrl,
              orderNumber,
              orderId: order._id,
            });
          }
        }
      } catch (momoErr) {
        console.warn('External MoMo Sandbox unavailable, using signed local MoMo Sandbox:', momoErr);
      }
    }

    // Signed Local MoMo Sandbox fallback (identical HMAC callback flow)
    const buildSandboxReturnUrl = (resultCode: string, message: string) => {
      const transId = resultCode === '0' ? `MOMO${Date.now().toString().slice(-8)}` : '';
      const orderType = 'momo_wallet';
      const payType = 'qr';
      const responseTime = String(Date.now());
      const rawReturnSig =
        `accessKey=${accessKey}&amount=${amountNum}&extraData=${extraData}` +
        `&message=${message}&orderId=${orderNumber}&orderInfo=${orderInfo}` +
        `&orderType=${orderType}&partnerCode=${partnerCode}&payType=${payType}` +
        `&requestId=${requestId}&responseTime=${responseTime}` +
        `&resultCode=${resultCode}&transId=${transId}`;
      const sig = crypto.createHmac('sha256', secretKey).update(rawReturnSig).digest('hex');
      const params = new URLSearchParams({
        partnerCode,
        orderId: orderNumber,
        requestId,
        amount: String(amountNum),
        orderInfo,
        orderType,
        transId,
        resultCode,
        message,
        payType,
        responseTime,
        extraData,
        signature: sig,
      });
      return `${redirectUrl}?${params.toString()}`;
    };

    const sandboxParams = new URLSearchParams({
      orderId: orderNumber,
      amount: String(amountNum),
      orderInfo,
      successUrl: buildSandboxReturnUrl('0', 'Successful.'),
      failUrl: buildSandboxReturnUrl('1006', 'User cancelled transaction.'),
    });

    res.json({
      success: true,
      payUrl: `${frontendUrl}/momo-sandbox?${sandboxParams.toString()}`,
      orderNumber,
      orderId: order._id,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    MoMo Return URL callback handler
// @route   GET /api/payment/momo_return
// @access  Public
export const momoReturn = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = req.query as Record<string, string>;
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const orderNumber = q.orderId || '';
    const resultCode = q.resultCode;
    const transId = q.transId || '';
    const amount = q.amount || '0';
    const payType = q.payType || 'Wallet';

    const { accessKey, secretKey } = getMomoConfig();
    const rawSignature =
      `accessKey=${accessKey}&amount=${q.amount || ''}&extraData=${q.extraData || ''}` +
      `&message=${q.message || ''}&orderId=${orderNumber}&orderInfo=${q.orderInfo || ''}` +
      `&orderType=${q.orderType || ''}&partnerCode=${q.partnerCode || ''}&payType=${q.payType || ''}` +
      `&requestId=${q.requestId || ''}&responseTime=${q.responseTime || ''}` +
      `&resultCode=${resultCode || ''}&transId=${transId}`;

    const expectedSig = crypto
      .createHmac('sha256', secretKey)
      .update(rawSignature)
      .digest('hex');

    if (q.signature && q.signature !== expectedSig) {
      console.error('MoMo return signature mismatch!');
      return res.redirect(`${frontendUrl}/payment-result?status=checksum_failed&orderNumber=${orderNumber}`);
    }

    if (resultCode === '0') {
      await finalizePaidMomoOrder(orderNumber, transId, payType, req.app);
      return res.redirect(
        `${frontendUrl}/payment-result?status=success&orderNumber=${orderNumber}&amount=${amount}&transactionNo=${transId}&bankCode=${encodeURIComponent(`MoMo (${payType})`)}`
      );
    } else {
      await Order.findOneAndUpdate({ orderNumber }, { paymentStatus: 'failed' });
      return res.redirect(
        `${frontendUrl}/payment-result?status=failed&orderNumber=${orderNumber}&responseCode=${resultCode}`
      );
    }
  } catch (error) {
    next(error);
  }
};

// @desc    MoMo IPN webhook handler
// @route   POST /api/payment/momo_ipn
// @access  Public
export const momoIpn = async (req: Request, res: Response) => {
  try {
    const body = req.body || {};
    if (String(body.resultCode) === '0' && body.orderId) {
      await finalizePaidMomoOrder(body.orderId, String(body.transId || ''), body.payType || 'Wallet', req.app);
    }
    return res.status(204).send();
  } catch (error) {
    console.error('MoMo IPN error:', error);
    return res.status(204).send();
  }
};
