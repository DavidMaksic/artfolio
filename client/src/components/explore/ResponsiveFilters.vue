<script setup lang="ts">
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useMediaQuery } from "@vueuse/core";
import { computed } from "vue";
import { Button } from "@/components/ui/button";

import DrawerContent from "@/components/ui/drawer/DrawerContent.vue";
import DrawerHeader from "@/components/ui/drawer/DrawerHeader.vue";
import DrawerTitle from "@/components/ui/drawer/DrawerTitle.vue";
import Drawer from "@/components/ui/drawer/Drawer.vue";

const open = defineModel<boolean>("open", { required: true });

defineProps<{ canClear: boolean }>();
defineEmits<{ clear: [] }>();

const isMdUp = useMediaQuery("(min-width: 768px)");

const ui = computed(() =>
  isMdUp.value
    ? {
        Root: Sheet,
        Content: SheetContent,
        Header: SheetHeader,
        Title: SheetTitle,
        content: { side: "right", class: "flex flex-col gap-2 w-84 rounded-l-2xl" },
        header: "flex-row sm:justify-center sm:text-lg items-center justify-between px-6 sm:px-0",
        footer: "px-5 py-5 sm:pb-0 sm:pt-6 sm:px-0 dark:border-neutral-700/80",
        clear: "",
      }
    : {
        Root: Drawer,
        Content: DrawerContent,
        Header: DrawerHeader,
        Title: DrawerTitle,
        content: { class: "px-5 sm:px-8 pb-8" },
        header: "text-center",
        footer: "pt-6",
        clear: "bg-secondary transition duration-100",
      },
);
</script>

<template>
  <component :is="ui.Root" v-model:open="open">
    <component :is="ui.Content" v-bind="ui.content">
      <component :is="ui.Header" :class="ui.header">
        <component :is="ui.Title">Filters</component>
      </component>
      <slot />
      <div class="mt-auto flex gap-3 border-t border-border" :class="ui.footer">
        <Button
          variant="outline"
          class="flex-1 h-10 rounded-xl"
          :class="ui.clear"
          :disabled="!canClear"
          @click="$emit('clear')"
        >
          Clear all
        </Button>
        <Button class="flex-1 h-10 rounded-xl shadow-none" @click="open = false">Done</Button>
      </div>
    </component>
  </component>
</template>
