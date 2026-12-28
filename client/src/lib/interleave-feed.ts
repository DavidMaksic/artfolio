import type { FeedItem } from "@artfolio/shared";

export type FeedItemWithMeta = FeedItem & { suggested: boolean };

const SUGGEST_EVERY = 3; // inject a suggested post every N following posts

export function interleaveFeed(
  following: FeedItem[],
  explore: FeedItem[],
  hasMoreFollowing: boolean,
): FeedItemWithMeta[] {
  // Nothing followed yet: everything is a suggestion
  if (following.length === 0) {
    return explore.map((item) => ({ ...item, suggested: true }));
  }

  const followingProfileIds = new Set(following.map((item) => item.profileId));
  const suggestions = explore.filter(
    (item) => !item.profile.userIsFollowing && !followingProfileIds.has(item.profileId),
  );

  const result: FeedItemWithMeta[] = [];
  let next = 0;

  following.forEach((item, i) => {
    result.push({ ...item, suggested: false });
    if ((i + 1) % SUGGEST_EVERY === 0 && next < suggestions.length) {
      result.push({ ...suggestions[next++]!, suggested: true });
    }
  });

  // Following feed exhausted: continue with the remaining suggestions
  if (!hasMoreFollowing) {
    result.push(...suggestions.slice(next).map((item) => ({ ...item, suggested: true })));
  }

  return result;
}
