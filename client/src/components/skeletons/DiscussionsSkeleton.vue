<script setup lang="ts">
import { Skeleton } from "@/components/ui/skeleton";
</script>

<template v-if="isPending">
  <div class="divide-y divide-subtle">
    <div v-for="n in 5" :key="n" class="flex items-center gap-2.5 py-3 px-3">
      <Skeleton class="size-10 rounded-full shrink-0 self-start" />
      <div class="w-full flex flex-col gap-2 py-1">
        <Skeleton class="h-3 w-[85%]" />
        <Skeleton class="h-3 w-[95%]" />
        <Skeleton class="h-3 w-[70%]" />
      </div>
      <Skeleton class="size-12 rounded-lg shrink-0" />
    </div>
  </div>
</template>
