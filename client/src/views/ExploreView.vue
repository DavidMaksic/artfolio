<script setup lang="ts">
import { useMediaQuery } from "@vueuse/core";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/vue";
import { ref } from "vue";

import { useExploreFilters } from "@/composables/useExploreFilters";
import { useExploreFeed } from "@/composables/useExploreFeed";
import { useTaxonomy } from "@/composables/useTaxonomy";

import FilterPanelContent from "@/components/FilterPanelContent.vue";
import ResponsiveFilters from "@/components/explore/ResponsiveFilters.vue";
import CategoryFilter from "@/components/explore/CategoryFilter.vue";
import TrendingTags from "@/components/explore/TrendingTags.vue";
import SortSelect from "@/components/explore/SortSelect.vue";
import SearchBar from "@/components/explore/SearchBar.vue";
import PostGrid from "@/components/post/PostGrid.vue";

const { categories, trendingTags } = useTaxonomy();

const {
  search,
  rawQuery,
  sort,
  category,
  selectedCategory,
  activeFilterCount,
  canClear,
  typeSearch,
  setSearch,
  toggleTag,
  setSort,
  selectCategory,
  clearAll,
} = useExploreFilters(categories);

const {
  isSearching,
  posts,
  isPending,
  isError,
  hasNextPage,
  isFetchingNextPage,
  isNextPageError,
  fetchNextPage,
  refetch,
} = useExploreFeed(search, sort, category);

const filtersOpen = ref(false);
const isSmUp = useMediaQuery("(min-width: 640px)");
</script>

<template>
  <div class="min-h-screen bg-background transition-colors">
    <main class="w-full mx-auto px-5 sm:px-0 py-8 md:pt-6 sm:pt-4 flex flex-col">
      <div
        class="grid grid-cols-3 xl:grid-cols-2 md:grid-cols-[1fr_auto] md:gap-4 sm:gap-2 mb-1 px-5 sm:px-3"
      >
        <TrendingTags
          class="xl:hidden"
          :tags="trendingTags"
          :active-tag="search"
          @select="toggleTag"
        />

        <SearchBar
          :model-value="rawQuery"
          @update:model-value="typeSearch"
          @clear="setSearch('')"
        />

        <div class="flex items-center gap-4 xl:hidden justify-self-end">
          <CategoryFilter :categories :selected="selectedCategory" @select="selectCategory" />
          <SortSelect :model-value="sort" @update:model-value="setSort" />
        </div>

        <Button
          variant="outline"
          data-testid="filters-button"
          class="relative hidden xl:flex h-12 sm:h-10 px-4! xl:justify-self-end rounded-2xl bg-white"
          @click="filtersOpen = true"
        >
          <Icon icon="ph:sliders" class="text-lg" />
          Filters
          <span
            v-if="activeFilterCount > 0"
            class="absolute -top-1.5 -right-1.5 size-5 rounded-full bg-linear-to-r from-blue-accent-600/90 to-red-accent-500/90 text-white text-xs flex items-center justify-center font-medium"
          >
            {{ activeFilterCount }}
          </span>
        </Button>
      </div>

      <ResponsiveFilters v-model:open="filtersOpen" :can-clear="canClear" @clear="clearAll">
        <FilterPanelContent
          :categories
          :selected-category
          :sort
          :trending-tags
          :debounced-query="search"
          @select-category="selectCategory"
          @set-sort="setSort"
          @select-tag="toggleTag"
        />
      </ResponsiveFilters>

      <PostGrid
        :posts="posts"
        :is-owner="false"
        :is-loading-posts="isPending"
        :show-empty-state="false"
        :rowHeight="isSmUp ? 380 : 200"
        :minWidth="isSmUp ? 340 : 200"
      />

      <div
        v-if="isError && !posts.length"
        class="flex flex-col items-center gap-3 py-24 text-center"
      >
        <p class="text-muted-foreground">Couldn’t load posts.</p>
        <Button variant="outline" @click="refetch()">Try again</Button>
      </div>

      <div
        v-else-if="!isPending && !posts.length"
        class="flex flex-col items-center gap-3 py-24 text-center"
      >
        <Icon
          :icon="isSearching ? 'ph:magnifying-glass-duotone' : 'ph:compass-duotone'"
          class="text-6xl text-muted-foreground"
        />

        <template v-if="isSearching">
          <p class="text-muted-foreground">
            No posts found for <span class="font-medium text-foreground">"{{ search }}"</span>
          </p>

          <button
            class="text-sm text-muted-foreground underline underline-offset-2"
            @click="setSearch('')"
          >
            Clear search
          </button>
        </template>
        <p v-else class="text-muted-foreground">Nothing to explore yet.</p>
      </div>

      <div v-if="hasNextPage" class="mt-2 flex justify-center">
        <Button
          variant="outline"
          class="bg-secondary hover:bg-secondary/50"
          :disabled="isFetchingNextPage"
          @click="fetchNextPage()"
        >
          <Icon v-if="isFetchingNextPage" icon="ph:spinner" class="mr-2 animate-spin" />
          <Icon v-else icon="ph:caret-down" class="mr-0.5" />
          {{ isFetchingNextPage ? "Loading…" : isNextPageError ? "Try again" : "Load more" }}
        </Button>
      </div>
    </main>
  </div>
</template>
