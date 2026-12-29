<script setup lang="ts">
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
</script>

<template>
  <Card class="mt-2 xs:py-5">
    <CardContent class="space-y-5 xs:px-5">
      <!-- Images -->
      <div class="space-y-2">
        <Skeleton class="h-3.5 w-14" />
        <Skeleton class="h-68 xs:h-44 w-full rounded-lg" />
      </div>

      <!-- Description -->
      <div class="space-y-1.5">
        <Skeleton class="h-3.5 w-24" />
        <Skeleton class="h-24 xs:h-16 w-full rounded-md" />
        <Skeleton class="h-3 w-16 ml-auto" />
      </div>

      <!-- Category -->
      <div class="space-y-1.5">
        <Skeleton class="h-3.5 w-20" />
        <Skeleton class="h-10 w-full rounded-md" />
      </div>

      <!-- Tags -->
      <div class="space-y-1.5">
        <Skeleton class="h-3.5 w-10" />
        <Skeleton class="h-10 w-full rounded-md" />
        <Skeleton class="h-3 w-40" />
      </div>

      <!-- Buttons -->
      <div class="flex gap-2 pt-1">
        <Skeleton class="h-9 flex-1 rounded-md" />
        <Skeleton class="h-9 flex-1 rounded-md" />
      </div>
    </CardContent>
  </Card>
</template>
