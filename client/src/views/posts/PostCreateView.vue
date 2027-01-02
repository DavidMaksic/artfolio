<script setup lang="ts">
import { clientPostSchema, type LocalImageInput } from "@/schemas";
import { ref, computed, onMounted, watch } from "vue";
import { toStandardTypedSchema } from "@/lib/standard-typed-schema";
import { usePostImageUpload } from "@/composables/usePostImageUpload";
import { useConfirmLeave } from "@/composables/useConfirmLeave";
import { useQueryClient } from "@tanstack/vue-query";
import { useFormErrors } from "@/composables/useFormErrors";
import { useFeedStore } from "@/stores/feed.store";
import { useRouter } from "vue-router";
import { useForm } from "vee-validate";
import { Icon } from "@iconify/vue";
import { trpc } from "@/lib/trpc";

import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

import PostImageUploader from "@/components/PostImageUploader.vue";
import CategoryCombobox from "@/components/CategoryCombobox.vue";
import TagSuggestInput from "@/components/TagSuggestInput.vue";
import ConfirmDialog from "@/components/ConfirmDialog.vue";
import PageHeader from "@/components/PageHeader.vue";
import FormError from "@/components/FormError.vue";
import FormField from "@/components/FormField.vue";

const router = useRouter();
const queryClient = useQueryClient();
const feedStore = useFeedStore();

const {
  images,
  error: uploadError,
  addImages,
  removeImage,
  reorderImages,
  reset,
} = usePostImageUpload();

const { defineField, setFieldValue, handleSubmit, submitCount, resetForm, errors } = useForm({
  validationSchema: toStandardTypedSchema(clientPostSchema),
  initialValues: {
    description: "",
    categoryId: "",
    tags: [] as string[],
    images: [] as LocalImageInput[],
  },
});

const [description] = defineField("description");
const [categoryId] = defineField("categoryId", { validateOnModelUpdate: true });
const [tags] = defineField("tags");

const categories = ref<{ id: string; name: string; slug: string }[]>([]);
watch(images, (val) => setFieldValue("images", val, false), { deep: true });

const { showError, itemErrors, imagesError } = useFormErrors(errors, submitCount, uploadError);

const isDirty = computed(
  () =>
    images.value.length > 0 ||
    (description.value?.trim().length ?? 0) > 0 ||
    categoryId.value !== "" ||
    (tags.value?.length ?? 0) > 0,
);

// A pending post (uploading, or failed and awaiting retry) locks the form
const isSubmitting = computed(() => !!feedStore.pendingPost);

const { dialogOpen, confirmLeave } = useConfirmLeave({ isDirty, isSubmitting });

onMounted(async () => {
  categories.value = await trpc.tag.getCategories.query();
});

const onSubmit = handleSubmit((values) => {
  const category = categories.value.find((c) => c.id === values.categoryId);
  if (!category) return;

  feedStore.startPosting(
    {
      files: images.value.map(({ file, order }) => ({ file, order })),
      description: values.description?.trim() ?? "",
      categoryId: values.categoryId,
      category,
      tags: values.tags,
    },
    queryClient,
  );

  reset(); // revokes the preview URLs; the store holds the File objects
  resetForm();
  router.push({ name: "home" });
});
</script>

<template>
  <div
    class="min-h-screen pt-4 sm:pt-2.5 pb-20 flex flex-col bg-background transition-colors gap-4 sm:gap-2 px-8 xs:px-3 max-w-xl mx-auto"
  >
    <PageHeader title="New post" />

    <Card class="mt-2 xs:py-5">
      <CardContent class="xs:px-5">
        <form class="space-y-5" @submit.prevent="onSubmit">
          <PostImageUploader
            :images="images"
            :error="imagesError"
            :disabled="isSubmitting"
            @add="addImages"
            @remove="removeImage"
            @reorder="reorderImages"
          >
            <FormError field="images" :show-error="() => imagesError" />
          </PostImageUploader>

          <!-- Description -->
          <FormField field="description" label="Description" :show-error="showError">
            <Textarea
              id="description"
              v-model="description"
              class="text-sm max-h-43"
              placeholder="Tell people about this work..."
              :disabled="isSubmitting"
              rows="4"
            />
            <template #aside>{{ description?.length ?? 0 }} / 2000</template>
          </FormField>

          <!-- Category -->
          <FormField field="categoryId" label="Category" :show-error="showError">
            <CategoryCombobox
              id="categoryId"
              v-model="categoryId"
              :categories="categories"
              :disabled="isSubmitting"
            />
          </FormField>

          <!-- Tags -->
          <FormField field="tags" label="Tags" :show-error="showError" :item-errors="itemErrors">
            <TagSuggestInput id="tags" v-model="tags" :disabled="isSubmitting" />
          </FormField>

          <div class="flex gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              class="flex-1"
              :disabled="isSubmitting"
              @click="router.back()"
            >
              Cancel
            </Button>
            <Button type="submit" class="flex-1 shadow-none" :disabled="isSubmitting">
              <Icon v-if="isSubmitting" icon="ph:spinner" class="animate-spin mr-2" />
              {{ isSubmitting ? "Publishing..." : "Publish" }}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>

  <ConfirmDialog
    v-model:open="dialogOpen"
    title="Discard your post?"
    description="You haven't published this post yet. If you leave, it will be lost."
    cancel-label="Keep editing"
    confirm-label="Discard post"
    @confirm="confirmLeave"
  />
</template>
