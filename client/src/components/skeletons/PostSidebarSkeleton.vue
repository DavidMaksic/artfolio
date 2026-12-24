<script setup lang="ts">
import { Skeleton } from "@/components/ui/skeleton";
</script>

<template>
  <!-- Post content -->
  <div
    class="p-6 flex flex-col gap-5 bg-secondary rounded-2xl md:rounded-none md:rounded-b-2xl border border-border shadow-2xl md:shadow-none md:shrink-0"
  >
    <!-- Author -->
    <div class="flex justify-between">
      <div class="flex items-center gap-4 w-fit">
        <Skeleton class="size-20 rounded-full shrink-0" />
        <div class="space-y-2">
          <Skeleton class="h-5 w-36" />
          <Skeleton class="h-3 w-24" />
        </div>
      </div>
      <Skeleton class="size-9 rounded-md shrink-0 self-start" />
    </div>

    <!-- Actions -->
    <div class="flex items-center justify-between gap-1.5">
      <Skeleton class="flex-1 h-9 rounded-md" />
      <Skeleton class="flex-1 h-9 rounded-md" />
      <Skeleton class="flex-1 h-9 rounded-md" />
    </div>

    <!-- Description -->
    <div class="space-y-2 py-2">
      <Skeleton class="h-4 w-2/3" />
    </div>
  </div>

  <!-- Comments -->
  <div
    class="flex flex-1 md:min-h-105 md:m-4 flex-col bg-secondary rounded-2xl border border-border shadow-2xl md:shadow-none overflow-hidden z-10"
  >
    <div class="flex flex-col flex-1 px-6 py-5 gap-4">
      <Skeleton class="h-4 w-24 mt-1" />

      <div class="flex flex-col">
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
    </div>

    <!-- Comment input -->
    <div class="border-t border-border p-4 flex items-center gap-2">
      <Skeleton class="size-8 rounded-full shrink-0" />
      <Skeleton class="h-4 flex-1" />
    </div>
  </div>

  <!-- Category + tags -->
  <div
    class="flex flex-col gap-1.5 bg-secondary rounded-2xl md:rounded-none md:rounded-t-2xl border border-border px-6 py-6.5 space-y-3 shadow-2xl md:shadow-none z-10 md:shrink-0"
  >
    <Skeleton class="h-4 w-32" />
    <div class="flex flex-wrap gap-1.5">
      <Skeleton class="h-7 w-18 rounded-full" />
      <Skeleton class="h-7 w-14 rounded-full" />
      <Skeleton class="h-7 w-22 rounded-full" />
      <Skeleton class="h-7 w-20 rounded-full" />
      <Skeleton class="h-7 w-24 rounded-full" />
      <Skeleton class="h-7 w-14 rounded-full" />
    </div>
  </div>
</template>
