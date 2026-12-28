<script setup lang="ts">
import { useRoute, useRouter } from "vue-router";
import { useQueryClient } from "@tanstack/vue-query";
import { computed, ref } from "vue";
import { useFeedStore } from "@/stores/feed.store";
import { useHomeFeed } from "@/composables/useHomeFeed";
import { Icon } from "@iconify/vue";

import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker";
import { Button } from "@/components/ui/button";

import PostDetailModal from "@/components/post/PostDetailModal.vue";
import DiscroverBanner from "@/components/DiscroverBanner.vue";
import PostingMarker from "@/components/feed/PostingMarker.vue";
import FeedSkeleton from "@/components/skeletons/FeedSkeleton.vue";
import FeedSidebar from "@/components/feed/FeedSidebar.vue";
import FeedCard from "@/components/feed/FeedCard.vue";

const feedStore = useFeedStore();
const queryClient = useQueryClient();
const route = useRoute();
const router = useRouter();
const commentBodies = ref<Record<string, string>>({});

const { posts, postIds, loadMore, hasNextPage, isFetchingNextPage, isPending } = useHomeFeed();

// ── Post modal (URL state) ──────────────────────────────────────
const activePostId = computed(() => (route.query.post as string | null) ?? null);
const focusComment = computed(() => route.query.focus === "true");
const focusCommentId = computed(() => (route.query.comment as string | null) ?? null);

function openPost(id: string, focus = false) {
  router.push({ query: { post: id, ...(focus ? { focus: "true" } : {}) } });
}

function openPostFromDiscussion(postId: string, commentId: string) {
  router.push({ query: { post: postId, comment: commentId } });
}

function closePost() {
  if (window.history.state?.back) {
    router.back();
  } else {
    router.replace({ query: { ...route.query, post: undefined, comment: undefined } });
  }
}
</script>

<template>
  <div class="min-h-screen bg-background transition-colors">
    <DiscroverBanner />

    <main
      class="mx-auto sm:mx-0 max-w-5xl lg:max-w-full px-5 lg:px-10 md:px-28 sm:px-0 pt-4 sm:pt-0 pb-14"
    >
      <div class="flex gap-8 items-start">
        <!-- Feed column -->
        <div class="flex-1 min-w-0 max-w-xl lg:max-w-full md:min-w-full mx-auto md:mx-0">
          <PostingMarker v-if="feedStore.pendingPost?.status === 'uploading'" />

          <Marker
            v-if="feedStore.pendingPost?.status === 'error'"
            data-testid="post-error"
            variant="separator"
            role="alert"
            class="my-11 md:my-4.5 sm:px-4 gap-0"
          >
            <MarkerIcon class="pl-3 pr-6">
              <Icon icon="ph:warning-circle" />
            </MarkerIcon>
            <MarkerContent>{{ feedStore.pendingPost?.error }}</MarkerContent>
            <Button
              variant="secondary"
              size="sm"
              class="px-2.5 ml-2 text-text bg-transparent"
              @click="feedStore.retryPosting(queryClient)"
              >Retry</Button
            >
            <Button
              variant="secondary"
              size="sm"
              class="px-2.5 mr-1 text-text bg-transparent"
              @click="feedStore.discardPosting()"
              >Discard</Button
            >
          </Marker>

          <!-- Loading -->
          <FeedSkeleton v-if="isPending" />

          <template v-else>
            <div v-if="posts.length > 0" class="grid grid-cols-1 gap-8">
              <FeedCard
                v-for="post in posts"
                :key="post.id"
                :post="post"
                :suggested="post.suggested"
                @open="openPost($event)"
                @open-with-comment="openPost($event, true)"
              />
            </div>

            <div v-else class="flex flex-col items-center gap-3 py-24 text-center">
              <Icon icon="ph:image-square-duotone" class="text-6xl text-muted-foreground" />
              <p class="text-muted-foreground">No posts yet — be the first to share your work.</p>
            </div>

            <div v-if="hasNextPage" class="mt-10 flex justify-center">
              <Button variant="outline" :disabled="isFetchingNextPage" @click="loadMore">
                <Icon v-if="isFetchingNextPage" icon="ph:spinner" class="mr-2 animate-spin" />
                <Icon icon="ph:caret-down" class="mr-0.5" />
                {{ isFetchingNextPage ? "Loading…" : "Load more" }}
              </Button>
            </div>
          </template>
        </div>

        <!-- Sidebar column -->
        <div class="md:hidden w-80 md:w-full sticky mt-14 top-22 lg:top-20 shrink-0">
          <FeedSidebar @open-post="openPostFromDiscussion" />
        </div>
      </div>
    </main>

    <PostDetailModal
      :post-id="activePostId"
      :post-ids="postIds"
      :focus-comment="focusComment"
      :focus-comment-id="focusCommentId ?? undefined"
      v-model:comment-body="commentBodies[activePostId!]"
      @close="closePost"
      @navigate="router.replace({ query: { post: $event } })"
    />
  </div>
</template>
