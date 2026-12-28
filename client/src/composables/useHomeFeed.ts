import { interleaveFeed, type FeedItemWithMeta } from "@/lib/interleave-feed";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/vue-query";
import { useAuthStore } from "@/stores/auth.store";
import { useFeedStore } from "@/stores/feed.store";
import { computed } from "vue";
import { trpc } from "@/lib/trpc";

export function useHomeFeed() {
  const auth = useAuthStore();
  const feedStore = useFeedStore();

  // ── Following feed (authenticated) ─────────────────────────────
  const {
    data: followingData,
    fetchNextPage: fetchNextFollowing,
    hasNextPage: hasNextFollowing,
    isFetchingNextPage: isFetchingNextFollowing,
    isPending: isFollowingPending,
  } = useInfiniteQuery({
    queryKey: ["feed", "following"],
    queryFn: ({ pageParam }) => trpc.feed.getFollowingFeed.query({ limit: 15, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: computed(() => auth.isAuthenticated),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  // ── Explore / guest feed ───────────────────────────────────────
  const {
    data: exploreData,
    fetchNextPage: fetchNextExplore,
    hasNextPage: hasNextExplore,
    isFetchingNextPage: isFetchingNextExplore,
    isPending: isExplorePending,
  } = useInfiniteQuery({
    queryKey: computed(() => ["feed", "explore", feedStore.guestSeed]),
    queryFn: ({ pageParam }) =>
      trpc.feed.getExplorePosts.query({
        limit: 15,
        cursor: pageParam,
        excludeOwn: true,
        excludeFollowing: true,
        shuffleSeed: feedStore.guestSeed,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    // Also runs if the following query fails, so the skeleton can't hang
    enabled: computed(() => !auth.isAuthenticated || !isFollowingPending.value),
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  // ── Combined feed ──────────────────────────────────────────────
  const followingItems = computed(() => followingData.value?.pages.flatMap((p) => p.items) ?? []);
  const exploreItems = computed(() => exploreData.value?.pages.flatMap((p) => p.items) ?? []);

  const posts = computed<FeedItemWithMeta[]>(() => {
    if (!auth.isAuthenticated) {
      return exploreItems.value.map((item) => ({ ...item, suggested: false }));
    }

    const result = interleaveFeed(
      followingItems.value,
      exploreItems.value,
      !!hasNextFollowing.value,
    );

    return feedStore.justCreatedPost ? [feedStore.justCreatedPost, ...result] : result;
  });

  const postIds = computed(() => posts.value.map((p) => p.id));

  // ── Pagination and status ──────────────────────────────────────
  // Prefer loading more following posts; fall back to explore if exhausted
  function loadMore() {
    if (hasNextFollowing.value) {
      fetchNextFollowing();
    } else if (hasNextExplore.value) {
      fetchNextExplore();
    }
  }

  const hasNextPage = computed(() => {
    const followingHasContent = auth.isAuthenticated && followingItems.value.length > 0;
    if (!followingHasContent) return hasNextExplore.value;
    return hasNextFollowing.value || hasNextExplore.value;
  });

  const isFetchingNextPage = computed(
    () => isFetchingNextFollowing.value || isFetchingNextExplore.value,
  );

  const isPending = computed(() =>
    auth.isAuthenticated
      ? isFollowingPending.value || isExplorePending.value
      : isExplorePending.value,
  );

  return { posts, postIds, loadMore, hasNextPage, isFetchingNextPage, isPending };
}
