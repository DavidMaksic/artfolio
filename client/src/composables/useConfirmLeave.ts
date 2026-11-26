import { onBeforeRouteLeave, useRouter } from "vue-router";
import { ref, computed, type Ref } from "vue";

interface useConfirmLeaveOptions {
  isDirty: Ref<boolean>;
  isSubmitting?: Ref<boolean>;
}

export function useConfirmLeave({ isDirty, isSubmitting = ref(false) }: useConfirmLeaveOptions) {
  const router = useRouter();

  const dialogOpen = ref(false);
  const allowLeave = ref(false);

  const startPosition = router.options.history.state.position as number;

  let pendingTo: string | null = null;
  let pendingDelta = 0;

  const shouldGuard = computed(() => isDirty.value && !isSubmitting?.value && !allowLeave.value);

  onBeforeRouteLeave((to) => {
    if (!shouldGuard.value) return true;

    pendingDelta = (router.options.history.state.position as number) - startPosition;
    pendingTo = to.fullPath;
    dialogOpen.value = true;

    return false;
  });

  function cancelLeave() {
    pendingTo = null;
    pendingDelta = 0;
    dialogOpen.value = false;
  }

  async function confirmLeave() {
    const target = pendingTo;
    const delta = pendingDelta;

    cancelLeave();
    allowLeave.value = true;

    if (delta !== 0) {
      router.go(delta);
    } else if (target) {
      try {
        await router.push(target);
      } catch {
        allowLeave.value = false;
      }
    } else {
      router.back();
    }
  }

  return {
    dialogOpen,
    confirmLeave,
    cancelLeave,
  };
}
