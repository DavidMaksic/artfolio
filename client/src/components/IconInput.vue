<script setup lang="ts">
import { Input } from "@/components/ui/input";

defineOptions({ inheritAttrs: false });
const model = defineModel<string>({ required: true });
</script>

<template>
  <div class="relative">
    <span class="absolute left-3 top-1/2 -translate-y-1/2 flex text-muted-foreground">
      <slot />
    </span>
    <Input v-model="model" v-bind="$attrs" />
  </div>
</template>
