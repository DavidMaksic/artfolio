import { createPostSchema, MAX_IMAGE_BYTES } from "@artfolio/shared";
import type { usePostImageEdit } from "@/composables/usePostImageEdit";
import z from "zod";

export type EditImage = ReturnType<typeof usePostImageEdit>["images"]["value"][number];

export const editPostSchema = z.object({
  description: createPostSchema.shape.description.unwrap(),
  categoryId: createPostSchema.shape.categoryId,
  tags: createPostSchema.shape.tags.unwrap(),
  images: z
    .array(
      z
        .custom<EditImage>()
        .refine(
          (i) => i.kind === "existing" || i.file.size <= MAX_IMAGE_BYTES,
          "Images must be 10MB or smaller",
        ),
    )
    .min(1, "At least one image is required")
    .max(10),
});
