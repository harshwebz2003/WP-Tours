import nodemailer from 'nodemailer';

// ─── Transporter ──────────────────────────────────────────────────
export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587', 10),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

const FROM = process.env.SMTP_FROM || 'WP Tours & Travels <wasanthawasantha364@gmail.com>';
const COMPANY_NAME = 'WP Tours & Travels';
const COMPANY_EMAIL = 'wasanthawasantha364@gmail.com';
const COMPANY_PHONE = '+94 711 275 414';
const COMPANY_ADDRESS = 'Walahanduwa, Galle, Sri Lanka 80000';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

// ─── Base Email Template ──────────────────────────────────────────
function baseTemplate(title: string, content: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${title}</title>
  <style>
    body { margin: 0; padding: 0; background: #f4f4f4; font-family: 'Segoe UI', Arial, sans-serif; }
    .wrapper { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 16px rgba(0,0,0,0.08); }
    .header { background: linear-gradient(135deg, #1a6b3a 0%, #2e8b57 100%); padding: 32px 40px; text-align: center; }
    .header h1 { color: #fff; margin: 0; font-size: 24px; letter-spacing: 0.5px; }
    .header p { color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px; }
    .body { padding: 40px; color: #333; }
    .body h2 { color: #1a6b3a; margin-top: 0; }
    .button { display: inline-block; padding: 14px 32px; background: #1a6b3a; color: #fff !important; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; margin: 20px 0; }
    .otp-box { background: #f0faf4; border: 2px dashed #2e8b57; border-radius: 10px; padding: 24px; text-align: center; margin: 24px 0; }
    .otp-code { font-size: 42px; font-weight: 700; letter-spacing: 12px; color: #1a6b3a; margin: 0; }
    .info-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    .info-table td { padding: 10px 12px; border-bottom: 1px solid #eee; font-size: 14px; }
    .info-table td:first-child { color: #666; width: 40%; }
    .info-table td:last-child { font-weight: 600; color: #222; }
    .price-row td { background: #f0faf4; font-weight: 700; color: #1a6b3a !important; font-size: 16px; }
    .footer { background: #f9f9f9; padding: 24px 40px; text-align: center; border-top: 1px solid #eee; }
    .footer p { color: #888; font-size: 13px; margin: 4px 0; }
    .footer a { color: #1a6b3a; text-decoration: none; }
    .divider { border: none; border-top: 1px solid #eee; margin: 24px 0; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <h1>🌴 ${COMPANY_NAME}</h1>
      <p>Discover the Pearl of the Indian Ocean</p>
    </div>
    <div class="body">
      ${content}
    </div>
    <div class="footer">
      <p><strong>${COMPANY_NAME}</strong></p>
      <p>${COMPANY_ADDRESS}</p>
      <p>📞 ${COMPANY_PHONE} &nbsp;|&nbsp; ✉️ <a href="mailto:${COMPANY_EMAIL}">${COMPANY_EMAIL}</a></p>
      <p style="margin-top: 16px; font-size: 11px; color: #bbb;">
        You received this email because you have an account with ${COMPANY_NAME}.
        <br/>© ${new Date().getFullYear()} ${COMPANY_NAME}. All rights reserved.
      </p>
    </div>
  </div>
</body>
</html>`;
}

// ─── Email Senders ────────────────────────────────────────────────

export interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendMail(options: SendMailOptions): Promise<void> {
  try {
    await transporter.sendMail({
      from: FROM,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
    console.log(`[Email] Sent to ${options.to}: ${options.subject}`);
  } catch (error) {
    console.error('[Email] Failed to send:', error);
    // Don't throw — email failure shouldn't break core logic
  }
}

// ─── Welcome Email ────────────────────────────────────────────────

export async function sendWelcomeEmail(to: string, name: string): Promise<void> {
  const html = baseTemplate(
    'Welcome to WP Tours & Travels',
    `
    <h2>Welcome aboard, ${name}! 🎉</h2>
    <p>We're thrilled to have you join the WP Tours & Travels family. Sri Lanka is waiting for you — from the ancient rock fortress of Sigiriya to the pristine beaches of Mirissa.</p>
    <p>With your account you can:</p>
    <ul>
      <li>Browse and book curated tour packages</li>
      <li>Find the best hotels across Sri Lanka</li>
      <li>Use our AI-powered travel planner</li>
      <li>Manage all your bookings in one place</li>
    </ul>
    <div style="text-align: center;">
      <a href="${APP_URL}/packages" class="button">Explore Packages</a>
    </div>
    <p>If you have any questions, feel free to reach out to us at <a href="mailto:${COMPANY_EMAIL}">${COMPANY_EMAIL}</a> or call us at ${COMPANY_PHONE}.</p>
    <p>Happy exploring! 🌏</p>
    <p><em>The WP Tours & Travels Team</em></p>
    `
  );

  await sendMail({
    to,
    subject: `Welcome to ${COMPANY_NAME}! 🌴`,
    html,
  });
}

// ─── OTP Verification Email ───────────────────────────────────────

export async function sendOTPEmail(to: string, name: string, otp: string): Promise<void> {
  const html = baseTemplate(
    'Email Verification – WP Tours & Travels',
    `
    <h2>Verify Your Email Address</h2>
    <p>Hi ${name},</p>
    <p>Use the one-time code below to verify your email address. This code is valid for <strong>10 minutes</strong>.</p>
    <div class="otp-box">
      <p style="margin: 0 0 12px; color: #666; font-size: 14px;">Your verification code</p>
      <p class="otp-code">${otp}</p>
    </div>
    <p style="color: #888; font-size: 13px;">If you did not request this code, please ignore this email.</p>
    `
  );

  await sendMail({
    to,
    subject: `${otp} – Your WP Tours Verification Code`,
    html,
  });
}

// ─── Password Reset Email ─────────────────────────────────────────

export async function sendPasswordResetEmail(
  to: string,
  name: string,
  resetToken: string
): Promise<void> {
  const resetUrl = `${APP_URL}/auth/reset-password?token=${resetToken}`;

  const html = baseTemplate(
    'Password Reset – WP Tours & Travels',
    `
    <h2>Reset Your Password</h2>
    <p>Hi ${name},</p>
    <p>We received a request to reset your password. Click the button below to create a new password. This link expires in <strong>1 hour</strong>.</p>
    <div style="text-align: center;">
      <a href="${resetUrl}" class="button">Reset Password</a>
    </div>
    <p>Or copy and paste this URL into your browser:</p>
    <p style="background: #f5f5f5; padding: 12px; border-radius: 6px; font-size: 12px; word-break: break-all;">${resetUrl}</p>
    <p style="color: #888; font-size: 13px;">If you did not request a password reset, please ignore this email. Your password will remain unchanged.</p>
    `
  );

  await sendMail({
    to,
    subject: 'Reset Your WP Tours Password',
    html,
  });
}

// ─── Booking Confirmation Email ───────────────────────────────────

export interface BookingEmailData {
  bookingRef: string;
  customerName: string;
  packageOrHotelName: string;
  bookingType: string;
  startDate: string;
  endDate: string;
  guests: number;
  totalPrice: number;
  discountAmount: number;
  finalPrice: number;
  currency: string;
  invoiceUrl?: string;
}

export async function sendBookingConfirmationEmail(
  to: string,
  data: BookingEmailData
): Promise<void> {
  const html = baseTemplate(
    'Booking Confirmed – WP Tours & Travels',
    `
    <h2>Your Booking is Confirmed! ✅</h2>
    <p>Dear ${data.customerName},</p>
    <p>Thank you for choosing WP Tours & Travels! We're excited to be part of your Sri Lanka adventure. Here are your booking details:</p>

    <table class="info-table">
      <tr><td>Booking Reference</td><td>#${data.bookingRef.slice(0, 8).toUpperCase()}</td></tr>
      <tr><td>Booking Type</td><td>${data.bookingType}</td></tr>
      <tr><td>Package / Hotel</td><td>${data.packageOrHotelName}</td></tr>
      <tr><td>Check-in / Start</td><td>${data.startDate}</td></tr>
      <tr><td>Check-out / End</td><td>${data.endDate}</td></tr>
      <tr><td>Guests</td><td>${data.guests}</td></tr>
      <tr><td>Sub Total</td><td>${data.currency} ${data.totalPrice.toFixed(2)}</td></tr>
      ${data.discountAmount > 0 ? `<tr><td>Discount</td><td>- ${data.currency} ${data.discountAmount.toFixed(2)}</td></tr>` : ''}
      <tr class="price-row"><td>Total Paid</td><td>${data.currency} ${data.finalPrice.toFixed(2)}</td></tr>
    </table>

    ${data.invoiceUrl ? `
    <div style="text-align: center;">
      <a href="${data.invoiceUrl}" class="button">Download Invoice PDF</a>
    </div>` : ''}

    <hr class="divider"/>
    <p><strong>Need help?</strong> Contact us:</p>
    <p>📞 ${COMPANY_PHONE}</p>
    <p>📱 <a href="https://wa.me/94711275414">WhatsApp Us</a></p>
    <p>✉️ <a href="mailto:${COMPANY_EMAIL}">${COMPANY_EMAIL}</a></p>

    <p>We look forward to giving you an unforgettable experience! 🌴</p>
    `
  );

  await sendMail({
    to,
    subject: `Booking Confirmed #${data.bookingRef.slice(0, 8).toUpperCase()} – ${COMPANY_NAME}`,
    html,
  });
}

// ─── Booking Cancellation Email ───────────────────────────────────

export async function sendBookingCancellationEmail(
  to: string,
  customerName: string,
  bookingRef: string,
  cancelReason?: string
): Promise<void> {
  const html = baseTemplate(
    'Booking Cancelled – WP Tours & Travels',
    `
    <h2>Booking Cancelled</h2>
    <p>Dear ${customerName},</p>
    <p>Your booking <strong>#${bookingRef.slice(0, 8).toUpperCase()}</strong> has been cancelled.</p>
    ${cancelReason ? `<p><strong>Reason:</strong> ${cancelReason}</p>` : ''}
    <p>If a refund is applicable, it will be processed within 5–10 business days to your original payment method.</p>
    <hr class="divider"/>
    <p>We hope to welcome you back soon. Browse our other packages:</p>
    <div style="text-align: center;">
      <a href="${APP_URL}/packages" class="button">Explore Packages</a>
    </div>
    <p>For questions, contact us at ${COMPANY_PHONE} or <a href="mailto:${COMPANY_EMAIL}">${COMPANY_EMAIL}</a>.</p>
    `
  );

  await sendMail({
    to,
    subject: `Booking Cancelled #${bookingRef.slice(0, 8).toUpperCase()} – ${COMPANY_NAME}`,
    html,
  });
}

export default transporter;
