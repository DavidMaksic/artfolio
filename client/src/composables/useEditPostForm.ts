import { editPostSchema, type EditImage } from "@/schemas/edit-post.schema";
import { ref, computed, watch, type Ref } from "vue";
import { toStandardTypedSchema } from "@/lib/standard-typed-schema";
import { usePostImageEdit } from "@/composables/usePostImageEdit";
import { useQuery } from "@tanstack/vue-query";
import { useForm } from "vee-validate";
import { trpc } from "@/lib/trpc";

export function useEditPostForm(postId: Ref<string>) {
  const imageEdit = usePostImageEdit();
  const { images, removedImageIds, initFromExisting } = imageEdit;

  const { defineField, setFieldValue, resetForm, handleSubmit, errors, submitCount } = useForm({
    validationSchema: toStandardTypedSchema(editPostSchema),
    initialValues: {
      description: "",
      categoryId: "",
      tags: [] as string[],
      images: [] as EditImage[],
    },
  });

  const [description] = defineField("description");
  const [categoryId] = defineField("categoryId");
  const [tags] = defineField("tags");

  watch(images, (val) => setFieldValue("images", [...val], submitCount.value > 0), { deep: true });

  const initial = ref("");
  const hydratedId = ref<string | null>(null);

  const {
    data: post,
    isError,
    isFetchedAfterMount,
  } = useQuery({
    queryKey: computed(() => ["post", postId.value]),
    queryFn: () => trpc.post.getById.query({ id: postId.value }),
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const isReady = computed(() => hydratedId.value === postId.value);

  function snapshot() {
    return JSON.stringify({
      d: description.value.trim(),
      c: categoryId.value,
      t: tags.value,
      i: images.value.map((i) => (i.kind === "existing" ? i.id : i.preview)),
      r: removedImageIds.value,
    });
  }

  function markSaved() {
    initial.value = snapshot();
  }

  const isDirty = computed(() => isReady.value && snapshot() !== initial.value);

  // Hydrate once per post, and only from freshly fetched data
  watch(
    [post, isFetchedAfterMount, isError],
    () => {
      const p = post.value;
      if (!p || p.id !== postId.value || isReady.value) return;
      if (!isFetchedAfterMount.value || isError.value) return;

      initFromExisting(p.images);
      resetForm({
        values: {
          description: p.description ?? "",
          categoryId: p.categoryId,
          tags: p.tags.map((t) => t.name),
          images: [...images.value],
        },
      });
      hydratedId.value = p.id;
      markSaved();
    },
    { immediate: true },
  );

  return {
    ...imageEdit,
    description,
    categoryId,
    tags,
    isReady,
    isError,
    isDirty,
    markSaved,
    handleSubmit,
    submitCount,
    errors,
  };
}
