import { createPostSchema, MAX_IMAGE_BYTES } from "@artfolio/shared";
import z from "zod";

const localImageSchema = z.object({
  file: z
    .instanceof(File)
    .refine((f) => f.size <= MAX_IMAGE_BYTES, "Images must be 10MB or smaller"),
  preview: z.string(),
  order: z.number().int().min(0),
});

export const clientPostSchema = createPostSchema.extend({
  images: z.array(localImageSchema).min(1, { error: "At least one image is required" }).max(10),
});

export type LocalImageInput = z.input<typeof localImageSchema>;
