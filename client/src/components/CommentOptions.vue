<script setup lang="ts">
import type { Comment, PostDetail } from "@artfolio/shared";
import { useMutation, useQueryClient } from "@tanstack/vue-query";
import { useIsPostOwner } from "@/composables/useIsPostOwner";
import { useAuthStore } from "@/stores/auth.store";
import { computed } from "vue";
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

type CommentBase = Omit<Comment, "profile"> & {
  profile: Omit<Comment["profile"], "userIsFollowing">;
};

const props = defineProps<{
  post: PostDetail;
  postId: string;
  comment: CommentBase;
  editingCommentId: string | null;
  startEdit: (comment: { id: string; body: string }) => void;
}>();

const auth = useAuthStore();
const me = computed(() => auth.me);
const isPostOwner = useIsPostOwner(() => props.post);
const queryClient = useQueryClient();

function onMenuCloseAutoFocus(e: Event) {
  if (props.editingCommentId) e.preventDefault();
}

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

function copyCommentLink(commentId: string) {
  const url = `${window.location.origin}${window.location.pathname}?post=${props.postId}&comment=${commentId}`;
  navigator.clipboard.writeText(url);
}
</script>

<template>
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

        <AlertDialogTrigger as-child v-if="canDeleteComment(comment.profile.username)">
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
          <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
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
</template>
