<script setup lang="ts">
import { useAuthStore } from "@/stores/auth.store";
import { motion } from "motion-v";

const auth = useAuthStore();
</script>

<template>
  <motion.div
    v-if="!auth.user"
    class="bg-linear-to-r from-blue-accent-400 to-red-accent-300 dark:from-blue-accent-800 dark:to-red-accent-700 px-6 py-3 md:border-t sm:hidden"
    :initial="{ opacity: 0 }"
    :animate="{ opacity: 1 }"
    :exit="{ opacity: 0 }"
    :transition="{ type: 'tween', duration: 0.2, ease: 'easeOut' }"
  >
    <p class="text-center text-sm text-white opacity-80">
      Discover work from artists on Artfolio —
      <RouterLink :to="{ name: 'sign-in' }" class="underline font-semibold">sign in</RouterLink>
      to get a feed tailored to you
    </p>
  </motion.div>
</template>
