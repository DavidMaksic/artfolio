<script setup lang="ts">
import type { FeedItem } from "@artfolio/shared";
import { useQueryClient } from "@tanstack/vue-query";
import { useRouter } from "vue-router";
import { watch } from "vue";

import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import FeedActions from "@/components/feed/FeedActions.vue";
import FeedHeader from "@/components/feed/FeedHeader.vue";
import FeedImage from "@/components/feed/FeedImage.vue";

const props = defineProps<{
  post: FeedItem;
  suggested: boolean;
}>();

const emit = defineEmits<{
  open: [id: string];
  openWithComment: [id: string];
}>();

const router = useRouter();
const queryClient = useQueryClient();

// Seed the follow state cache from the feed item on mount
watch(
  () => props.post.profile.userIsFollowing,
  () => {
    const existing = queryClient.getQueryData(["follow", props.post.profileId]);
    if (!existing) {
      queryClient.setQueryData(["follow", props.post.profileId], {
        following: props.post.profile.userIsFollowing,
      });
    }
  },
  { immediate: true },
);
</script>

<template>
  <Card class="flex flex-col gap-0 p-0 border-0 bg-transparent shadow-none" :data-post-id="post.id">
    <CardHeader class="space-y-2.5 gap-0 py-2.5 px-0">
      <FeedHeader :post :suggested />
    </CardHeader>

    <CardContent
      class="flex flex-col bg-secondary border sm:border-x-0 sm:border-b-0 rounded-2xl sm:rounded-none sm:shadow-card sm:dark:shadow-none overflow-hidden transition-shadow duration-300 px-0"
    >
      <FeedImage :post @open="(id) => emit('open', id)" />
      <FeedActions :post />
      <CardDescription
        v-if="post.description"
        class="space-x-1 py-3.5 px-5.5 sm:px-3.5 border-t text-[0.9rem] -ml-px"
      >
        <span
          class="font-semibold cursor-default hover:opacity-70 dark:hover:opacity-85 transition-opacity text-black dark:text-neutral-100"
          @click="router.push({ name: 'profile', params: { username: post.profile.username } })"
          >{{ post.profile.displayName }}:</span
        >
        <span class="text-foreground/70">{{ post.description }}</span>
      </CardDescription>
    </CardContent>
  </Card>
</template>
