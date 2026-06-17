import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../config/database';
import {
  setOTP,
  getOTP,
  deleteOTP,
  setRefreshToken,
  getRefreshToken,
  deleteRefreshToken,
} from '../../config/redis';
import {
  sendWelcomeEmail,
  sendOTPEmail,
  sendPasswordResetEmail,
} from '../../config/email';
import { generateOTP, sanitizeUser } from '../../utils/helpers';
import { createError } from '../../middleware/errorHandler';
import type {
  RegisterInput,
  LoginInput,
  VerifyOtpInput,
  ResendOtpInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  RefreshTokenInput,
} from './auth.validators';
import { Role } from '@prisma/client';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'fallback-refresh-secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '30d';

interface TokenUser {
  id: string;
  email: string;
  role: Role;
}

function generateAccessToken(user: TokenUser): string {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    {
      expiresIn: JWT_EXPIRES_IN,
      issuer: 'wp-tours-api',
      audience: 'wp-tours-client',
    } as jwt.SignOptions
  );
}

function generateRefreshToken(user: TokenUser): string {
  return jwt.sign(
    { sub: user.id },
    JWT_REFRESH_SECRET,
    {
      expiresIn: JWT_REFRESH_EXPIRES_IN,
      issuer: 'wp-tours-api',
      audience: 'wp-tours-client',
    } as jwt.SignOptions
  );
}

// ─── Register ─────────────────────────────────────────────────────
export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, email, password, phone } = req.body as RegisterInput;

    // Check if user already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw createError('Email already registered', 409);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone,
        role: 'USER',
        isVerified: false,
      },
    });

    // Generate and store OTP
    const otp = generateOTP();
    await setOTP(user.id, otp, 600); // 10 minutes

    // Send OTP + welcome email
    await sendOTPEmail(email, name, otp);
    await sendWelcomeEmail(email, name);

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please verify your email with the OTP sent.',
      data: {
        user: sanitizeUser(user),
        requiresVerification: true,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ─── Login ────────────────────────────────────────────────────────
export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body as LoginInput;

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !user.password) {
      throw createError('Invalid email or password', 401);
    }

    if (!user.isActive) {
      throw createError('Account has been deactivated. Please contact support.', 403);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw createError('Invalid email or password', 401);
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Store refresh token in Redis
    await setRefreshToken(user.id, refreshToken, 30 * 24 * 60 * 60);

    // Update user refresh token in DB as backup
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken },
    });

    // Set refresh token in httpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: sanitizeUser(user),
        accessToken,
        refreshToken,
        expiresIn: JWT_EXPIRES_IN,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ─── Google OAuth Callback ────────────────────────────────────────
export async function googleCallback(req: Request, res: Response): Promise<void> {
  const user = req.user;

  if (!user) {
    res.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/auth/error?message=Google+login+failed`);
    return;
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  await setRefreshToken(user.id, refreshToken, 30 * 24 * 60 * 60);

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  // Redirect to frontend with token
  const redirectUrl = `${process.env.NEXT_PUBLIC_APP_URL}/auth/google/callback?token=${accessToken}`;
  res.redirect(redirectUrl);
}

// ─── Refresh Token ────────────────────────────────────────────────
export async function refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken: token } = req.body as RefreshTokenInput;
    const cookieToken = req.cookies?.refreshToken as string | undefined;
    const incomingToken = token || cookieToken;

    if (!incomingToken) {
      throw createError('Refresh token required', 401);
    }

    let payload: { sub: string };
    try {
      payload = jwt.verify(incomingToken, JWT_REFRESH_SECRET, {
        issuer: 'wp-tours-api',
        audience: 'wp-tours-client',
      }) as { sub: string };
    } catch {
      throw createError('Invalid or expired refresh token', 401);
    }

    // Verify token in Redis
    const storedToken = await getRefreshToken(payload.sub);
    if (!storedToken || storedToken !== incomingToken) {
      throw createError('Refresh token revoked', 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub, isActive: true },
    });

    if (!user) {
      throw createError('User not found', 401);
    }

    // Rotate refresh token
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    await setRefreshToken(user.id, newRefreshToken, 30 * 24 * 60 * 60);
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: newRefreshToken },
    });

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        expiresIn: JWT_EXPIRES_IN,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ─── Logout ───────────────────────────────────────────────────────
export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = req.user;

    if (user) {
      await deleteRefreshToken(user.id);
      await prisma.user.update({
        where: { id: user.id },
        data: { refreshToken: null },
      });
    }

    res.clearCookie('refreshToken');

    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
}

// ─── Verify OTP ───────────────────────────────────────────────────
export async function verifyOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, otp } = req.body as VerifyOtpInput;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw createError('User not found', 404);
    }

    if (user.isVerified) {
      res.json({ success: true, message: 'Email already verified' });
      return;
    }

    const storedOtp = await getOTP(user.id);
    if (!storedOtp) {
      throw createError('OTP expired. Please request a new one.', 400);
    }

    if (storedOtp !== otp) {
      throw createError('Invalid OTP', 400);
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true, otp: null, otpExpiresAt: null },
    });

    await deleteOTP(user.id);

    // Generate tokens for immediate login
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    await setRefreshToken(user.id, refreshToken, 30 * 24 * 60 * 60);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      message: 'Email verified successfully',
      data: {
        user: sanitizeUser({ ...user, isVerified: true }),
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ─── Resend OTP ───────────────────────────────────────────────────
export async function resendOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email } = req.body as ResendOtpInput;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw createError('User not found', 404);
    }

    if (user.isVerified) {
      throw createError('Email already verified', 400);
    }

    const otp = generateOTP();
    await setOTP(user.id, otp, 600);
    await sendOTPEmail(email, user.name, otp);

    res.json({ success: true, message: 'OTP resent successfully. Check your email.' });
  } catch (error) {
    next(error);
  }
}

// ─── Forgot Password ─────────────────────────────────────────────
export async function forgotPassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email } = req.body as ForgotPasswordInput;

    const user = await prisma.user.findUnique({ where: { email } });

    // Always return success (don't reveal if email exists)
    if (!user) {
      res.json({
        success: true,
        message: 'If your email is registered, you will receive a password reset link.',
      });
      return;
    }

    // Generate reset token (JWT with short expiry)
    const resetToken = jwt.sign(
      { sub: user.id, purpose: 'password-reset' },
      JWT_SECRET,
      { expiresIn: '1h', issuer: 'wp-tours-api' }
    );

    // Store in Redis
    await setOTP(`reset:${user.id}`, resetToken, 3600);

    await sendPasswordResetEmail(email, user.name, resetToken);

    res.json({
      success: true,
      message: 'If your email is registered, you will receive a password reset link.',
    });
  } catch (error) {
    next(error);
  }
}

// ─── Reset Password ───────────────────────────────────────────────
export async function resetPassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { token, password } = req.body as ResetPasswordInput;

    let payload: { sub: string; purpose: string };
    try {
      payload = jwt.verify(token, JWT_SECRET, {
        issuer: 'wp-tours-api',
      }) as { sub: string; purpose: string };
    } catch {
      throw createError('Invalid or expired reset token', 400);
    }

    if (payload.purpose !== 'password-reset') {
      throw createError('Invalid reset token', 400);
    }

    // Verify token is still valid in Redis
    const storedToken = await getOTP(`reset:${payload.sub}`);
    if (!storedToken || storedToken !== token) {
      throw createError('Reset token has already been used or expired', 400);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await prisma.user.update({
      where: { id: payload.sub },
      data: { password: hashedPassword, refreshToken: null },
    });

    // Invalidate token
    await deleteOTP(`reset:${payload.sub}`);
    await deleteRefreshToken(payload.sub);

    res.json({ success: true, message: 'Password reset successful. Please log in.' });
  } catch (error) {
    next(error);
  }
}

// ─── Get Current User (me) ────────────────────────────────────────
export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        phone: true,
        nationality: true,
        language: true,
        isVerified: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
}
