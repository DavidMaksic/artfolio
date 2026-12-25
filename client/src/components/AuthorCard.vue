<script setup lang="ts">
import type { PostDetail } from "@artfolio/shared";
import { Card, CardContent } from "@/components/ui/card";
import { useEngagement } from "@/composables/useEngagement";
import { useFollow } from "@/composables/useFollow";
import { computed } from "vue";
import { motion } from "motion-v";
import { Icon } from "@iconify/vue";

import { Button } from "@/components/ui/button";
import PostOptions from "@/components/post/PostOptions.vue";
import UserLink from "@/components/user/UserLink.vue";

const props = defineProps<{
  post: PostDetail;
  postId: string;
  isPostOwner: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const engagementSource = computed(() => ({
  id: props.postId,
  likeCount: props.post?.likeCount ?? 0,
  bookmarkCount: props.post?.bookmarkCount ?? 0,
  commentCount: props.post?.commentCount ?? 0,
  userHasLiked: props.post?.userHasLiked ?? false,
  userHasBookmarked: props.post?.userHasBookmarked ?? false,
}));

const { liked, bookmarked, toggleLike, toggleBookmark } = useEngagement(engagementSource);

const followSource = computed(() => ({
  profileId: props.post?.profileId ?? "",
  userIsFollowing: props.post?.profile.userIsFollowing ?? false,
}));

const { following, toggleFollow } = useFollow(followSource);
</script>

<template>
  <Card
    class="dark:bg-neutral-700/70 rounded-2xl md:rounded-none md:rounded-b-2x6 group-data-[route=explore]:dark:bg-neutral-700/70 dark:border-neutral-700/60"
    @click.stop
  >
    <CardContent class="space-y-5">
      <!-- Author -->
      <motion.div
        class="flex justify-between"
        :initial="{ opacity: 0 }"
        :animate="{ opacity: 1 }"
        :exit="{ opacity: 0 }"
        :transition="{ type: 'tween', duration: 0.1, ease: 'easeOut' }"
      >
        <UserLink :user="post.profile" size="lg">
          <div>
            <p class="text-xl font-semibold">
              {{ post.profile.displayName ?? post.profile.username }}
            </p>
            <p class="text-sm text-muted-foreground">@{{ post.profile.username }}</p>
          </div>
        </UserLink>

        <PostOptions :postId :isPostOwner @close="emit('close')" />
      </motion.div>

      <!-- Actions -->
      <motion.div
        class="flex items-center justify-between gap-1.5"
        :initial="{ opacity: 0 }"
        :animate="{ opacity: 1 }"
        :exit="{ opacity: 0 }"
        :transition="{ type: 'tween', duration: 0.1, ease: 'easeOut' }"
      >
        <Button
          v-if="!isPostOwner"
          class="flex-1 transition dark:from-blue-accent-600 dark:to-red-accent-500 dark:hover:opacity-90 shadow-[0_2px_15px_0_var(--color-neutral-300)] dark:shadow-none"
          @click="toggleFollow"
        >
          <Icon class="size-5" :icon="following ? 'ph:user-check' : 'ph:user-plus'" />
          {{ following ? "Following" : "Follow" }}
        </Button>

        <Button
          variant="secondary"
          class="flex-1 border text-red-600/80 dark:text-red-300 border-red-300 dark:border-red-300/50 hover:bg-red-50 dark:hover:bg-red-300/23"
          :class="!liked ? 'bg-white dark:bg-transparent' : 'bg-red-100/70 dark:bg-red-300/30'"
          data-testid="like-button"
          :data-liked="liked"
          @click="toggleLike"
        >
          <Icon
            class="size-5 transition-colors"
            :icon="liked ? 'ph:heart-fill' : 'ph:heart'"
            :class="liked ? 'text-red-500/80 dark:text-red-300' : ''"
          />
          Like
        </Button>

        <Button
          variant="secondary"
          class="flex-1 border text-blue-500 dark:text-blue-200 border-blue-300 dark:border-blue-300/50 hover:bg-blue-50/50 dark:hover:bg-blue-300/23"
          :class="
            !bookmarked ? 'bg-white dark:bg-transparent' : 'bg-blue-100/70 dark:bg-blue-300/30'
          "
          data-testid="bookmark-button"
          :data-bookmarked="bookmarked"
          @click="toggleBookmark"
        >
          <Icon
            class="size-5 transition-colors"
            :icon="bookmarked ? 'ph:bookmark-simple-fill' : 'ph:bookmark-simple'"
            :class="bookmarked ? 'text-blue-500/80 dark:text-blue-200/90' : ''"
          />
          Save
        </Button>
      </motion.div>

      <!-- Description -->
      <motion.p
        v-if="post.description"
        class="text-md text-neutral-800 dark:text-neutral-50 leading-relaxed py-0.5"
        :initial="{ opacity: 0 }"
        :animate="{ opacity: 1 }"
        :exit="{ opacity: 0 }"
        :transition="{ type: 'tween', duration: 0.1, ease: 'easeOut' }"
      >
        {{ post.description }}
      </motion.p>
    </CardContent>
  </Card>
</template>
