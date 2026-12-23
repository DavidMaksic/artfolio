<script setup lang="ts">
import type { FeedItem } from "@artfolio/shared";
import { useEngagement } from "@/composables/useEngagement";
import { useRouter } from "vue-router";
import { computed } from "vue";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@iconify/vue";

const props = defineProps<{
  post: FeedItem;
}>();

const router = useRouter();

const { liked, bookmarked, likeCount, bookmarkCount, toggleLike, toggleBookmark } = useEngagement(
  computed(() => props.post),
);
</script>

<template>
  <div
    class="flex items-center justify-start gap-1.5 p-1.5 text-foreground/80 dark:text-muted-foreground sm:px-3.5"
  >
    <div class="flex-1 flex items-center">
      <Button
        variant="ghost"
        data-testid="like-button"
        :data-liked="liked"
        class="flex items-center justify-center gap-2 hover:bg-transparent hover:text-red-400 sm:pl-0!"
        @click="toggleLike"
      >
        <Icon
          class="size-6 transition-colors"
          :icon="liked ? 'ph:heart-fill' : 'ph:heart'"
          :class="liked && 'text-red-400'"
        />
        <span v-if="likeCount" class="inline-block text-left text-sm">
          {{ likeCount || "" }}
        </span>
      </Button>

      <Button
        variant="ghost"
        data-testid="comment-button"
        class="flex items-center justify-center gap-2 hover:bg-transparent hover:text-yellow-600"
        @click="$emit('openWithComment', post.id)"
      >
        <Icon class="size-6" icon="ph:chat-circle" />
        <span v-if="post.commentCount" class="inline-block text-left text-sm">
          {{ post.commentCount || "" }}
        </span>
      </Button>

      <Button
        variant="ghost"
        data-testid="bookmark-button"
        :data-bookmarked="bookmarked"
        class="flex items-center justify-center gap-2 hover:bg-transparent hover:text-blue-400"
        @click="toggleBookmark"
      >
        <Icon
          class="size-6 transition-colors"
          :icon="bookmarked ? 'ph:bookmark-simple-fill' : 'ph:bookmark-simple'"
          :class="bookmarked && 'text-blue-400'"
        />
        <span v-if="bookmarkCount" class="inline-block text-left text-sm">
          {{ bookmarkCount || "" }}
        </span>
      </Button>
    </div>

    <Badge
      variant="secondary"
      class="py-1 px-3 mr-1 bg-background dark:bg-background/80 text-[0.85rem] text-neutral-600 dark:text-neutral-400/80 border-neutral-200 dark:border-neutral-700/50 cursor-default hover:border-neutral-400/70 dark:hover:border-neutral-700 transition-[border-color]"
      @click="router.push({ name: 'explore', query: { category: post.category.slug } })"
    >
      {{ post.category.name }}
    </Badge>
  </div>
</template>
