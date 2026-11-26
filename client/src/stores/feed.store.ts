import type { QueryClient } from "@tanstack/vue-query";
import type { FeedItem } from "@artfolio/shared";

import { uploadImages, type UploadedImage } from "@/composables/usePostImageUpload";
import { validatePostDraft } from "@/lib/post-validation";
import { createPostSchema } from "@artfolio/shared";
import { extractTrpcError } from "@/lib/trpc-error";
import { defineStore } from "pinia";
import { trpc } from "@/lib/trpc";
import { ref } from "vue";

type FeedItemWithMeta = FeedItem & { suggested: boolean };

export interface PostDraft {
  files: { file: File; order: number }[];
  description: string;
  categoryId: string;
  category: { id: string; name: string; slug: string };
  tags: string[];
}

interface PendingPost {
  status: "uploading" | "error";
  error: string | null;
  retryable: boolean;
  draft: PostDraft;
  uploaded: UploadedImage[] | null;
}

class PostValidationError extends Error {}

function isNonRetryable(e: unknown) {
  if (e instanceof PostValidationError) return true;
  const code = (e as { data?: { code?: string } })?.data?.code; // TRPCClientError
  return code === "BAD_REQUEST" || code === "UNAUTHORIZED" || code === "FORBIDDEN";
}

export const useFeedStore = defineStore("feed", () => {
  const justCreatedPost = ref<FeedItemWithMeta | null>(null);
  const guestSeed = ref(crypto.randomUUID());
  const pendingPost = ref<PendingPost | null>(null);

  function regenerateGuestSeed() {
    guestSeed.value = crypto.randomUUID();
  }

  function setJustCreatedPost(post: FeedItemWithMeta) {
    justCreatedPost.value = post;
  }

  function clearJustCreatedPost() {
    justCreatedPost.value = null;
  }

  async function runPost(queryClient: QueryClient) {
    const current = pendingPost.value;
    if (!current) return;
    pendingPost.value = { ...current, status: "uploading", error: null };
    const { draft } = current;

    try {
      // Fetched first so a failure here can't happen after the post exists
      const me = await trpc.profile.getMe.query();

      const uploaded = current.uploaded ?? (await uploadImages(draft.files));
      if (pendingPost.value) pendingPost.value.uploaded = uploaded;

      const payload = createPostSchema.safeParse({
        description: draft.description || undefined,
        categoryId: draft.categoryId,
        tags: draft.tags,
        images: uploaded,
      });
      if (!payload.success) {
        throw new PostValidationError(payload.error.issues[0]?.message ?? "Post data is invalid");
      }

      const { id } = await trpc.post.create.mutate(payload.data);

      justCreatedPost.value = {
        id,
        profileId: me.id,
        categoryId: draft.categoryId,
        createdAt: new Date(),
        coverImage: {
          id: crypto.randomUUID(),
          imageUrl: uploaded[0]!.imageUrl,
          publicId: uploaded[0]!.publicId,
          order: 0,
          width: uploaded[0]!.width,
          height: uploaded[0]!.height,
          createdAt: new Date(),
        },
        imageCount: uploaded.length,
        description: draft.description || null,
        category: draft.category,
        tags: draft.tags.map((name) => ({
          id: name,
          name,
          slug: name.toLowerCase().replace(/\s+/g, "-"),
        })),
        profile: {
          username: me.username,
          displayName: me.displayName,
          profileImageUrl: me.profileImageUrl ?? null,
          userIsFollowing: false,
        },
        likeCount: 0,
        bookmarkCount: 0,
        commentCount: 0,
        userHasLiked: false,
        userHasBookmarked: false,
        suggested: false,
      };
      pendingPost.value = null;

      queryClient.invalidateQueries({ queryKey: ["posts", me.username] });
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    } catch (e) {
      if (pendingPost.value) {
        pendingPost.value = {
          ...pendingPost.value,
          status: "error",
          error: e instanceof PostValidationError ? e.message : extractTrpcError(e),
          retryable: !isNonRetryable(e),
        };
      }
    }
  }

  function startPosting(draft: PostDraft, queryClient: QueryClient) {
    if (pendingPost.value) return false;
    const check = validatePostDraft(draft);
    if (!check.success) return false;

    pendingPost.value = {
      status: "uploading",
      error: null,
      retryable: true,
      draft,
      uploaded: null,
    };

    void runPost(queryClient);
    return true;
  }

  function retryPosting(queryClient: QueryClient) {
    if (pendingPost.value?.status !== "error") return;
    void runPost(queryClient);
  }

  function discardPosting() {
    if (pendingPost.value?.status === "error") pendingPost.value = null;
  }

  return {
    justCreatedPost,
    guestSeed,
    pendingPost,
    regenerateGuestSeed,
    setJustCreatedPost,
    clearJustCreatedPost,
    startPosting,
    retryPosting,
    discardPosting,
  };
});
