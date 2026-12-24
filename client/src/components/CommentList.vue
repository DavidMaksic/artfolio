<script setup lang="ts">
import type { PostDetail } from "@artfolio/shared";
import { useQuery, useMutation, useInfiniteQuery, useQueryClient } from "@tanstack/vue-query";
import { useEventListener, useTextareaAutosize } from "@vueuse/core";
import { computed, ref, useTemplateRef, watch } from "vue";
import { useIsPostOwner } from "@/composables/useIsPostOwner";
import { useAuthStore } from "@/stores/auth.store";
import { useRouter } from "vue-router";
import { nextTick } from "vue";
import { motion } from "motion-v";
import { Icon } from "@iconify/vue";
import { trpc } from "@/lib/trpc";

import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogTitle,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

import CustomTooltip from "@/components/CustomTooltip.vue";
import UserLink from "@/components/UserLink.vue";

const props = defineProps<{
  post: PostDetail;
  postId: string;
  focusComment?: boolean;
  focusCommentId?: string;
}>();

const router = useRouter();
const queryClient = useQueryClient();

const auth = useAuthStore();
const me = computed(() => auth.me);
const isPostOwner = useIsPostOwner(() => props.post);

const commentBody = defineModel<string>("commentBody", { default: "" });
const commentInput = useTemplateRef<HTMLTextAreaElement>("commentInput");

const editingBody = defineModel<string>("editingBody", { default: "" });
const editingCommentId = ref<string | null>(null);

useTextareaAutosize({ element: commentInput, input: commentBody, maxHeight: 345 });

watch(
  [() => props.focusComment, commentInput],
  ([focus, el]) => {
    if (focus && el) el.focus();
  },
  { immediate: true, flush: "post" },
);

const vFocus = {
  mounted: (el: HTMLTextAreaElement) => {
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  },
};

function onMenuCloseAutoFocus(e: Event) {
  if (editingCommentId.value) e.preventDefault();
}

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

const createCommentMutation = useMutation({
  mutationFn: () =>
    trpc.engagement.createComment.mutate({ postId: props.postId, body: commentBody.value }),
  onSuccess: () => {
    commentBody.value = "";
    queryClient.invalidateQueries({ queryKey: ["comments", props.postId] });
    queryClient.invalidateQueries({ queryKey: ["post", props.postId] });
    queryClient.invalidateQueries({ queryKey: ["feed"] });
  },
});

const deleteCommentMutation = useMutation({
  mutationFn: (commentId: string) =>
    trpc.engagement.deleteComment.mutate({ commentId, postId: props.postId }),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["comments", props.postId] });
    queryClient.invalidateQueries({ queryKey: ["post", props.postId] });
    queryClient.invalidateQueries({ queryKey: ["feed"] });
  },
});

function canDeleteComment(commentUsername: string) {
  if (!me.value) return false;
  return me.value.username === commentUsername || isPostOwner.value;
}

function submitComment() {
  if (!commentBody.value.trim()) return;
  commentBody.value = commentBody.value.trim();
  createCommentMutation.mutate();
}

// ── Edit comment ───────────────────────────────────────────

function startEdit(comment: { id: string; body: string }) {
  editingCommentId.value = comment.id;
  editingBody.value = comment.body;
}

function cancelEdit() {
  editingCommentId.value = null;
  editingBody.value = "";
}

const updateCommentMutation = useMutation({
  mutationFn: ({ commentId, body }: { commentId: string; body: string }) =>
    trpc.engagement.updateComment.mutate({ commentId, body }),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["comments", props.postId] });
    cancelEdit();
  },
});

// ── Delete post ───────────────────────────────────────────

function copyCommentLink(commentId: string) {
  const url = `${window.location.origin}${window.location.pathname}?post=${props.postId}&comment=${commentId}`;
  navigator.clipboard.writeText(url);
}

// Add white overlay to comment list container
const listRef = ref<any>(null);
const listEl = computed<HTMLElement | null>(() => listRef.value?.$el ?? listRef.value ?? null);
const showFade = ref(false);
const isScrollable = ref(false);

function updateFade() {
  const el = listEl.value;
  if (!el) return;
  isScrollable.value = el.scrollHeight > el.clientHeight + 1;
  showFade.value = el.scrollHeight - el.scrollTop - el.clientHeight > 8;
}

// Scroll events don't bubble, so attach directly to the element
useEventListener(listEl, "scroll", updateFade, { passive: true });

// Recheck whenever the element appears or its content changes
watch(
  [listEl, () => comments.value.length, isPending, editingCommentId, () => props.post],
  () => nextTick(updateFade),
  { flush: "post" },
);
</script>

<template>
  <Card
    class="dark:bg-neutral-700/60 group-data-[route=explore]:dark:bg-neutral-700/70 min-h-0 overflow-hidden md:m-4 rounded-2xl z-10 p-0 dark:border-neutral-700/60"
    @click.stop
  >
    <CardContent class="flex flex-col flex-1 min-h-0 px-0">
      <!-- List + fade -->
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

          <!-- Loading -->
          <div v-if="isPending" class="flex flex-col gap-3">
            <div v-for="i in 1" :key="i" class="space-y-2 py-2.5 first:pt-2.5">
              <div class="flex items-center justify-between gap-1.5">
                <div class="flex items-center gap-2">
                  <Skeleton class="size-8 rounded-full shrink-0" />
                  <Skeleton class="h-3.5 w-24" />
                </div>
                <Skeleton class="size-6 rounded-md shrink-0" />
              </div>
              <div class="space-y-1.5">
                <Skeleton class="h-3.5 w-full" />
                <Skeleton class="h-3.5 w-2/3" />
              </div>
            </div>
          </div>

          <!-- Empty -->
          <p v-else-if="comments.length === 0" class="text-sm text-muted-foreground">
            No comments yet.
          </p>

          <!-- Comment list -->
          <div
            v-else
            :class="[
              'flex flex-col divide-y divide-neutral-200/60 dark:divide-neutral-500/15',
              !isScrollable &&
                'last:border-b last:border-b-neutral-200/60 dark:border-b-neutral-500/15 md:last:border-b-0',
            ]"
          >
            <div
              v-for="comment in comments"
              :key="comment.id"
              :data-comment-id="comment.id"
              class="space-y-2 py-4 first:pt-1.5"
            >
              <div class="flex items-center justify-between gap-1.5">
                <div class="flex items-center gap-1.5 cursor-default">
                  <UserLink :user="comment.profile" size="xs">
                    <span class="text-sm font-semibold">
                      {{ comment.profile.displayName ?? comment.profile.username }}
                    </span>
                  </UserLink>

                  <p class="text-xs flex items-center gap-1.5 text-muted-foreground">
                    <span>•</span>
                    <CustomTooltip :createdAt="comment.createdAt" />
                  </p>
                </div>

                <!-- Comment options -->
                <DropdownMenu>
                  <DropdownMenuTrigger>
                    <Icon
                      icon="ph:dots-three"
                      class="text-3xl text-neutral-700 dark:text-neutral-300/90 dark:hover:bg-neutral-800 hover:bg-neutral-100 transition-colors p-1 rounded-md"
                    />
                  </DropdownMenuTrigger>

                  <AlertDialog>
                    <DropdownMenuContent
                      align="end"
                      class="rounded-lg w-36"
                      @close-auto-focus="onMenuCloseAutoFocus"
                    >
                      <DropdownMenuItem class="text-[0.92rem]" @click="copyCommentLink(comment.id)">
                        <Icon icon="ph:link" class="mr-2 text-sm" />
                        Copy link
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        v-if="me?.username === comment.profile.username"
                        class="text-[0.92rem]"
                        @click="startEdit(comment)"
                      >
                        <Icon icon="ph:pencil-simple-line" class="mr-2 text-sm" />
                        Edit
                      </DropdownMenuItem>
                      <AlertDialogTrigger
                        as-child
                        v-if="canDeleteComment(comment.profile.username)"
                      >
                        <DropdownMenuItem
                          class="text-destructive dark:text-red-300 hover:text-destructive! dark:hover:text-red-300! hover:bg-red-50! dark:hover:bg-red-300/15! text-[0.92rem]"
                        >
                          <Icon icon="ph:x" class="mr-2 text-sm" />
                          Delete
                        </DropdownMenuItem>
                      </AlertDialogTrigger>
                    </DropdownMenuContent>

                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete this comment?</AlertDialogTitle>
                        <AlertDialogDescription
                          >This action cannot be undone.</AlertDialogDescription
                        >
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          variant="destructive"
                          @click="deleteCommentMutation.mutate(comment.id)"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </DropdownMenu>
              </div>

              <div class="flex flex-col flex-1 min-w-0">
                <!-- Editing state -->
                <div v-if="editingCommentId === comment.id" class="flex flex-col gap-1.5">
                  <div class="bg-muted overflow-hidden rounded-md">
                    <textarea
                      v-focus
                      v-model="editingBody"
                      maxlength="1000"
                      data-testid="comment-edit-input"
                      rows="1"
                      class="block w-full min-h-33 resize-none text-sm bg-transparent px-3 py-2 outline-none textarea-scrollbar"
                      @keydown.enter.exact.prevent="
                        updateCommentMutation.mutate({
                          commentId: comment.id,
                          body: editingBody,
                        })
                      "
                      @keydown.shift.enter.exact="() => {}"
                      @keydown.escape="cancelEdit"
                    />
                  </div>
                  <div class="flex gap-2 mt-1 justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      class="text-[0.8rem] h-7 rounded-lg dark:hover:bg-neutral-700/50"
                      @click="cancelEdit"
                      >Cancel</Button
                    >
                    <Button
                      size="sm"
                      class="text-[0.8rem] px-4 h-7 rounded-lg from-blue-accent-600 to-red-accent-400 dark:from-blue-accent-700 dark:to-red-accent-500 hover:from-blue-accent-700 hover:to-red-accent-500 dark:hover:opacity-90 shadow-none transition"
                      data-testid="save-comment-button"
                      :disabled="!editingBody.trim() || updateCommentMutation.isPending.value"
                      @click="
                        updateCommentMutation.mutate({
                          commentId: comment.id,
                          body: editingBody,
                        })
                      "
                    >
                      Save
                    </Button>
                  </div>
                </div>

                <!-- Normal state -->
                <p v-else class="dark:text-neutral-100 text-sm wrap-break-word whitespace-pre-wrap">
                  {{ comment.body }}
                </p>
              </div>
            </div>

            <!-- Load more -->
            <button
              v-if="nextCursor"
              class="text-xs text-muted-foreground hover:text-foreground transition-colors text-left"
              @click="() => fetchNextPage()"
            >
              Load more comments
            </button>
          </div>
        </motion.div>

        <!-- Bottom fade -->
        <div
          class="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-white dark:from-neutral-800/90 group-data-[route=explore]:dark:from-neutral-800/60 to-transparent transition-opacity duration-300"
          :class="showFade && !editingCommentId ? 'opacity-100' : 'opacity-0'"
          aria-hidden="true"
        />
      </div>

      <!-- Comment input -->
      <motion.div
        v-if="auth.isAuthenticated"
        class="shrink-0 border-t border-border dark:border-neutral-600/70 p-4 flex items-center gap-2"
        :initial="{ opacity: 0 }"
        :animate="{ opacity: 1 }"
        :exit="{ opacity: 0 }"
        :transition="{ type: 'tween', duration: 0.1, ease: 'easeOut' }"
      >
        <img
          v-if="me?.profileImageUrl"
          :src="me.profileImageUrl"
          class="self-start size-8 rounded-full object-cover shrink-0"
        />
        <div v-else class="size-8 rounded-full bg-muted flex items-center justify-center shrink-0">
          <Icon icon="ph:user" class="text-muted-foreground text-sm" />
        </div>
        <textarea
          ref="commentInput"
          data-testid="comment-input"
          v-model="commentBody"
          placeholder="Add a comment…"
          maxlength="1000"
          class="flex-1 max-h-30 resize-none text-sm bg-transparent outline-none placeholder:text-muted-foreground textarea-scrollbar pr-1"
          @keydown.enter.exact.prevent="submitComment"
          @keydown.shift.enter.exact="() => {}"
        />
        <Button
          variant="ghost"
          class="self-start text-sm font-semibold text-neutral-800 dark:text-neutral-300 transition-colors disabled:opacity-70 px-3"
          :disabled="!commentBody.trim() || createCommentMutation.isPending.value"
          @click="submitComment"
        >
          <Icon
            v-if="createCommentMutation.isPending.value"
            icon="ph:spinner"
            class="animate-spin size-5"
          />
          <span v-else>Post</span>
        </Button>
      </motion.div>

      <motion.div
        v-else
        class="border-t border-border dark:border-neutral-600/70 p-4 text-sm text-muted-foreground text-center hover:text-foreground"
        @click="router.push({ name: 'sign-in' })"
        :initial="{ opacity: 0 }"
        :animate="{ opacity: 1 }"
        :exit="{ opacity: 0 }"
        :transition="{ type: 'tween', duration: 0.1, ease: 'easeOut' }"
      >
        <span class="cursor-default transition-colors"> Sign in to comment </span>
      </motion.div>
    </CardContent>
  </Card>
</template>
