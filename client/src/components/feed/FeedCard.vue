<script setup lang="ts">
import type { FeedItem } from "@artfolio/shared";
import { computed, onMounted, ref, watch } from "vue";
import { formatDistanceToNow } from "date-fns";
import { useCloudinaryUrl } from "@/composables/useCloudinaryUrl";
import { useQueryClient } from "@tanstack/vue-query";
import { useEngagement } from "@/composables/useEngagement";
import { useMediaQuery } from "@vueuse/core";
import { useAuthStore } from "@/stores/auth.store";
import { formatDate } from "@/lib/utils";
import { useFollow } from "@/composables/useFollow";
import { useRouter } from "vue-router";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@iconify/vue";

import TooltipProvider from "@/components/ui/tooltip/TooltipProvider.vue";
import TooltipContent from "@/components/ui/tooltip/TooltipContent.vue";
import TooltipTrigger from "@/components/ui/tooltip/TooltipTrigger.vue";
import PostOptions from "@/components/post/PostOptions.vue";
import Tooltip from "@/components/ui/tooltip/Tooltip.vue";

const props = defineProps<{
  post: FeedItem;
  suggested: boolean;
}>();

defineEmits<{
  open: [id: string];
  openWithComment: [id: string];
}>();

const router = useRouter();
const queryClient = useQueryClient();

const auth = useAuthStore();
const me = computed(() => auth.me);

const isPostOwner = computed(
  () => !!me.value && !!props.post && me.value.username === props.post.profile.username,
);

const { detail } = useCloudinaryUrl();
const COLUMN_WIDTH = 600;
const isPhone = useMediaQuery("(max-width: 768px)");

const feedImageWidth = computed(() => {
  const { width, height } = props.post.coverImage;
  const displayedHeight = COLUMN_WIDTH * (height / width);
  return displayedHeight < 400 ? (isPhone.value ? 550 : 750) : isPhone.value ? 600 : 900;
});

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

const { liked, bookmarked, likeCount, bookmarkCount, toggleLike, toggleBookmark } = useEngagement(
  computed(() => props.post),
);

const { following, toggleFollow } = useFollow(
  computed(() => ({
    profileId: props.post.profileId,
    userIsFollowing: props.post.profile.userIsFollowing,
  })),
);

const imageRef = ref<HTMLImageElement | null>(null);
const imageLoaded = ref(false);

onMounted(() => {
  if (imageRef.value?.complete) {
    imageLoaded.value = true;
  }
});

watch(
  () => props.post.coverImage.imageUrl,
  () => {
    imageLoaded.value = false;
  },
);
</script>

<template>
  <div class="flex flex-col" :data-post-id="post.id">
    <div class="space-y-2.5 py-2.5">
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
              class="size-9 rounded-full bg-white flex items-center justify-center border"
            >
              <Icon icon="ph:user" class="text-muted-foreground" />
            </div>
            <p class="truncate text-sm font-medium leading-tight min-w-0 ml-1">
              {{ post.profile.displayName ?? post.profile.username }}
            </p>
          </div>

          <p class="text-xs flex items-center gap-1.5 text-muted-foreground">
            <span>•</span>

            <TooltipProvider :delayDuration="700">
              <Tooltip>
                <TooltipTrigger>{{
                  formatDistanceToNow(post.createdAt, { addSuffix: false })
                }}</TooltipTrigger>
                <TooltipContent :side-offset="2">
                  <span>{{ formatDate(post.createdAt) }}</span>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </p>
        </div>

        <div class="flex items-center gap-2">
          <!-- Only show follow button on suggested posts -->
          <Button
            v-if="suggested"
            class="h-7 px-4 rounded-lg transition-colors from-blue-accent-500 to-red-accent-300 shadow-none"
            data-testid="follow-button"
            :data-following="following"
            @click="toggleFollow"
          >
            {{ following ? "Following" : "Follow" }}
          </Button>

          <PostOptions :postId="post.id" :isPostOwner iconStyle="text-3xl hover:bg-white p-1" />
        </div>
      </div>
    </div>

    <div
      class="border border-neutral-200 sm:border-x-0 sm:border-b-0 rounded-2xl sm:rounded-none sm:shadow-card overflow-hidden transition-shadow duration-300 bg-white"
    >
      <div class="relative group" @click="$emit('open', post.id)">
        <!-- Placeholder holds space while image fetches -->
        <div
          v-if="!imageLoaded"
          class="w-full bg-neutral-200 animate-pulse rounded-2xl sm:rounded-none"
          :style="{ aspectRatio: `${post.coverImage.width} / ${post.coverImage.height}` }"
        />

        <img
          ref="imageRef"
          :src="detail(post.coverImage.imageUrl, feedImageWidth)"
          :alt="post.category.name"
          class="w-full max-h-180 xs:max-h-140 2xs:max-h-120 object-cover transition-all duration-200 rounded-2xl sm:rounded-none shadow-xs"
          :class="imageLoaded ? 'opacity-100' : 'opacity-0 absolute inset-0'"
          @load="imageLoaded = true"
        />
        <div
          v-if="post.imageCount > 1"
          class="absolute top-2 right-2 flex items-center gap-1 rounded-lg bg-neutral-500/30 backdrop-blur-xl px-1 py-1"
        >
          <Icon icon="famicons:copy-outline" class="text-white drop-shadow text-lg" />
        </div>
        <div
          class="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3"
          style="
            background: radial-gradient(
              ellipse at top right,
              hsl(0 0% 80% / 0.3) 0%,
              transparent 100%
            );
          "
        />
      </div>

      <div class="flex items-center justify-start gap-1.5 p-1.5 text-neutral-700 sm:px-3.5">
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
          class="py-1 px-3 mr-1 text-[0.85rem] text-neutral-600 border-neutral-200 cursor-default hover:border-neutral-400/80 transition-[border-color]"
          @click="router.push({ name: 'explore', query: { category: post.category.slug } })"
        >
          {{ post.category.name }}
        </Badge>
      </div>

      <div
        v-if="post.description"
        class="flex items-center gap-2 py-3.5 px-5.5 sm:px-3.5 border-t border-t-neutral-200/80 text-[0.9rem] -ml-px"
      >
        <div>
          <span
            class="font-semibold cursor-default"
            @click="router.push({ name: 'profile', params: { username: post.profile.username } })"
            >{{ post.profile.displayName }}:</span
          >
          {{ post.description }}
        </div>
      </div>
    </div>
  </div>
</template>
