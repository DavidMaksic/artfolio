import type { usePostImageEdit } from "@/composables/usePostImageEdit";
import { useMutation, useQueryClient } from "@tanstack/vue-query";
import { useFeedStore } from "@/stores/feed.store";
import { meQuery } from "@/stores/auth.store";
import { trpc } from "@/lib/trpc";

type FinalImages = Awaited<ReturnType<ReturnType<typeof usePostImageEdit>["uploadAndCollect"]>>;

interface UpdatePostInput {
  id: string;
  description: string;
  categoryId: string;
  tags: string[];
  category?: { id: string; name: string; slug: string };
}

export function useUpdatePost(
  imageEdit: Pick<ReturnType<typeof usePostImageEdit>, "uploadAndCollect" | "removedImageIds">,
) {
  const queryClient = useQueryClient();
  const feedStore = useFeedStore();

  function patchFeed(input: UpdatePostInput, finalImages: FinalImages) {
    const cover = finalImages[0];

    feedStore.patchJustCreatedPost(input.id, {
      description: input.description || null,
      categoryId: input.categoryId,
      ...(input.category && { category: input.category }),
      tags: input.tags.map((name) => ({
        id: name,
        name,
        slug: name.toLowerCase().replace(/\s+/g, "-"),
      })),
      imageCount: finalImages.length,
      ...(cover && {
        coverImage: {
          id: crypto.randomUUID(),
          imageUrl: cover.imageUrl,
          publicId: cover.publicId,
          order: 0,
          width: cover.width,
          height: cover.height,
          createdAt: new Date(),
        },
      }),
    });
  }

  // Not awaited: a failed profile lookup must not block or fail the save
  async function invalidateOwnPosts() {
    try {
      const me = await queryClient.ensureQueryData(meQuery);
      await queryClient.invalidateQueries({ queryKey: ["posts", me.username] });
    } catch (e) {
      console.error("Failed to invalidate own posts", e);
    }
  }

  return useMutation({
    mutationFn: async (input: UpdatePostInput) => {
      const finalImages = await imageEdit.uploadAndCollect();

      await trpc.post.update.mutate({
        id: input.id,
        description: input.description || undefined,
        categoryId: input.categoryId,
        tags: input.tags,
        images: finalImages,
        removedImageIds: imageEdit.removedImageIds.value,
      });

      return finalImages;
    },
    // The post is saved at this point, so nothing here may surface as a save error
    onSuccess: (finalImages, input) => {
      queryClient.invalidateQueries({ queryKey: ["post", input.id] });
      void invalidateOwnPosts();
      queryClient.invalidateQueries({ queryKey: ["feed"] });

      try {
        patchFeed(input, finalImages);
      } catch (e) {
        console.error("Failed to patch feed", e);
      }
    },
  });
}
