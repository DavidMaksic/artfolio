<script setup lang="ts">
import type { AlertDialogActionProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { reactiveOmit } from "@vueuse/core";
import { AlertDialogAction } from "reka-ui";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

const props = defineProps<AlertDialogActionProps & { class?: HTMLAttributes["class"] }>();

const delegatedProps = reactiveOmit(props, "class");

const actionStyles =
  "from-red-700/70 to-red-700/70 hover:from-red-700/80 hover:to-red-700/80 " +
  "dark:from-red-400/55 dark:to-red-400/55 dark:hover:from-red-400/70 dark:hover:to-red-400/70";
</script>

<template>
  <AlertDialogAction
    v-bind="delegatedProps"
    :class="cn(buttonVariants(), actionStyles, props.class)"
  >
    <slot />
  </AlertDialogAction>
</template>
