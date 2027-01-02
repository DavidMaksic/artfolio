<!-- components/FormField.vue -->
<script setup lang="ts" generic="T extends string">
import { Label } from "@/components/ui/label";
import FormError from "@/components/FormError.vue";

defineProps<{
  field: T;
  label: string;
  optional?: boolean;
  showError: (key: T) => string | undefined | null;
  itemErrors?: (key: T) => (string | undefined | null)[] | undefined | null;
}>();
</script>

<template>
  <div class="space-y-1.5">
    <Label :for="field">
      {{ label }}
      <span v-if="optional" class="text-neutral-400 font-normal">− optional</span>
    </Label>

    <slot />

    <div v-if="$slots.aside" class="flex items-start justify-between gap-2">
      <div>
        <FormError :field="field" :show-error="showError" :item-errors="itemErrors" />
      </div>
      <div class="ml-auto shrink-0 text-xs text-muted-foreground">
        <slot name="aside" />
      </div>
    </div>

    <FormError v-else :field="field" :show-error="showError" :item-errors="itemErrors" />
  </div>
</template>
