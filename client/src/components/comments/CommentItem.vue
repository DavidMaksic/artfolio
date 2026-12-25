<script setup lang="ts">
import type { Comment, PostDetail } from "@artfolio/shared";
import { useMutation, useQueryClient } from "@tanstack/vue-query";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";

import CommentOptions from "@/components/comments/CommentOptions.vue";
import CustomTooltip from "@/components/CustomTooltip.vue";
import UserLink from "@/components/user/UserLink.vue";

type CommentBase = Omit<Comment, "profile"> & {
  profile: Omit<Comment["profile"], "userIsFollowing">;
};

const props = defineProps<{
  comment: CommentBase;
  post: PostDetail;
  postId: string;
  editingCommentId: string | null;
  startEdit: (comment: { id: string; body: string }) => void;
  cancelEdit: () => void;
}>();

const queryClient = useQueryClient();
const editingBody = defineModel<string>("editingBody", { required: true });

const vFocus = {
  mounted: (el: HTMLTextAreaElement) => {
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  },
};

const updateCommentMutation = useMutation({
  mutationFn: ({ commentId, body }: { commentId: string; body: string }) =>
    trpc.engagement.updateComment.mutate({ commentId, body }),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["comments", props.postId] });
    props.cancelEdit();
  },
});
</script>

<template>
  <div :data-comment-id="comment.id" class="space-y-2 py-4 first:pt-1.5">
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

      <CommentOptions :post :postId :comment :editingCommentId :startEdit />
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
</template>
