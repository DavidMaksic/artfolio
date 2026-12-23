<script setup lang="ts">
import { formatDistanceToNow } from "date-fns";
import { formatDate } from "@/lib/utils";

import TooltipProvider from "@/components/ui/tooltip/TooltipProvider.vue";
import TooltipContent from "@/components/ui/tooltip/TooltipContent.vue";
import TooltipTrigger from "@/components/ui/tooltip/TooltipTrigger.vue";
import Tooltip from "@/components/ui/tooltip/Tooltip.vue";

defineProps<{
  createdAt: Date;
}>();
</script>

<template>
  <TooltipProvider :delayDuration="700">
    <Tooltip>
      <TooltipTrigger>{{ formatDistanceToNow(createdAt, { addSuffix: false }) }}</TooltipTrigger>
      <TooltipContent :side-offset="2">
        <span>{{ formatDate(createdAt) }}</span>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
</template>
