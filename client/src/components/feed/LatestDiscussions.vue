<script setup lang="ts">
import type { DiscussionItem } from "@artfolio/shared";
import { useInfiniteQuery } from "@tanstack/vue-query";
import { cloudinaryUrl } from "@/lib/cloudinary";
import { computed } from "vue";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import DiscussionsSkeleton from "@/components/skeletons/DiscussionsSkeleton.vue";

const emit = defineEmits<{
  openPost: [postId: string, commentId: string];
}>();

const {
  data: discussionsData,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  isPending,
} = useInfiniteQuery({
  queryKey: ["discussions"],
  queryFn: ({ pageParam }) =>
    trpc.engagement.getLatestDiscussions.query({
      limit: 5,
      cursor: pageParam,
    }),
  initialPageParam: undefined as string | undefined,
  getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  refetchInterval: 30_000,
});

const discussions = computed<DiscussionItem[]>(
  () => discussionsData.value?.pages.flatMap((p) => p.items) ?? [],
);

const totalLoaded = computed(() => discussions.value.length);

// Cap at 10 total — hide button after second page
const canLoadMore = computed(() => (hasNextPage.value && totalLoaded.value < 10) || !isPending);
</script>

<template>
  <!-- Latest discussions -->
  <div class="bg-secondary rounded-2xl border overflow-hidden flex flex-col">
    <div class="px-4 py-3 border-b border-b-neutral-200/70 dark:border-b-border shrink-0">
      <p class="font-semibold text-sm">Latest Discussions</p>
    </div>

    <div class="min-h-96 max-h-[60vh] overflow-y-auto textarea-scrollbar divide-y divide-subtle">
      <!-- Loading -->
      <DiscussionsSkeleton v-if="isPending" />

      <div
        v-for="item in discussions"
        :key="item.id"
        class="flex items-center gap-3 py-3 px-3 hover:bg-secondary/50 dark:hover:bg-neutral-700/20 transition-colors cursor-default"
        @click="emit('openPost', item.postId, item.id)"
      >
        <!-- Comment content -->
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2.5 mb-0.5">
            <img
              v-if="item.profile.profileImageUrl"
              :src="item.profile.profileImageUrl"
              class="size-10 rounded-full object-cover shrink-0 self-start border"
            />
            <div
              v-else
              class="size-10 rounded-full bg-white border flex items-center justify-center shrink-0"
            >
              <Icon icon="ph:user" class="text-muted-foreground text-lg" />
            </div>
            <div class="flex items-center gap-1">
              <p class="text-[0.85rem] text-foreground/70 line-clamp-3">
                <span class="font-medium text-foreground truncate">
                  {{ item.profile.displayName ?? item.profile.username }}: </span
                >{{ item.body }}
              </p>
            </div>
          </div>
        </div>

        <!-- Post thumbnail -->
        <img
          :src="cloudinaryUrl(item.coverImage.imageUrl, { width: 450, height: 450, crop: 'fill' })"
          class="size-12 rounded-lg object-cover shrink-0 border"
        />
      </div>

      <!-- Empty state -->
      <div
        v-if="discussions.length === 0 && !isPending"
        class="p-4 text-center text-sm text-muted-foreground"
      >
        No discussions yet.
      </div>
    </div>

    <!-- View more -->
    <div
      v-if="canLoadMore"
      class="p-2 border-t border-t-neutral-200/70 dark:border-t-border shrink-0"
    >
      <Button
        variant="ghost"
        size="sm"
        class="w-full text-xs text-muted-foreground hover:text-foreground dark:hover:bg-neutral-700/40"
        :disabled="isFetchingNextPage"
        @click="fetchNextPage()"
      >
        <Icon v-if="isFetchingNextPage" icon="ph:spinner" class="mr-1.5 animate-spin" />
        {{ isFetchingNextPage ? "Loading…" : "View more" }}
      </Button>
    </div>
  </div>
</template>
