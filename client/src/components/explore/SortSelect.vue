<script setup lang="ts">
import type { Sort } from "@artfolio/shared";
import {
  Select,
  SelectItem,
  SelectValue,
  SelectContent,
  SelectTrigger,
} from "@/components/ui/select";

defineProps<{ modelValue: Sort }>();
defineEmits<{ "update:modelValue": [value: unknown] }>();
</script>

<template>
  <Select :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
    <SelectTrigger
      class="w-32 pl-4! bg-white! dark:bg-neutral-800! h-10! rounded-lg text-[0.92rem] border-border"
    >
      <SelectValue />
    </SelectTrigger>

    <SelectContent class="rounded-lg">
      <SelectItem value="popular" class="text-[0.92rem] rounded-md">Popular</SelectItem>
      <SelectItem value="new" class="text-[0.92rem] rounded-lg">New</SelectItem>
    </SelectContent>
  </Select>
</template>
