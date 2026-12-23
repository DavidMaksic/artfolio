<script setup lang="ts">
import { Skeleton } from "@/components/ui/skeleton";
</script>

<template>
  <div class="bg-secondary rounded-2xl border p-4 flex items-center gap-3">
    <Skeleton class="size-12 rounded-full shrink-0" />
    <div class="min-w-0 space-y-1.5">
      <Skeleton class="h-3.5 w-30" />
      <Skeleton class="h-2 w-18" />
    </div>
  </div>
</template>
