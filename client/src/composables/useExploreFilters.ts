import type { Sort } from "@artfolio/shared";
import type { CategoryOption } from "./useTaxonomy";
import { useRoute, useRouter, type LocationQueryRaw } from "vue-router";
import { computed, ref, watch, type Ref } from "vue";
import { useTimeoutFn } from "@vueuse/core";

export function useExploreFilters(categories: Ref<CategoryOption[]>) {
  const route = useRoute();
  const router = useRouter();

  const readParam = (key: string) => {
    const value = route.query[key];
    return typeof value === "string" ? value : "";
  };

  const updateQuery = (patch: LocationQueryRaw) =>
    router.replace({ query: { ...route.query, ...patch } });

  const search = computed(() => readParam("q"));
  const sort = computed<Sort>(() => (readParam("sort") === "new" ? "new" : "popular"));

  // Used before categories load
  const category = computed(() => {
    const slug = readParam("category");
    if (!slug) return undefined;
    const known = !categories.value.length || categories.value.some((c) => c.value === slug);
    return known ? slug : undefined;
  });

  const selectedCategory = computed(
    () => categories.value.find((c) => c.value === category.value) ?? null,
  );

  const rawQuery = ref(search.value);

  // Stops itself on unmount, so a late timer cannot touch the next route
  const debounce = useTimeoutFn(() => updateQuery({ q: rawQuery.value.trim() || undefined }), 400, {
    immediate: false,
  });

  function typeSearch(value: string) {
    rawQuery.value = value;
    debounce.start();
  }

  function setSearch(value: string) {
    debounce.stop();
    rawQuery.value = value;
    updateQuery({ q: value || undefined });
  }

  watch(search, (value) => {
    if (value === rawQuery.value.trim()) return;
    debounce.stop();
    rawQuery.value = value;
  });

  const activeFilterCount = computed(
    () => Number(!!category.value) + Number(sort.value !== "popular"),
  );

  return {
    search,
    rawQuery,
    sort,
    category,
    selectedCategory,
    activeFilterCount,
    canClear: computed(() => activeFilterCount.value > 0 || !!search.value || !!rawQuery.value),
    typeSearch,
    setSearch,
    toggleTag: (name: string) => setSearch(search.value === name ? "" : name),
    setSort: (value: unknown) => {
      if (value === "new" || value === "popular") updateQuery({ sort: value });
    },
    selectCategory: (cat: CategoryOption | null) => updateQuery({ category: cat?.value }),
    clearAll: () => {
      debounce.stop();
      rawQuery.value = "";
      updateQuery({ q: undefined, sort: undefined, category: undefined });
    },
  };
}
