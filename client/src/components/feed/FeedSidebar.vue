<script setup lang="ts">
import type { DiscussionItem } from "@artfolio/shared";
import { useInfiniteQuery } from "@tanstack/vue-query";
import { cloudinaryUrl } from "@/lib/cloudinary";
import { useAuthStore } from "@/stores/auth.store";
import { useRouter } from "vue-router";
import { computed, watch } from "vue";
import { Icon } from "@iconify/vue";
import { trpc } from "@/lib/trpc";

import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const router = useRouter();
const isLoadingMe = computed(() => auth.isAuthenticated && !auth.me);
const auth = useAuthStore();
const me = computed(() => auth.me);

const emit = defineEmits<{
  openPost: [postId: string, commentId: string];
}>();

// ── Latest discussions ─────────────────────────────────────────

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
  <div class="flex flex-col gap-4">
    <!-- Profile card -->
    <template v-if="auth.isPending || (auth.isAuthenticated && isLoadingMe)">
      <div class="bg-white rounded-2xl border border-neutral-200 p-4 flex items-center gap-3">
        <Skeleton class="size-12 rounded-full shrink-0" />
        <div class="min-w-0 space-y-1.5">
          <Skeleton class="h-3.5 w-30" />
          <Skeleton class="h-2 w-18" />
        </div>
      </div>
    </template>

    <div
      v-if="auth.isAuthenticated && me"
      class="bg-secondary rounded-2xl border p-4 flex items-center gap-3 cursor-default hover:bg-secondary/50 dark:hover:bg-neutral-700/50 transition-colors"
      @click="router.push({ name: 'profile', params: { username: me.username } })"
    >
      <img
        v-if="me.profileImageUrl"
        :src="me.profileImageUrl"
        class="size-12 rounded-full object-cover shrink-0 border"
      />
      <div
        v-else
        class="size-12 rounded-full bg-secondary dark:bg-neutral-900/70 border flex items-center justify-center shrink-0"
      >
        <Icon icon="ph:user" class="text-muted-foreground text-[1.35rem]" />
      </div>
      <div class="min-w-0">
        <p class="font-semibold truncate">
          {{ me.displayName ?? me.username }}
        </p>
        <p class="text-xs text-muted-foreground truncate">@{{ me.username }}</p>
      </div>
      <Icon icon="ph:arrow-right" class="text-muted-foreground ml-auto shrink-0" />
    </div>

    <!-- Latest discussions -->
    <div class="bg-secondary rounded-2xl border overflow-hidden flex flex-col">
      <div class="px-4 py-3 border-b border-b-neutral-200/70 dark:border-b-border shrink-0">
        <p class="font-semibold text-sm">Latest Discussions</p>
      </div>

      <div class="min-h-96 max-h-[60vh] overflow-y-auto textarea-scrollbar divide-y divide-subtle">
        <!-- Loading -->
        <template v-if="isPending">
          <div class="divide-y divide-subtle">
            <div v-for="n in 5" :key="n" class="flex items-center gap-2.5 py-3 px-3">
              <Skeleton class="size-10 rounded-full shrink-0 self-start" />
              <div class="w-full flex flex-col gap-2 py-1">
                <Skeleton class="h-3 w-[85%]" />
                <Skeleton class="h-3 w-[95%]" />
                <Skeleton class="h-3 w-[70%]" />
              </div>
              <Skeleton class="size-12 rounded-lg shrink-0" />
            </div>
          </div>
        </template>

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
            :src="
              cloudinaryUrl(item.coverImage.imageUrl, { width: 450, height: 450, crop: 'fill' })
            "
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
  </div>
</template>
