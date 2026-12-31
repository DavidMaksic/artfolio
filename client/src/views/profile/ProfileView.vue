<script setup lang="ts">
import { useRoute, useRouter } from "vue-router";
import { useProfileTheme } from "@/composables/useProfileTheme";
import { computed, watch } from "vue";
import { useAuthStore } from "@/stores/auth.store";
import { useProfile } from "@/composables/useProfile";
import { useTitle } from "@vueuse/core";
import { Icon } from "@iconify/vue";

import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

import ProfileSidebar from "@/components/profile/ProfileSidebar.vue";
import PostGrid from "@/components/post/PostGrid.vue";

const route = useRoute();
const router = useRouter();
const username = computed(() => route.params.username as string);
const title = useTitle();

const {
  profile,
  isPending,
  refetchProfile,
  isNotFound,
  posts,
  isLoadingPosts,
  isPostsError,
  refetchPosts,
} = useProfile(username);

const { cssVars, bgAlpha, isShown, paletteReady } = useProfileTheme(profile);

const auth = useAuthStore();
const isOwner = computed(() => !!auth.user && auth.user.id === profile.value?.userId);
const paBase = computed(() => "var(--pa-h) var(--pa-s) var(--pa-l)");

watch(
  profile,
  (p) => {
    if (p) title.value = `${p.displayName} (@${p.username}) · Artfolio`;
  },
  { immediate: true },
);
</script>

<template>
  <div
    class="profile-root min-h-screen bg-background"
    :class="{ 'pa-vars-anim': paletteReady }"
    :style="cssVars"
  >
    <!-- Loading or Profile -->
    <template v-if="isPending || profile">
      <div class="relative md:pt-5 sm:pt-0 flex md:flex-col min-h-screen transition">
        <!-- Background accent -->
        <div
          class="profile-bg fixed inset-0 z-0 pointer-events-none [--bg-size:200%_200%] [--bg-pos:-80%_60%] md:[--bg-pos:0%_-60%]"
          :class="{ 'profile-bg-hsl-anim': isShown }"
          :style="{ '--pa-a': bgAlpha }"
        />

        <Skeleton
          v-if="isPending"
          class="w-76 lg:w-62 shrink-0 h-[calc(100vh-7.2rem)] mt-5 md:mt-2 sm:mt-4.5 ml-5 sticky top-10 rounded-2xl md:relative md:top-auto md:w-[60%] sm:w-3/4 xs:w-[94%] md:h-77 md:mb-2 md:mx-auto"
        />

        <ProfileSidebar
          v-else-if="profile"
          :profile
          :isOwner
          :paBase
          :animateHsl="isShown"
          :postCount="posts?.items.length"
        />

        <div
          v-if="isPostsError && !posts"
          class="relative flex-1 flex flex-col items-center gap-3 py-24"
        >
          <p class="text-sm text-muted-foreground">Couldn't load posts.</p>
          <Button variant="ghost" @click="refetchPosts()">Try again</Button>
        </div>

        <div
          v-else-if="!isPending && posts?.items.length === 0"
          class="fixed inset-0 flex items-center justify-center text-center pointer-events-none translate-x-30 md:translate-x-0 md:static md:pt-40"
        >
          <p class="text-md text-muted-foreground">
            {{
              isOwner
                ? "You haven't posted anything yet."
                : `@${username} hasn't posted anything yet.`
            }}
          </p>
        </div>

        <!-- Grid: single persistent instance, skeleton handled internally -->
        <PostGrid
          v-else
          :posts="posts?.items"
          :isOwner
          :isLoadingPosts="isPending || isLoadingPosts"
          :accentOverlay="true"
          :animateHsl="isShown"
        />
      </div>
    </template>

    <!-- Not found -->
    <div v-else-if="isNotFound" class="flex flex-col items-center gap-3 text-center py-24">
      <Icon icon="ph:user-circle-dashed" class="text-5xl text-muted-foreground" />
      <h1 class="text-lg font-semibold">Profile not found</h1>
      <p class="text-sm text-muted-foreground">There's no artist at @{{ username }}.</p>
      <Button variant="ghost" @click="router.push({ name: 'home' })">Go home</Button>
    </div>

    <!-- Load failure -->
    <div v-else class="flex flex-col items-center gap-3 text-center py-24">
      <h1 class="text-lg font-semibold">Couldn't load this profile</h1>
      <p class="text-sm text-muted-foreground">Check your connection and try again.</p>
      <Button variant="ghost" @click="refetchProfile()">Try again</Button>
    </div>
  </div>
</template>
