import { ref, computed, watch, type Ref } from "vue";
import { usePostImageEdit } from "@/composables/usePostImageEdit";
import { useQuery } from "@tanstack/vue-query";
import { trpc } from "@/lib/trpc";

export function useEditPostForm(postId: Ref<string>) {
  const imageEdit = usePostImageEdit();
  const { images, removedImageIds, initFromExisting } = imageEdit;

  const description = ref("");
  const categoryId = ref("");
  const tags = ref<string[]>([]);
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

      description.value = p.description ?? "";
      categoryId.value = p.categoryId;
      tags.value = p.tags.map((t) => t.name);
      initFromExisting(p.images);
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
  };
}
