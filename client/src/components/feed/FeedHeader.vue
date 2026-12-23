<script setup lang="ts">
import type { FeedItem } from "@artfolio/shared";
import { useAuthStore } from "@/stores/auth.store";
import { useFollow } from "@/composables/useFollow";
import { computed } from "vue";
import { Button } from "@/components/ui/button";

import CustomTooltip from "@/components/CustomTooltip.vue";
import PostOptions from "@/components/post/PostOptions.vue";
import UserLink from "@/components/UserLink.vue";

const props = defineProps<{
  post: FeedItem;
  suggested: boolean;
}>();

const auth = useAuthStore();
const me = computed(() => auth.me);

const isPostOwner = computed(
  () => !!me.value && !!props.post && me.value.username === props.post.profile.username,
);

const { following, toggleFollow } = useFollow(
  computed(() => ({
    profileId: props.post.profileId,
    userIsFollowing: props.post.profile.userIsFollowing,
  })),
);
</script>

<template>
  <!-- Author -->
  <div class="flex items-center justify-between gap-2 sm:px-2">
    <div class="flex items-center gap-1.5">
      <UserLink :user="post.profile" size="sm">
        <p class="truncate text-sm font-medium leading-tight min-w-0 ml-1">
          {{ post.profile.displayName ?? post.profile.username }}
        </p>
      </UserLink>

      <p class="text-xs flex items-center gap-1.5 text-muted-foreground">
        <span>•</span>
        <CustomTooltip :createdAt="post.createdAt" />
      </p>
    </div>

    <div class="flex items-center gap-2">
      <!-- Only show follow button on suggested posts -->
      <Button
        v-if="suggested"
        class="h-7 px-4 rounded-lg transition-colors from-blue-accent-500 to-red-accent-300 dark:from-blue-accent-600 dark:to-red-accent-400 dark:hover:from-blue-accent-600/90 dark:hover:to-red-accent-400/90 shadow-none"
        data-testid="follow-button"
        :data-following="following"
        @click="toggleFollow"
      >
        {{ following ? "Following" : "Follow" }}
      </Button>

      <PostOptions :postId="post.id" :isPostOwner iconStyle="text-3xl hover:bg-white p-1" />
    </div>
  </div>
</template>
