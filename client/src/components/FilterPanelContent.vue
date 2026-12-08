<script setup lang="ts">
import {
  Combobox,
  ComboboxItem,
  ComboboxList,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxAnchor,
  ComboboxTrigger,
  ComboboxItemIndicator,
} from "@/components/ui/combobox";
import {
  Select,
  SelectItem,
  SelectValue,
  SelectContent,
  SelectTrigger,
} from "@/components/ui/select";
import type { AcceptableValue } from "reka-ui";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/vue";

defineProps<{
  categories: { value: string; label: string }[];
  selectedCategory: { value: string; label: string } | null;
  sort: "new" | "popular";
  trendingTags: { id: string; name: string }[];
  debouncedQuery: string;
}>();

const emit = defineEmits<{
  selectCategory: [cat: { value: string; label: string } | null];
  setSort: [value: AcceptableValue];
  selectTag: [name: string];
}>();
</script>

<template>
  <div class="flex flex-col gap-6 px-6 sm:pb-6 sm:px-0">
    <!-- Trending tags -->
    <div v-if="trendingTags.length" class="flex flex-col gap-2.5">
      <p class="text-sm font-medium">Trending</p>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="tag in trendingTags"
          :key="tag.id"
          data-testid="tag-button"
          class="text-sm px-4 py-1.5 rounded-full border dark:border-neutral-700 bg-secondary text-muted-foreground"
          :class="{
            'border-neutral-300 text-foreground bg-neutral-100! dark:bg-neutral-700/40!':
              debouncedQuery === tag.name,
          }"
          @click="emit('selectTag', tag.name)"
        >
          {{ tag.name }}
        </button>
      </div>
    </div>

    <!-- Category -->
    <div class="flex flex-col gap-2.5">
      <p class="text-sm font-medium">Category</p>
      <Combobox
        data-testid="category-button"
        :model-value="selectedCategory"
        by="value"
        @update:model-value="
          (val) => emit('selectCategory', val as { value: string; label: string } | null)
        "
      >
        <ComboboxAnchor as-child>
          <ComboboxTrigger as-child>
            <Button
              variant="outline"
              class="w-full h-10 pl-4! rounded-lg justify-between font-normal text-[0.92rem] bg-secondary dark:text-neutral-300"
            >
              {{ selectedCategory?.label ?? "All categories" }}
              <Icon icon="ph:caret-up-down" class="opacity-50" />
            </Button>
          </ComboboxTrigger>
        </ComboboxAnchor>
        <ComboboxList class="rounded-lg dark:bg-neutral-700 sm:dark:bg-neutral-600/80">
          <ComboboxInput class="text-[0.92rem]" placeholder="Search category..." />
          <ComboboxEmpty class="text-[0.92rem]">No category found</ComboboxEmpty>
          <ComboboxGroup>
            <ComboboxItem
              :value="null"
              class="px-2.5 text-[0.92rem] dark:data-highlighted:bg-neutral-600/60! sm:dark:data-highlighted:bg-neutral-500/40!"
              @select="emit('selectCategory', null)"
            >
              All categories
              <ComboboxItemIndicator><Icon icon="ph:check" /></ComboboxItemIndicator>
            </ComboboxItem>
            <ComboboxItem
              v-for="cat in categories"
              :key="cat.value"
              :value="cat"
              class="px-2.5 text-[0.92rem] rounded-md dark:data-highlighted:bg-neutral-600/60! sm:dark:data-highlighted:bg-neutral-500/40!"
            >
              {{ cat.label }}
              <ComboboxItemIndicator><Icon icon="ph:check" /></ComboboxItemIndicator>
            </ComboboxItem>
          </ComboboxGroup>
        </ComboboxList>
      </Combobox>
    </div>

    <!-- Sort -->
    <div class="flex flex-col gap-2.5">
      <p class="text-sm font-medium">Sort by</p>
      <Select :model-value="sort" @update:model-value="emit('setSort', $event)">
        <SelectTrigger
          class="w-full pl-4! bg-secondary h-10! rounded-lg text-[0.92rem] border-border dark:text-neutral-300"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent class="rounded-lg dark:bg-neutral-700 sm:dark:bg-neutral-600/80">
          <SelectItem
            value="popular"
            class="text-[0.92rem] rounded-md dark:data-highlighted:bg-neutral-600/60! sm:dark:data-highlighted:bg-neutral-500/40!"
            >Popular</SelectItem
          >
          <SelectItem
            value="new"
            class="text-[0.92rem] rounded-lg dark:data-highlighted:bg-neutral-600/60! sm:dark:data-highlighted:bg-neutral-500/40!"
            >New</SelectItem
          >
        </SelectContent>
      </Select>
    </div>
  </div>
</template>
