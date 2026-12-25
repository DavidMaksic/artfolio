<script setup lang="ts">
import { useAuthStore } from "@/stores/auth.store";
import LatestDiscussions from "@/components/feed/LatestDiscussions.vue";
import UserCardSkeleton from "@/components/skeletons/UserCardSkeleton.vue";
import UserCard from "@/components/user/UserCard.vue";

const emit = defineEmits<{
  openPost: [postId: string, commentId: string];
}>();

const auth = useAuthStore();
</script>

<template>
  <div class="flex flex-col gap-4">
    <UserCardSkeleton v-if="auth.isPending || (auth.isAuthenticated && !auth.me)" />
    <UserCard v-else-if="auth.isAuthenticated && auth.me" :user="auth.me" />

    <LatestDiscussions @open-post="(postId, commentId) => emit('openPost', postId, commentId)" />
  </div>
</template>
