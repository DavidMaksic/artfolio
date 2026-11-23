import { createPostSchema, MAX_IMAGE_BYTES } from "@artfolio/shared";
import { z } from "zod";

const MAX_MB = Math.round(MAX_IMAGE_BYTES / 1024 / 1024);

export type PostErrors = Partial<Record<"files" | "description" | "categoryId" | "tags", string>>;

export const postDraftSchema = createPostSchema.pick({ description: true, tags: true }).extend({
  categoryId: z.string().min(1, "Please choose a category"),
  files: z
    .array(z.object({ file: z.instanceof(File), order: z.number().int().min(0) }))
    .min(1, "Add at least one image")
    .max(10, "You can upload up to 10 images")
    .superRefine((files, ctx) => {
      files.forEach(({ file }, i) => {
        if (!file.type.startsWith("image/")) {
          ctx.addIssue({ code: "custom", path: [i], message: `"${file.name}" is not an image` });
        } else if (file.size > MAX_IMAGE_BYTES) {
          ctx.addIssue({
            code: "custom",
            path: [i],
            message: `"${file.name}" is over ${MAX_MB}MB`,
          });
        }
      });
    }),
});

export function validatePostDraft(input: unknown) {
  const result = postDraftSchema.safeParse(input);
  if (result.success) return { success: true as const, data: result.data };

  const errors: PostErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof PostErrors;
    errors[key] ??= issue.message;
  }
  return { success: false as const, errors };
}

const editImagesSchema = z
  .array(z.object({ file: z.instanceof(File).optional() })) // undefined = existing image
  .min(1, "A post needs at least one image")
  .max(10, "You can have up to 10 images")
  .superRefine((items, ctx) => {
    items.forEach(({ file }, i) => {
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        ctx.addIssue({ code: "custom", path: [i], message: `"${file.name}" is not an image` });
      } else if (file.size > MAX_IMAGE_BYTES) {
        ctx.addIssue({ code: "custom", path: [i], message: `"${file.name}" is over ${MAX_MB}MB` });
      }
    });
  });

export const postEditSchema = createPostSchema.pick({ description: true, tags: true }).extend({
  categoryId: z.string().min(1, "Please choose a category"),
  files: editImagesSchema,
});

export function validatePostEdit(input: unknown) {
  const result = postEditSchema.safeParse(input);
  if (result.success) return { success: true as const, data: result.data };

  const errors: PostErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof PostErrors;
    errors[key] ??= issue.message;
  }
  return { success: false as const, errors };
}
