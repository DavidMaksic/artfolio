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

import type { CategoryOption } from "@/composables/useTaxonomy";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/vue";

defineProps<{ categories: CategoryOption[]; selected: CategoryOption | null }>();
const emit = defineEmits<{ select: [category: CategoryOption | null] }>();
</script>

<template>
  <Combobox
    :model-value="selected"
    by="value"
    @update:model-value="(val) => emit('select', val as CategoryOption | null)"
  >
    <ComboboxAnchor as-child>
      <ComboboxTrigger as-child>
        <Button
          variant="outline"
          class="w-50 h-10 pl-4! rounded-lg justify-between font-normal bg-white! dark:bg-neutral-800! text-[0.92rem]"
        >
          {{ selected?.label ?? "All categories" }}
          <Icon icon="ph:caret-up-down" class="opacity-50" />
        </Button>
      </ComboboxTrigger>
    </ComboboxAnchor>

    <ComboboxList class="rounded-lg">
      <ComboboxInput class="text-[0.92rem]" placeholder="Search category..." />
      <ComboboxEmpty class="text-[0.92rem]">No category found</ComboboxEmpty>

      <ComboboxGroup>
        <ComboboxItem
          :value="null"
          class="px-2.5 text-[0.92rem] dark:hover:bg-neutral-600/20! dark:data-[highlighted]:bg-neutral-600/20!"
          @select="emit('select', null)"
        >
          All categories
          <ComboboxItemIndicator><Icon icon="ph:check" /></ComboboxItemIndicator>
        </ComboboxItem>

        <ComboboxItem
          v-for="cat in categories"
          :key="cat.value"
          :value="cat"
          class="px-2.5 text-[0.92rem] rounded-md dark:hover:bg-neutral-600/20!"
        >
          {{ cat.label }}
          <ComboboxItemIndicator><Icon icon="ph:check" /></ComboboxItemIndicator>
        </ComboboxItem>
      </ComboboxGroup>
    </ComboboxList>
  </Combobox>
</template>
