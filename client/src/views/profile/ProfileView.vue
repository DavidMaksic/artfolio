<script setup lang="ts">
import { computed, nextTick, ref, watch, watchEffect } from "vue";
import { useMediaQuery, useTitle } from "@vueuse/core";
import { useRoute, useRouter } from "vue-router";
import { useProfilePalette } from "@/composables/useProfilePalette";
import { relativeLuminance } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth.store";
import { useQuery } from "@tanstack/vue-query";
import { useTheme } from "@/composables/useTheme";
import { Icon } from "@iconify/vue";
import { trpc } from "@/lib/trpc";

import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

import ProfileSidebar from "@/components/profile/ProfileSidebar.vue";
import PostGrid from "@/components/post/PostGrid.vue";

const route = useRoute();
const router = useRouter();
const username = computed(() => route.params.username as string);
const title = useTitle();

const {
  data: profile,
  isPending,
  isError,
} = useQuery({
  queryKey: computed(() => ["profile", username.value]),
  queryFn: () => trpc.profile.getByUsername.query({ username: username.value }),
});

const { data: posts, isPending: isLoadingPosts } = useQuery({
  queryKey: computed(() => ["posts", username.value]),
  queryFn: () => trpc.post.getByUsername.query({ username: username.value }),
});

watch(
  profile,
  (p) => {
    if (p) title.value = `${p.displayName} (@${p.username}) · Artfolio`;
  },
  { immediate: true },
);

const auth = useAuthStore();
const isOwner = computed(() => auth.user?.id === profile.value?.userId);

// Palette theming
const { accentHsl, extractPalette } = useProfilePalette();
const { theme } = useTheme();

const isDark = computed(() => theme.value === "dark");
const isPhone = useMediaQuery("(max-width: 768px)");

watchEffect(() => {
  extractPalette(profile.value?.profileImageUrl);
});

function lightnessForLuminance(h: number, s: number, target: number) {
  let lo = 0,
    hi = 100;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    if (relativeLuminance(h, s, mid) < target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

const cssVars = computed(() => {
  const [h, s0] = accentHsl.value ?? [0, 0, 50];
  const s = s0 < 10 ? s0 : Math.min(Math.max(s0, 45), 85);
  const l = lightnessForLuminance(h, s, isDark.value ? 0.3 : 0.2);

  return {
    "--pa-h": String(h),
    "--pa-s": `${s}%`,
    "--pa-l": `${l}%`,
    "--pa-ring-l": `${Math.min(l + 25, isDark.value ? 65 : 82)}%`,
    "--pa-h-dur": paletteReady.value ? "0.4s" : "0s",
  };
});

const bgShown = ref(false);
const animateHsl = ref(false);
const paletteReady = ref(false);
const paBase = computed(() => "var(--pa-h) var(--pa-s) var(--pa-l)");

watch(
  () => accentHsl.value,
  async (val) => {
    if (val && !paletteReady.value) {
      await nextTick();
      await new Promise((r) => requestAnimationFrame(r));
      paletteReady.value = true;
    }
  },
  { immediate: true },
);

watch(
  () => !!profile.value,
  async (has) => {
    if (!has) {
      bgShown.value = false;
      animateHsl.value = false;
      return;
    }
    // Ensure the element has painted at alpha 0 before fading in
    await nextTick();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    bgShown.value = true;
    animateHsl.value = true;
  },
  { immediate: true },
);

const bgAlpha = computed(() => {
  if (!bgShown.value) return 0;
  if (isDark.value) return isPhone.value ? 0.3 : 0.6;
  return isPhone.value ? 0.6 : 1;
});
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
          :class="{ 'profile-bg-hsl-anim': animateHsl }"
          :style="{ '--pa-a': bgAlpha }"
        />

        <!-- Sidebar -->
        <Skeleton
          v-if="isPending"
          class="w-76 lg:w-62 shrink-0 h-[calc(100vh-7.2rem)] mt-5 md:mt-2 sm:mt-4.5 ml-5 sticky top-10 rounded-2xl md:relative md:top-auto md:w-[60%] sm:w-3/4 xs:w-[94%] md:h-77 md:mb-2 md:mx-auto"
        />

        <ProfileSidebar
          v-else-if="profile"
          :profile
          :isOwner
          :paBase
          :animateHsl
          :postCount="posts?.items.length"
        />

        <!-- Grid: single persistent instance, skeleton handled internally -->
        <PostGrid
          :posts="posts?.items"
          :isOwner="isPending ? false : isOwner"
          :isLoadingPosts="isPending || isLoadingPosts"
          :accentOverlay="true"
          :animateHsl
        />
      </div>
    </template>

    <!-- Error / Not found -->
    <template v-else-if="isError">
      <div class="flex flex-col items-center gap-3 text-center py-24">
        <Icon icon="ph:user-circle-dashed" class="text-5xl text-muted-foreground" />
        <h1 class="text-lg font-semibold">Profile not found</h1>
        <p class="text-sm text-muted-foreground">There's no artist at @{{ username }}.</p>
        <Button variant="ghost" @click="router.push({ name: 'home' })">Go home</Button>
      </div>
    </template>
  </div>
</template>
