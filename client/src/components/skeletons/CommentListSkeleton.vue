<script setup lang="ts">
import { Skeleton } from "@/components/ui/skeleton";
</script>

<template>
  <div class="flex flex-col gap-3">
    <div v-for="i in 1" :key="i" class="space-y-2 py-2.5 first:pt-2.5">
      <div class="flex items-center justify-between gap-1.5">
        <div class="flex items-center gap-2">
          <Skeleton class="size-8 rounded-full shrink-0" />
          <Skeleton class="h-3.5 w-24" />
        </div>
        <Skeleton class="size-6 rounded-md shrink-0" />
      </div>
      <div class="space-y-1.5">
        <Skeleton class="h-3.5 w-full" />
        <Skeleton class="h-3.5 w-2/3" />
      </div>
    </div>
  </div>
</template>
