<script setup lang="ts">
import type { PostDetail } from "@artfolio/shared";
import { useIsPostOwner } from "@/composables/useIsPostOwner";
import { useQueryClient } from "@tanstack/vue-query";
import { watch } from "vue";

import PostSidebarSkeleton from "@/components/skeletons/PostSidebarSkeleton.vue";
import CategoryCard from "@/components/CategoryCard.vue";
import CommentList from "@/components/comments/CommentList.vue";
import AuthorCard from "@/components/AuthorCard.vue";

const props = defineProps<{
  post: PostDetail | undefined;
  postId: string;
  focusComment?: boolean;
  focusCommentId?: string;
}>();

const emit = defineEmits<{
  close: [];
}>();

const queryClient = useQueryClient();
const isPostOwner = useIsPostOwner(() => props.post);

// Seed follow state from post detail on mount
watch(
  () => props.post,
  (post) => {
    if (!post?.profileId) return;
    const existing = queryClient.getQueryData(["follow", post.profileId]);
    if (!existing) {
      queryClient.setQueryData(["follow", post.profileId], {
        following: post.profile.userIsFollowing,
      });
    }
  },
  { immediate: true },
);
</script>

<template>
  <aside
    class="grid h-dvh md:h-auto grid-rows-[auto_minmax(0,1fr)_auto] gap-3 md:gap-0 py-6 pr-6 md:p-0"
    @click="emit('close')"
  >
    <template v-if="post">
      <AuthorCard :post :postId :isPostOwner @close="emit('close')" />
      <CommentList :post :postId :focusComment :focusCommentId :isPostOwner />
      <CategoryCard :post />
    </template>

    <PostSidebarSkeleton v-else />
  </aside>
</template>
