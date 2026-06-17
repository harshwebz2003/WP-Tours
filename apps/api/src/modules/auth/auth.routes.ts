import { Router } from 'express';
import passport from 'passport';
import { validate } from '../../middleware/validate';
import { authenticate } from '../../middleware/auth';
import {
  register,
  login,
  googleCallback,
  refreshToken,
  logout,
  verifyOtp,
  resendOtp,
  forgotPassword,
  resetPassword,
  getMe,
} from './auth.controller';
import {
  registerSchema,
  loginSchema,
  verifyOtpSchema,
  resendOtpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  refreshTokenSchema,
} from './auth.validators';

const router = Router();

// POST /api/auth/register
router.post('/register', validate(registerSchema), register);

// POST /api/auth/login
router.post('/login', validate(loginSchema), login);

// GET /api/auth/google — Redirect to Google OAuth
router.get(
  '/google',
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })
);

// GET /api/auth/google/callback — Google OAuth callback
router.get(
  '/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: `${process.env.NEXT_PUBLIC_APP_URL}/auth/error?message=Google+login+failed`,
  }),
  googleCallback
);

// POST /api/auth/refresh
router.post('/refresh', validate(refreshTokenSchema), refreshToken);

// POST /api/auth/logout
router.post('/logout', authenticate, logout);

// POST /api/auth/verify-otp
router.post('/verify-otp', validate(verifyOtpSchema), verifyOtp);

// POST /api/auth/resend-otp
router.post('/resend-otp', validate(resendOtpSchema), resendOtp);

// POST /api/auth/forgot-password
router.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword);

// POST /api/auth/reset-password
router.post('/reset-password', validate(resetPasswordSchema), resetPassword);

// GET /api/auth/me
router.get('/me', authenticate, getMe);

export default router;
