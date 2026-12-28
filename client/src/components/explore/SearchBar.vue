<script setup lang="ts">
import { useMediaQuery } from "@vueuse/core";
import { Icon } from "@iconify/vue";

defineProps<{ modelValue: string }>();
defineEmits<{ "update:modelValue": [value: string]; clear: [] }>();

const isSmUp = useMediaQuery("(min-width: 640px)");
</script>

<template>
  <div class="relative w-xl 2xl:w-md xl:w-full justify-self-center xl:justify-self-start">
    <Icon
      icon="ph:magnifying-glass"
      class="absolute left-4 top-1/2 sm:top-5 -translate-y-1/2 text-muted-foreground text-lg pointer-events-none"
    />
    <input
      :value="modelValue"
      type="text"
      :placeholder="isSmUp ? 'Search by tag, category or description…' : 'Search…'"
      class="w-full h-12 sm:h-10 rounded-2xl border bg-secondary px-11 text-[0.92rem] shadow-xs placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-ring transition-[color,box-shadow]"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
    <button
      v-if="modelValue"
      class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
      aria-label="Clear search"
      @click="$emit('clear')"
    >
      <Icon icon="ph:x" class="text-base" />
    </button>
  </div>
</template>
