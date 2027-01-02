import { z } from 'zod';

const RESERVED_USERNAMES = [
   'admin',
   'me',
   'settings',
   'profile',
   'edit',
   'explore',
   'feed',
   'login',
   'logout',
   'signin',
   'signup',
   'verify',
   'api',
   'static',
   'help',
   'about',
   'terms',
   'privacy',
   'support',
];

export const usernameSchema = z
   .string()
   .min(3, 'Username must be at least 3 characters')
   .max(32, 'Username must be at most 32 characters')
   .regex(
      /^[a-z0-9_]+$/,
      'Username can only contain lowercase letters, numbers, and underscores',
   )
   .refine(
      (val) => !RESERVED_USERNAMES.includes(val),
      'This username is reserved',
   );

export const updateProfileSchema = z.object({
   username: usernameSchema,
   displayName: z
      .string()
      .trim()
      .min(1, 'This field is required')
      .max(64, 'Use 64 characters or fewer'),
   bio: z.string().max(500, 'Use 500 characters or fewer').optional(),
   location: z.string().max(100, 'Use 100 characters or fewer').optional(),
   website: z
      .union([
         z.url({
            protocol: /^https?$/,
            hostname: z.regexes.domain,
            error: 'Enter a full URL, like https://example.com',
         }),
         z.literal(''),
      ])
      .optional(),
   availableForCommissions: z.boolean().optional(),
   profileSetupCompleted: z.boolean().optional(),
   profileImageUrl: z.url().optional(),
});

export const profileSchema = z.object({
   id: z.string(),
   userId: z.string(),
   username: z.string(),
   displayName: z.string().nullable(),
   bio: z.string().nullable(),
   profileImageUrl: z.string().nullable(),
   location: z.string().nullable(),
   website: z.string().nullable(),
   availableForCommissions: z.boolean(),
   profileSetupCompleted: z.boolean(),
   createdAt: z.date(),
   updatedAt: z.date(),
});

export const followCountsSchema = z.object({
   followerCount: z.number(),
   followingCount: z.number(),
   userIsFollowing: z.boolean(),
});

export const getFollowsInputSchema = z.object({
   profileId: z.string(),
   limit: z.number().min(1).max(50).default(20),
   cursor: z.string().optional(), // createdAt ISO string
});

export const profileWithFollowSchema = profileSchema.extend(
   followCountsSchema.shape,
);

export type Profile = z.infer<typeof profileSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ProfileWithFollow = z.infer<typeof profileWithFollowSchema>;
