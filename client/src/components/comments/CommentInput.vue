<script setup lang="ts">
import { computed, useTemplateRef, watch } from "vue";
import { useMutation, useQueryClient } from "@tanstack/vue-query";
import { useTextareaAutosize } from "@vueuse/core";
import { useAuthStore } from "@/stores/auth.store";
import { useRouter } from "vue-router";
import { motion } from "motion-v";
import { Icon } from "@iconify/vue";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";

const props = defineProps<{
  postId: string;
  focusComment?: boolean;
}>();

const router = useRouter();
const queryClient = useQueryClient();

const auth = useAuthStore();
const me = computed(() => auth.me);

const commentBody = defineModel<string>("commentBody", { default: "" });
const commentInput = useTemplateRef<HTMLTextAreaElement>("commentInput");

useTextareaAutosize({ element: commentInput, input: commentBody, maxHeight: 345 });

watch(
  [() => props.focusComment, commentInput],
  ([focus, el]) => {
    if (focus && el) el.focus();
  },
  { immediate: true, flush: "post" },
);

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

function submitComment() {
  if (!commentBody.value.trim()) return;
  commentBody.value = commentBody.value.trim();
  createCommentMutation.mutate();
}
</script>

<template>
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
      class="self-start text-sm font-semibold text-neutral-800 dark:text-neutral-300 transition duration-75 disabled:opacity-70 px-3"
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
</template>
