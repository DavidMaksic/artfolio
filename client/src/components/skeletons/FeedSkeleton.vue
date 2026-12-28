<script setup lang="ts">
import { Skeleton } from "@/components/ui/skeleton";
</script>

<template>
  <div class="grid grid-cols-1 gap-8">
    <div v-for="n in 5" :key="n" class="flex flex-col">
      <!-- Header -->
      <div class="space-y-2.5 py-2.5">
        <div class="flex items-center justify-between gap-2 sm:px-2">
          <div class="flex items-center gap-1.5">
            <Skeleton class="size-9 rounded-full shrink-0" />
            <Skeleton class="h-4 w-28 ml-1" />
            <Skeleton class="h-3 w-14" />
          </div>
          <Skeleton class="size-7 rounded-md shrink-0" />
        </div>
      </div>

      <!-- Card body -->
      <div class="rounded-2xl sm:rounded-none">
        <Skeleton class="w-full aspect-square rounded-2xl sm:rounded-none" />
      </div>
    </div>
  </div>
</template>
