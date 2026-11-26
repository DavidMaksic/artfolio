import { betterAuth, generateId } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { renderEmail } from '@/lib/emails/index.js';
import { sendEmail } from '@/lib/mailer.js';
import { emailOTP } from 'better-auth/plugins';
import { redis } from './redis.js';
import { db } from '../db/index.js';
import * as schema from '../db/schema/index.js';

const CLIENT_URL = process.env.CLIENT_URL ?? 'http://localhost:5173';
const EMAILS_DISABLED = process.env.DISABLE_EMAILS === 'true';

export const auth = betterAuth({
   database: drizzleAdapter(db, {
      provider: 'pg',
      schema: {
         user: schema.user,
         session: schema.session,
         account: schema.account,
         verification: schema.verification,
      },
   }),

   secondaryStorage: {
      get: async (key) => {
         const value = await redis.get(key);
         return value ?? null;
      },
      set: async (key, value, ttl) => {
         if (ttl) {
            await redis.set(key, value, 'EX', ttl);
         } else {
            await redis.set(key, value);
         }
      },
      delete: async (key) => {
         await redis.del(key);
      },

      getAndDelete: async (key) => {
         const value = await redis.getdel(key);
         return value ?? null;
      },
      increment: async (key, ttl) => {
         const count = await redis.incr(key);
         if (count === 1 && ttl) await redis.expire(key, ttl);
         return count;
      },
   },

   plugins: [
      emailOTP({
         otpLength: 6,
         expiresIn: 600, // 10 minutes

         // Single email carries both the OTP code and a "magic link"
         async sendVerificationOTP({ email, otp }) {
            if (EMAILS_DISABLED) return;

            const params = new URLSearchParams({ email, code: otp });
            const magicLinkUrl = `${CLIENT_URL}/auth/verify?${params}`;

            const html = await renderEmail('sign-in', {
               otp,
               magicLinkUrl,
               logoUrl: `${CLIENT_URL}/email-logo.png`,
               preview: `Your Artfolio sign-in code: ${otp}`,
            });

            await sendEmail({
               to: email,
               subject: 'Your Artfolio sign-in code',
               html,
            });
         },
      }),
   ],

   socialProviders: {
      google: {
         clientId: process.env.GOOGLE_CLIENT_ID!,
         clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      },
      discord: {
         clientId: process.env.DISCORD_CLIENT_ID!,
         clientSecret: process.env.DISCORD_CLIENT_SECRET!,
      },
   },

   databaseHooks: {
      user: {
         create: {
            after: async (user) => {
               // Fire-and-forget: create an empty profile row
               await db.insert(schema.profile).values({
                  id: generateId(),
                  userId: user.id,
                  username: `user_${user.id.slice(0, 8)}`,
                  availableForCommissions: false,
                  createdAt: new Date(),
                  updatedAt: new Date(),
               });

               if (EMAILS_DISABLED) return;

               // Fire-and-forget: send welcome email
               const html = await renderEmail('welcome', {
                  url: CLIENT_URL,
                  logoUrl: `${CLIENT_URL}/email-logo.png`,
                  preview: 'Your portfolio is ready. Start sharing your work.',
               });

               await sendEmail({
                  to: user.email,
                  subject: 'Welcome to Artfolio',
                  html,
               });
            },
         },
      },
   },

   trustedOrigins: [CLIENT_URL],

   user: {
      deleteUser: {
         enabled: true,
      },
   },
});

export type Auth = typeof auth;
