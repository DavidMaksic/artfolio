<script setup lang="ts">
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth.store";
import { computed } from "vue";
import { Button } from "@/components/ui/button";
import { motion } from "motion-v";
import { Icon } from "@iconify/vue";
import { cn } from "@/lib/utils";
import ThemeButton from "@/components/ThemeButton.vue";

const auth = useAuthStore();
const me = computed(() => auth.me);

const router = useRouter();
const route = useRoute();
const isProfile = computed(() => route.name === "profile");

const profileReady = computed(
  () => !!me.value && (me.value.profileSetupCompleted || !!me.value.displayName),
);
</script>

<template>
  <header
    class="sm:static z-50 w-full transition-colors border-b border-neutral-700/9 dark:border-border"
    :class="
      cn(
        isProfile
          ? 'relative bg-transparent'
          : 'sticky top-0 bg-background/80 backdrop-blur-xl sm:backdrop-blur-none ',
      )
    "
  >
    <div
      class="mx-auto px-10 sm:px-3.5 h-14 flex md:grid md:grid-cols-3 items-center justify-between sm:grid-cols-2 gap-4"
    >
      <!-- Left side -->
      <div class="flex items-center gap-2 sm:hidden">
        <!-- Logo -->
        <button
          :class="
            cn(
              'font-logo font-bold text-xl tracking-tight hover:opacity-70 dark:hover:opacity-80 md:hidden transition',
              'bg-linear-to-r from-blue-accent-700 to-red-accent-500 dark:from-white dark:to-white styled-text',
              isProfile && 'from-neutral-600 to-neutral-600',
            )
          "
          @click="router.push({ name: 'home' })"
        >
          Artfolio
        </button>

        <span
          class="text-xl ml-5 mr-3 text-neutral-400 dark:text-neutral-500 font-extralight select-none md:hidden"
          >|</span
        >

        <Button
          class="hover:bg-neutral-400/12 dark:hover:bg-neutral-500/12"
          variant="ghost"
          size="sm"
          @click="router.push({ name: 'home' })"
        >
          <Icon icon="ph:house" class="mr-0.5 size-5" />
          <span class="md:hidden">Home</span>
        </Button>

        <Button
          class="hover:bg-neutral-400/12 dark:hover:bg-neutral-500/12"
          variant="ghost"
          size="sm"
          @click="router.push({ name: 'explore' })"
        >
          <Icon icon="ph:compass" class="mr-0.5 size-5" />
          <span class="md:hidden">Explore</span>
        </Button>
      </div>

      <!-- Logo -->
      <button
        :class="
          cn(
            'sm:justify-self-start sm:pl-1.5 font-logo font-bold text-2xl tracking-tight transition-opacity hidden md:block',
            'bg-linear-to-r from-blue-accent-700 to-red-accent-500 dark:from-white/90 dark:to-white/90 styled-text',
            isProfile && 'from-neutral-700 to-neutral-700',
          )
        "
        @click="router.push({ name: 'home' })"
      >
        Artfolio
      </button>

      <!-- Right side -->
      <div class="flex items-center gap-1 md:justify-self-end">
        <ThemeButton />

        <span
          :class="`text-xl ml-1 mr-4 text-neutral-400 dark:text-neutral-500 font-extralight select-none sm:block ${auth.isAuthenticated ? 'sm:hidden! ml-3 mr-3!' : ''}`"
          >|</span
        >

        <template v-if="auth.isAuthenticated">
          <Button
            v-if="profileReady"
            class="hover:bg-neutral-400/12 dark:hover:bg-neutral-500/12 sm:hidden"
            variant="ghost"
            size="sm"
            @click="router.push({ name: 'post-create' })"
          >
            <motion.div
              class="flex items-center gap-1.5"
              :initial="{ opacity: 0 }"
              :animate="{ opacity: 1 }"
              :transition="{ type: 'tween', duration: 0.2, ease: 'easeOut' }"
            >
              <Icon icon="ph:plus" class="mr-0.5 size-5" aria-label="New post" />
              <span class="md:hidden">New post</span>
            </motion.div>
          </Button>

          <Button
            v-if="profileReady"
            class="hover:bg-neutral-400/12 dark:hover:bg-neutral-500/12 mr-0.5 sm:hidden"
            variant="ghost"
            size="sm"
            @click="router.push({ name: 'profile', params: { username: me!.username } })"
          >
            <motion.div
              class="flex items-center gap-1.5"
              :initial="{ opacity: 0 }"
              :animate="{ opacity: 1 }"
              :transition="{ type: 'tween', duration: 0.2, ease: 'easeOut' }"
            >
              <Icon icon="ph:user" class="mr-0.5 size-5" />
              <span class="md:hidden">{{ me!.username }}</span></motion.div
            >
          </Button>

          <Button
            class="hover:bg-neutral-400/12 dark:hover:bg-neutral-500/12 sm:hidden"
            variant="ghost"
            size="sm"
            @click="auth.signOut()"
          >
            <Icon icon="ph:sign-out" class="mr-0.5 size-5" />
            <span class="md:hidden">Sign out</span>
          </Button>
        </template>

        <template v-else-if="!auth.isPending">
          <Button
            size="sm"
            class="bg-neutral-800/90 hover:bg-neutral-600/95 px-5 rounded-lg"
            @click="router.push({ name: 'sign-in' })"
          >
            Sign in
          </Button>
        </template>
      </div>
    </div>
  </header>
</template>
