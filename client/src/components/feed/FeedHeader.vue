<script setup lang="ts">
import type { FeedItem } from "@artfolio/shared";
import { useAuthStore } from "@/stores/auth.store";
import { useFollow } from "@/composables/useFollow";
import { useRouter } from "vue-router";
import { computed } from "vue";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/vue";

import CustomTooltip from "@/components/CustomTooltip.vue";
import PostOptions from "@/components/post/PostOptions.vue";

const props = defineProps<{
  post: FeedItem;
  suggested: boolean;
}>();

const router = useRouter();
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
      <div
        class="flex items-center gap-1.5 cursor-default group"
        @click="router.push({ name: 'profile', params: { username: post.profile.username } })"
      >
        <img
          v-if="post.profile.profileImageUrl"
          :src="post.profile.profileImageUrl"
          class="size-9 rounded-full object-cover border group-hover:opacity-80 transition-opacity"
          fetchPriority="high"
        />
        <div
          v-else
          class="size-9 rounded-full bg-secondary flex items-center justify-center border"
        >
          <Icon icon="ph:user" class="text-muted-foreground" />
        </div>
        <p class="truncate text-sm font-medium leading-tight min-w-0 ml-1">
          {{ post.profile.displayName ?? post.profile.username }}
        </p>
      </div>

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
