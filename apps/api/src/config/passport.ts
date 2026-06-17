import passport from 'passport';
import { Strategy as JwtStrategy, ExtractJwt, StrategyOptions } from 'passport-jwt';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { prisma } from './database';

export function configurePassport(passportInstance: typeof passport): void {
  // ─── JWT Strategy ─────────────────────────────────────────────
  const jwtOptions: StrategyOptions = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: process.env.JWT_SECRET || 'fallback-secret',
    issuer: 'wp-tours-api',
    audience: 'wp-tours-client',
  };

  passportInstance.use(
    new JwtStrategy(jwtOptions, async (payload, done) => {
      try {
        const user = await prisma.user.findUnique({
          where: { id: payload.sub, isActive: true },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatar: true,
            phone: true,
            isVerified: true,
            isActive: true,
          },
        });

        if (!user) {
          return done(null, false, { message: 'User not found' });
        }

        return done(null, user);
      } catch (error) {
        return done(error, false);
      }
    })
  );

  // ─── Google OAuth Strategy ────────────────────────────────────
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passportInstance.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:4000/api/auth/google/callback',
          scope: ['profile', 'email'],
        },
        async (_accessToken, _refreshToken, profile, done) => {
          try {
            const email = profile.emails?.[0]?.value;
            const avatar = profile.photos?.[0]?.value;
            const name = profile.displayName || 'Google User';

            if (!email) {
              return done(new Error('No email from Google'), undefined);
            }

            // Find or create user
            let user = await prisma.user.findFirst({
              where: {
                OR: [{ googleId: profile.id }, { email }],
              },
            });

            if (user) {
              // Update Google ID if linking
              user = await prisma.user.update({
                where: { id: user.id },
                data: {
                  googleId: profile.id,
                  avatar: user.avatar || avatar,
                  isVerified: true,
                },
              });
            } else {
              // Create new user
              user = await prisma.user.create({
                data: {
                  name,
                  email,
                  googleId: profile.id,
                  avatar,
                  isVerified: true,
                  role: 'USER',
                },
              });
            }

            return done(null, user);
          } catch (error) {
            return done(error as Error, undefined);
          }
        }
      )
    );
  } else {
    console.warn('[Passport] Google OAuth not configured — GOOGLE_CLIENT_ID/SECRET missing');
  }
}

export default configurePassport;
