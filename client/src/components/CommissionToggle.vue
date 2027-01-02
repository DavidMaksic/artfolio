<script setup lang="ts">
import { Switch } from "@/components/ui/switch";

const availableForCommissions = defineModel<boolean>({ required: true });
defineProps<{ isPending: boolean }>();
</script>

<template>
  <div
    class="flex items-center justify-between rounded-lg border dark:border-neutral-700/80 p-4 transition-colors"
  >
    <div class="space-y-0.5">
      <p class="text-sm font-medium">Available for commissions</p>
      <p class="text-xs text-muted-foreground">Let people know you're open to paid work.</p>
    </div>
    <Switch v-model="availableForCommissions" :disabled="isPending" />
  </div>
</template>
