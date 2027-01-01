<script setup lang="ts" generic="T extends string">
import { Icon } from "@iconify/vue";

type ErrorValue = string | undefined | null;

defineProps<{
  field: T;
  showError: (key: T) => string | undefined | null;
  itemErrors?: (key: T) => ErrorValue[] | Record<string, ErrorValue> | undefined | null;
}>();
</script>

<template>
  <p
    v-if="showError(field)"
    :id="`${field}-error`"
    role="alert"
    class="text-sm text-destructive flex items-center gap-1.5"
  >
    <Icon icon="ph:warning-circle" class="shrink-0" />
    {{ showError(field) }}
  </p>

  <template v-if="itemErrors">
    <template v-for="(msg, key) in itemErrors(field)" :key="key">
      <p
        v-if="msg"
        :id="`${field}-${key}-error`"
        role="alert"
        class="text-sm text-destructive flex items-center gap-1.5"
      >
        <Icon icon="ph:warning-circle" class="shrink-0" />
        {{ msg }}
      </p>
    </template>
  </template>
</template>
