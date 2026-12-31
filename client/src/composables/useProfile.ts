import type { Ref } from "vue";
import { TRPCClientError } from "@trpc/client";
import { useQuery } from "@tanstack/vue-query";
import { computed } from "vue";
import { trpc } from "@/lib/trpc";

export function useProfile(username: Ref<string>) {
  const profileQuery = useQuery({
    queryKey: computed(() => ["profile", username.value]),
    queryFn: () => trpc.profile.getByUsername.query({ username: username.value }),
  });

  const postsQuery = useQuery({
    queryKey: computed(() => ["posts", username.value]),
    queryFn: () => trpc.post.getByUsername.query({ username: username.value }),
  });

  const isNotFound = computed(() => {
    const error: unknown = profileQuery.error.value;
    if (error) return error instanceof TRPCClientError && error.data?.code === "NOT_FOUND";
    return !profileQuery.isPending.value && !profileQuery.data.value;
  });

  return {
    profile: profileQuery.data,
    isPending: profileQuery.isPending,
    refetchProfile: profileQuery.refetch,
    isNotFound,
    posts: postsQuery.data,
    isLoadingPosts: postsQuery.isPending,
    isPostsError: postsQuery.isError,
    refetchPosts: postsQuery.refetch,
  };
}
