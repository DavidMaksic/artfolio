<script setup lang="ts">
import { Icon } from "@iconify/vue";

const sizes = {
  xs: { box: "size-8", icon: "text-sm" },
  sm: { box: "size-9", icon: "" },
  md: { box: "size-12", icon: "text-[1.35rem]" },
  lg: { box: "size-20 dark:border-neutral-600 ring-1 ring-border", icon: "text-3xl" },
};

withDefaults(
  defineProps<{
    src?: string | null;
    size?: keyof typeof sizes;
  }>(),
  {
    size: "md",
  },
);
</script>

<template>
  <img
    v-if="src"
    :src="src"
    alt=""
    class="rounded-full object-cover shrink-0 border"
    :class="sizes[size].box"
  />
  <div
    v-else
    class="rounded-full bg-secondary border flex items-center justify-center shrink-0"
    :class="sizes[size].box"
  >
    <Icon icon="ph:user" class="text-muted-foreground" :class="sizes[size].icon" />
  </div>
</template>
