import { computed, type Ref } from "vue";

export function useFormErrors<T extends Partial<Record<string, string | undefined>>>(
  errors: Ref<T>,
  submitCount: Ref<number>,
  uploadError?: Ref<string | null | undefined>,
) {
  const showError = (key: keyof T) => (submitCount.value > 0 ? errors.value[key] : undefined);

  const itemErrors = (field: string) =>
    submitCount.value > 0
      ? Object.entries(errors.value)
          .filter(([k]) => k.startsWith(`${field}[`))
          .map(([, v]) => v)
      : [];

  const imagesError = computed(
    () => uploadError?.value ?? showError("images") ?? itemErrors("images")[0],
  );

  return { showError, itemErrors, imagesError };
}
