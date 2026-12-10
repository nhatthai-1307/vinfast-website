import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User';
import { generateAccessToken, generateRefreshToken } from '../utils/token';
import { AuthRequest } from '../middleware/auth';
import { sendOtpEmail } from '../utils/sendEmail';

// Helper to generate 6-digit OTP code
const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// @desc    Register user - Sends OTP to Email
// @route   POST /api/auth/register
// @access  Public
export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp đầy đủ thông tin' });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check if user exists
    let user = await User.findOne({ email: cleanEmail });
    if (user) {
      if (user.isEmailConfirmed) {
        return res.status(400).json({ success: false, message: 'Email này đã được đăng ký và xác thực' });
      }
      // If registered before but email not confirmed, update OTP and details
      user.name = name;
      user.password = password; // Pre-save hook will hash it
      user.phone = phone;
      user.otpCode = generateOTP();
      user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
      await user.save();
    } else {
      // Create new user with OTP
      const otpCode = generateOTP();
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      user = await User.create({
        name,
        email: cleanEmail,
        password,
        phone,
        isEmailConfirmed: false,
        otpCode,
        otpExpiry,
      });
    }

    // Send real OTP email using Nodemailer
    await sendOtpEmail({
      to: user.email,
      name: user.name,
      otpCode: user.otpCode!,
    });

    console.log(`[AUTH] Mã OTP xác thực Email cho [${user.email}]: ${user.otpCode}`);

    res.status(200).json({
      success: true,
      requireOtp: true,
      email: user.email,
      message: `Mã xác thực OTP đã được gửi thẳng đến Email [${user.email}]. Vui lòng kiểm tra hộp thư.`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify OTP Code & Activate Account
// @route   POST /api/auth/verify-otp
// @access  Public
export const verifyOtp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, otpCode } = req.body;

    if (!email || !otpCode) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập Email và mã OTP' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail }).select('+password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản người dùng' });
    }

    if (user.isEmailConfirmed) {
      return res.status(400).json({ success: false, message: 'Tài khoản này đã được xác thực thành công trước đó' });
    }

    if (!user.otpCode || user.otpCode !== otpCode.trim()) {
      return res.status(400).json({ success: false, message: 'Mã OTP không chính xác. Vui lòng kiểm tra lại.' });
    }

    if (!user.otpExpiry || new Date() > user.otpExpiry) {
      return res.status(400).json({ success: false, message: 'Mã OTP đã hết hạn. Vui lòng yêu cầu gửi lại mã mới.' });
    }

    // Activate user
    user.isEmailConfirmed = true;
    user.otpCode = '';
    user.otpExpiry = undefined;

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());

    user.refreshToken = refreshToken;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Xác thực Email thành công! Tài khoản của bạn đã được kích hoạt.',
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        isEmailConfirmed: true,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Resend OTP Code
// @route   POST /api/auth/resend-otp
// @access  Public
export const resendOtp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp địa chỉ Email' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản với Email này' });
    }

    if (user.isEmailConfirmed) {
      return res.status(400).json({ success: false, message: 'Tài khoản này đã được xác thực trước đó' });
    }

    const newOtp = generateOTP();
    user.otpCode = newOtp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 mins
    await user.save();

    // Send real OTP email
    await sendOtpEmail({
      to: user.email,
      name: user.name,
      otpCode: newOtp,
    });

    console.log(`[AUTH] Gửi lại mã OTP mới cho [${user.email}]: ${newOtp}`);

    res.status(200).json({
      success: true,
      email: user.email,
      message: `Mã OTP mới đã được gửi thẳng đến Email [${user.email}].`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp email và mật khẩu' });
    }

    // Check for user
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không đúng' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không đúng' });
    }

    // Check if email is confirmed
    if (!user.isEmailConfirmed) {
      // Auto generate new OTP for unverified user attempting login
      const newOtp = generateOTP();
      user.otpCode = newOtp;
      user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
      await user.save();

      await sendOtpEmail({
        to: user.email,
        name: user.name,
        otpCode: newOtp,
      });

      return res.status(403).json({
        success: false,
        requireOtp: true,
        email: user.email,
        message: 'Tài khoản chưa được xác thực Email. Vui lòng nhập mã OTP gửi tới Email để kích hoạt.',
      });
    }

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());

    // Save refresh token
    user.refreshToken = refreshToken;
    await user.save();

    res.json({
      success: true,
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        isEmailConfirmed: user.isEmailConfirmed,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Refresh token
// @route   POST /api/auth/refresh
// @access  Public
export const refresh = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ success: false, message: 'Refresh token là bắt buộc' });
    }

    const decoded: any = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET || 'vinfast_jwt_refresh_secret_key_2026_super_secure_64_chars'
    );

    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({ success: false, message: 'Refresh token không hợp lệ hoặc không trùng khớp' });
    }

    // Generate new tokens
    const newAccessToken = generateAccessToken(user._id.toString());
    const newRefreshToken = generateRefreshToken(user._id.toString());

    user.refreshToken = newRefreshToken;
    await user.save();

    res.json({
      success: true,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Refresh token đã hết hạn hoặc không hợp lệ' });
  }
};

// @desc    Logout
// @route   POST /api/auth/logout
// @access  Private
export const logout = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user.id);
    if (user) {
      user.refreshToken = '';
      await user.save();
    }
    res.json({ success: true, message: 'Đăng xuất thành công' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update profile
// @route   PUT /api/auth/update-details
// @access  Private
export const updateDetails = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const fieldsToUpdate = {
      name: req.body.name,
      phone: req.body.phone,
      avatar: req.body.avatar,
    };

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change password (while logged in)
// @route   PUT /api/auth/change-password
// @access  Private
export const changePassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp mật khẩu hiện tại và mật khẩu mới' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
    }

    const user = await User.findById(req.user.id).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản' });
    }

    // Check current password
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Mật khẩu hiện tại không chính xác' });
    }

    user.password = newPassword; // Pre-save hook will hash it
    await user.save();

    res.json({ success: true, message: 'Đổi mật khẩu thành công' });
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot password - send reset email
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp địa chỉ email' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail });

    // Check if user exists
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Email này chưa được đăng ký trong hệ thống VinFast. Vui lòng kiểm tra lại địa chỉ email hoặc đăng ký tài khoản mới.',
      });
    }

    // Generate a secure random reset token (6-digit OTP style for simplicity)
    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    await user.save();

    // Send email with reset token
    const { sendEmail } = await import('../utils/sendEmail');
    const htmlContent = `
      <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
        <div style="background-color: #2563eb; padding: 32px 24px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: 2px;">VINFAST ELECTRIC AUTO</h1>
          <p style="color: #bfdbfe; margin-top: 8px; font-size: 14px; font-weight: 500;">Đặt Lại Mật Khẩu Tài Khoản</p>
        </div>
        <div style="padding: 32px 24px; color: #1e293b;">
          <p style="font-size: 16px; font-weight: 600; margin-top: 0;">Xin chào <strong style="color: #2563eb;">${user.name}</strong>,</p>
          <p style="font-size: 14px; color: #64748b; line-height: 1.6;">Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. Vui lòng sử dụng mã xác thực dưới đây để đặt lại mật khẩu:</p>
          
          <div style="background-color: #f8fafc; border: 2px dashed #cbd5e1; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0;">
            <span style="font-size: 12px; color: #64748b; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 8px;">MÃ ĐẶT LẠI MẬT KHẨU</span>
            <span style="font-family: monospace; font-size: 32px; font-weight: 900; color: #2563eb; letter-spacing: 8px;">${resetToken}</span>
          </div>

          <p style="font-size: 13px; color: #ef4444; font-weight: 500; text-align: center;">⏱️ Mã có hiệu lực trong vòng <strong>15 phút</strong>. Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>
        </div>
        <div style="background-color: #f1f5f9; padding: 16px 24px; text-align: center; font-size: 12px; color: #94a3b8;">
          <p style="margin: 0;">© 2026 VinFast Auto. Tất cả quyền được bảo lưu.</p>
        </div>
      </div>
    `;

    const emailSent = await sendEmail({
      email: user.email,
      subject: `[VinFast Auto] Mã đặt lại mật khẩu: ${resetToken}`,
      message: `Mã đặt lại mật khẩu của bạn: ${resetToken}`,
      html: htmlContent,
    });

    console.log(`[AUTH] 🔑 Mã đặt lại mật khẩu cho [${user.email}]: ${resetToken} (Đã gửi mail: ${emailSent})`);

    res.status(200).json({
      success: true,
      message: 'Mã đặt lại mật khẩu đã được gửi đến email của bạn. Vui lòng kiểm tra hộp thư (cả mục Spam/Thư rác).',
      devOtp: process.env.NODE_ENV !== 'production' ? resetToken : undefined,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password with token
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, resetToken, newPassword } = req.body;

    if (!email || !resetToken || !newPassword) {
      return res.status(400).json({ success: false, message: 'Vui lòng cung cấp đầy đủ thông tin' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản với email này' });
    }

    if (!user.resetPasswordToken || user.resetPasswordToken !== resetToken.trim()) {
      return res.status(400).json({ success: false, message: 'Mã đặt lại mật khẩu không hợp lệ' });
    }

    if (!user.resetPasswordExpiry || new Date() > user.resetPasswordExpiry) {
      return res.status(400).json({ success: false, message: 'Mã đặt lại mật khẩu đã hết hạn. Vui lòng yêu cầu gửi lại.' });
    }

    // Update password and clear reset token
    user.password = newPassword; // Pre-save hook will hash it
    user.resetPasswordToken = '';
    user.resetPasswordExpiry = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Đặt lại mật khẩu thành công! Bạn có thể đăng nhập với mật khẩu mới.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Google / Gmail OAuth Login & Register
// @route   POST /api/auth/google
// @access  Public
export const googleAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, credential, email, name, avatar, googleId } = req.body;

    let userEmail = email;
    let userName = name;
    let userAvatar = avatar;
    let userGoogleId = googleId;

    // Decode Google JWT ID Token if provided
    const rawToken = credential || token;
    if (rawToken && typeof rawToken === 'string' && rawToken.includes('.')) {
      try {
        const payloadPart = rawToken.split('.')[1];
        if (payloadPart) {
          const decoded = JSON.parse(Buffer.from(payloadPart, 'base64').toString('utf-8'));
          userEmail = decoded.email || userEmail;
          userName = decoded.name || userName;
          userAvatar = decoded.picture || userAvatar;
          userGoogleId = decoded.sub || userGoogleId;
        }
      } catch (err) {
        console.warn('Failed to parse Google JWT payload', err);
      }
    }

    if (!userEmail) {
      return res.status(400).json({
        success: false,
        message: 'Không tìm thấy thông tin email từ tài khoản Google.',
      });
    }

    const cleanEmail = userEmail.toLowerCase().trim();
    let user = await User.findOne({
      $or: [{ email: cleanEmail }, { googleId: userGoogleId }],
    });

    if (!user) {
      // Create new user for Gmail login
      const randomPassword = crypto.randomBytes(16).toString('hex') + 'Vf1@';
      user = await User.create({
        name: userName || cleanEmail.split('@')[0],
        email: cleanEmail,
        password: randomPassword,
        avatar: userAvatar || '',
        isEmailConfirmed: true,
        googleId: userGoogleId || '',
        authType: 'google',
        role: 'customer',
      });
    } else {
      // Existing user: mark email verified and link googleId
      user.isEmailConfirmed = true;
      if (userAvatar && !user.avatar) user.avatar = userAvatar;
      if (userGoogleId && !user.googleId) user.googleId = userGoogleId;
      if (!user.authType) user.authType = 'google';
      await user.save();
    }

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());

    user.refreshToken = refreshToken;
    await user.save();

    res.status(200).json({
      success: true,
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone || '',
        avatar: user.avatar || '',
        isEmailConfirmed: true,
      },
    });
  } catch (error) {
    next(error);
  }
};


