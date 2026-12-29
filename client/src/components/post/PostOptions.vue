<script setup lang="ts">
import { useMutation, useQueryClient } from "@tanstack/vue-query";
import { computed, ref } from "vue";
import { useAuthStore } from "@/stores/auth.store";
import { useFeedStore } from "@/stores/feed.store";
import { useRouter } from "vue-router";
import { trpc } from "@/lib/trpc";
import { Icon } from "@iconify/vue";
import { cn } from "@/lib/utils";

import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ConfirmDialog from "@/components/ConfirmDialog.vue";

const props = defineProps<{
  postId: string;
  isPostOwner: boolean;
  iconStyle?: string;
}>();

const emit = defineEmits<{
  close: [];
}>();

const router = useRouter();
const queryClient = useQueryClient();
const deleteDialogOpen = ref(false);

const feedStore = useFeedStore();
const auth = useAuthStore();
const me = computed(() => auth.me);

const deletePostMutation = useMutation({
  mutationFn: () => trpc.post.delete.mutate({ id: props.postId }),
  onSuccess: () => {
    if (me.value) queryClient.invalidateQueries({ queryKey: ["posts", me.value.username] });
    queryClient.invalidateQueries({ queryKey: ["post", props.postId] });
    queryClient.invalidateQueries({ queryKey: ["feed"] });
    feedStore.clearJustCreatedPost();
    emit("close");
  },
});

function copyPostLink() {
  const url = `${window.location.origin}${window.location.pathname}?post=${props.postId}`;
  navigator.clipboard.writeText(url);
}
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger class="self-start">
      <Icon
        icon="ph:dots-three"
        :class="
          cn(
            'text-4xl text-neutral-700 dark:text-neutral-300/90 dark:hover:bg-neutral-800 transition-colors p-1.5 rounded-md',
            props.iconStyle,
          )
        "
      />
    </DropdownMenuTrigger>

    <DropdownMenuContent align="end" class="rounded-lg w-36">
      <DropdownMenuItem class="text-[0.92rem]" @click="copyPostLink">
        <Icon icon="ph:link" class="mr-2 text-sm" />
        Copy link
      </DropdownMenuItem>

      <template v-if="isPostOwner">
        <DropdownMenuItem
          class="text-[0.92rem]"
          @click="router.push({ name: 'post-edit', params: { id: postId } })"
        >
          <Icon icon="ph:pencil-simple-line" class="mr-2 text-sm" />
          Edit
        </DropdownMenuItem>

        <DropdownMenuItem
          class="text-destructive dark:text-red-300 hover:text-destructive! dark:hover:text-red-300! hover:bg-red-50! dark:hover:bg-red-300/15! text-[0.92rem]"
          @select="deleteDialogOpen = true"
        >
          <Icon icon="ph:x" class="mr-2 text-sm" />
          Delete
        </DropdownMenuItem>
      </template>
    </DropdownMenuContent>

    <ConfirmDialog
      v-model:open="deleteDialogOpen"
      title="Delete this post?"
      description="This action cannot be undone. The post and all its images will be permanently removed."
      confirm-label="Delete"
      @confirm="deletePostMutation.mutate()"
    />
  </DropdownMenu>
</template>
