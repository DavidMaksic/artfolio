import type { Sort } from "@artfolio/shared";
import { useInfiniteQuery } from "@tanstack/vue-query";
import { computed, type Ref } from "vue";
import { trpc } from "@/lib/trpc";

export function useExploreFeed(
  search: Ref<string>,
  sort: Ref<Sort>,
  category: Ref<string | undefined>,
) {
  const isSearching = computed(() => search.value.length > 0);

  // Always enabled, so it stays cached while the user searches.
  const explore = useInfiniteQuery({
    queryKey: computed(() => ["feed", "explore", sort.value, category.value ?? ""]),
    queryFn: ({ pageParam }) =>
      trpc.feed.getExplorePosts.query({
        limit: 30,
        cursor: pageParam,
        sort: sort.value,
        category: category.value,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });

  const results = useInfiniteQuery({
    queryKey: computed(() => ["posts", "search", search.value, sort.value, category.value ?? ""]),
    queryFn: ({ pageParam }) =>
      trpc.post.search.query({
        query: search.value,
        limit: 30,
        cursor: pageParam,
        sort: sort.value,
        category: category.value,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: isSearching,
  });

  const active = computed(() => (isSearching.value ? results : explore));

  return {
    isSearching,
    posts: computed(() => active.value.data.value?.pages.flatMap((p) => p.items) ?? []),
    isPending: computed(() => active.value.isPending.value),
    isError: computed(() => active.value.isError.value),
    hasNextPage: computed(() => active.value.hasNextPage.value),
    isFetchingNextPage: computed(() => active.value.isFetchingNextPage.value),
    isNextPageError: computed(() => active.value.isFetchNextPageError.value),
    fetchNextPage: () => active.value.fetchNextPage(),
    refetch: () => active.value.refetch(),
  };
}
