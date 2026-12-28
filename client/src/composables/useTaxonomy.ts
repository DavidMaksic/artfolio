import { useQuery } from "@tanstack/vue-query";
import { computed } from "vue";
import { trpc } from "@/lib/trpc";

export type CategoryOption = { value: string; label: string };

export function useTaxonomy() {
  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: () => trpc.tag.getCategories.query(),
    staleTime: 1000 * 60 * 10,
  });

  const { data: trendingData } = useQuery({
    queryKey: ["tags", "trending"],
    queryFn: () => trpc.tag.getTrending.query(),
    staleTime: 1000 * 60 * 5,
  });

  const categories = computed<CategoryOption[]>(
    () => categoriesData.value?.map((c) => ({ value: c.slug, label: c.name })) ?? [],
  );

  const trendingTags = computed(() => trendingData.value?.tags ?? []);

  return { categories, trendingTags };
}
