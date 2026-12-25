<script setup lang="ts">
import type { PostDetail } from "@artfolio/shared";
import { computed, ref, useTemplateRef, type ComponentPublicInstance } from "vue";
import { useQuery, useInfiniteQuery } from "@tanstack/vue-query";
import { useScrollFade } from "@/composables/useScrollFade";
import { motion } from "motion-v";
import { trpc } from "@/lib/trpc";

import { Card, CardContent } from "@/components/ui/card";
import CommentListSkeleton from "@/components/skeletons/CommentListSkeleton.vue";
import CommentInput from "@/components/comments/CommentInput.vue";
import CommentItem from "@/components/comments/CommentItem.vue";

const props = defineProps<{
  post: PostDetail;
  postId: string;
  focusComment?: boolean;
  focusCommentId?: string;
}>();

const editingCommentId = ref<string | null>(null);

const {
  data: commentsData,
  isPending,
  fetchNextPage,
} = useInfiniteQuery({
  queryKey: computed(() => ["comments", props.postId]),
  queryFn: ({ pageParam }) =>
    trpc.engagement.getComments.query({
      postId: props.postId,
      limit: 20,
      cursor: pageParam,
    }),
  getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  initialPageParam: undefined as string | undefined,
});

// Fetch the focused comment if provided
const { data: focusedComment } = useQuery({
  queryKey: computed(() => ["comment", props.focusCommentId]),
  queryFn: () => trpc.engagement.getCommentById.query({ commentId: props.focusCommentId! }),
  enabled: computed(() => !!props.focusCommentId),
});

// Merge focused comment at the top, deduplicate rest
const comments = computed(() => {
  const pages = commentsData.value?.pages.flatMap((p) => p.items) ?? [];
  if (!focusedComment.value) return pages;
  const rest = pages.filter((c) => c.id !== focusedComment.value!.id);
  return [focusedComment.value, ...rest];
});

const nextCursor = computed(() => commentsData.value?.pages.at(-1)?.nextCursor ?? null);

// ── Edit comment logic ───────────────────────────────────────────

const editingBody = ref("");

function startEdit(comment: { id: string; body: string }) {
  editingCommentId.value = comment.id;
  editingBody.value = comment.body;
}

function cancelEdit() {
  editingCommentId.value = null;
  editingBody.value = "";
}

// Add white overlay to comment list container
const listRef = useTemplateRef<ComponentPublicInstance>("listRef");

const { showFade, isScrollable } = useScrollFade(listRef, [
  () => comments.value.length,
  isPending,
  editingCommentId,
  () => props.post,
]);
</script>

<template>
  <Card
    class="dark:bg-neutral-700/60 group-data-[route=explore]:dark:bg-neutral-700/70 min-h-0 overflow-hidden md:m-4 rounded-2xl z-10 p-0 dark:border-neutral-700/60"
    @click.stop
  >
    <CardContent class="flex flex-col flex-1 min-h-0 px-0">
      <div class="relative flex flex-col flex-1 min-h-0">
        <motion.div
          ref="listRef"
          class="flex flex-col flex-1 min-h-0 px-6 py-5 gap-4 overflow-y-auto overscroll-contain md:overflow-visible md:overscroll-auto"
          :initial="{ opacity: 0 }"
          :animate="{ opacity: 1 }"
          :exit="{ opacity: 0 }"
          :transition="{ type: 'tween', duration: 0.1, ease: 'easeOut' }"
        >
          <div class="font-semibold">
            Comments
            <span v-if="comments.length > 1" class="text-muted-foreground"
              >({{ comments.length }})</span
            >
          </div>

          <!-- Comment list -->
          <div
            v-if="comments.length"
            :class="[
              'flex flex-col divide-y divide-neutral-200/60 dark:divide-neutral-500/15',
              !isScrollable &&
                'last:border-b last:border-b-neutral-200/60 dark:border-b-neutral-500/15 md:last:border-b-0',
            ]"
          >
            <CommentItem
              v-for="comment in comments"
              :key="comment.id"
              v-model:editing-body="editingBody"
              :comment
              :post
              :postId
              :editingCommentId
              :startEdit
              :cancelEdit
            />

            <!-- Load more -->
            <button
              v-if="nextCursor"
              class="text-xs text-muted-foreground hover:text-foreground transition-colors text-left"
              @click="() => fetchNextPage()"
            >
              Load more comments
            </button>
          </div>

          <CommentListSkeleton v-else-if="isPending" />

          <!-- Empty -->
          <p v-else class="text-sm text-muted-foreground">No comments yet.</p>
        </motion.div>

        <!-- Bottom fade -->
        <div
          class="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-white dark:from-neutral-800/90 group-data-[route=explore]:dark:from-neutral-800/60 to-transparent transition-opacity duration-300"
          :class="showFade && !editingCommentId ? 'opacity-100' : 'opacity-0'"
          aria-hidden="true"
        />
      </div>

      <CommentInput :postId :focusComment />
    </CardContent>
  </Card>
</template>
