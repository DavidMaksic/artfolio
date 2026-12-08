<script setup lang="ts">
import { useTheme } from "@/composables/useTheme";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/vue";

const { theme, toggle } = useTheme();
</script>

<template>
  <Button
    variant="ghost"
    size="icon"
    class="hover:bg-neutral-400/12 dark:hover:bg-neutral-500/12 sm:text-neutral-800 sm:dark:text-neutral-300"
    @click="toggle"
  >
    <Icon :icon="theme === 'dark' ? 'ph:sun' : 'ph:moon'" class="size-5" />
  </Button>
</template>
