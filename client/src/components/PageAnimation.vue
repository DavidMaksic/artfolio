<script setup lang="ts">
import { useNavbarColor } from "@/composables/useNavbarColor";
import { useTheme } from "@/composables/useTheme";
import { motion } from "motion-v";

const { theme } = useTheme();
useNavbarColor(theme);
</script>

<template>
  <RouterView v-slot="{ Component, route }">
    <motion.div
      :key="route.path"
      :initial="{ opacity: 0 }"
      :animate="{ opacity: 1 }"
      :exit="{ opacity: 0 }"
      :transition="{ type: 'tween', duration: 0.1, ease: 'easeOut' }"
    >
      <component :is="Component" />
    </motion.div>
  </RouterView>
</template>
