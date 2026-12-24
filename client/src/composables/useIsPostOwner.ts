import type { FeedItem, PostDetail } from "@artfolio/shared";
import { computed, toValue, type MaybeRefOrGetter } from "vue";
import { useAuthStore } from "@/stores/auth.store";

type Post = PostDetail | FeedItem;

export function useIsPostOwner(post: MaybeRefOrGetter<Post | null | undefined>) {
  const auth = useAuthStore();

  return computed(() => {
    const myUsername = auth.me?.username;
    return !!myUsername && toValue(post)?.profile.username === myUsername;
  });
}
