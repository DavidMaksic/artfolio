<script setup lang="ts">
import type { useTaxonomy } from "@/composables/useTaxonomy";

defineProps<{
  tags: ReturnType<typeof useTaxonomy>["trendingTags"]["value"];
  activeTag: string;
}>();

defineEmits<{ select: [name: string] }>();
</script>

<template>
  <div class="flex items-center gap-2 flex-wrap flex-1">
    <span class="text-[0.92rem] font-medium text-foreground shrink-0 mr-0.5">Trending:</span>
    <template v-if="tags.length">
      <button
        v-for="tag in tags"
        :key="tag.id"
        class="text-[0.92rem] px-4 py-1.5 rounded-full border bg-secondary text-muted-foreground hover:border-neutral-400/80 dark:hover:border-neutral-600/80 transition-colors"
        :class="{
          'border-neutral-300 dark:border-neutral-700 text-foreground bg-transparent! dark:hover:border-neutral-500/70!':
            activeTag === tag.name,
        }"
        @click="$emit('select', tag.name)"
      >
        {{ tag.name }}
      </button>
    </template>
    <template v-else>
      <div
        v-for="w in ['w-20', 'w-26', 'w-22']"
        :key="w"
        :class="['h-8 rounded-full', w]"
        class="animate-pulse bg-neutral-200 dark:bg-secondary"
      />
    </template>
  </div>
</template>
