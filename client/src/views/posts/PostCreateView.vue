<script setup lang="ts">
import { clientPostSchema, type LocalImageInput } from "@/schemas/create-post.schema";
import { ref, computed, onMounted, watch } from "vue";
import { toStandardTypedSchema } from "@/lib/standard-typed-schema";
import { usePostImageUpload } from "@/composables/usePostImageUpload";
import { useConfirmLeave } from "@/composables/useConfirmLeave";
import { useQueryClient } from "@tanstack/vue-query";
import { useFeedStore } from "@/stores/feed.store";
import { useRouter } from "vue-router";
import { useForm } from "vee-validate";
import { Icon } from "@iconify/vue";
import { trpc } from "@/lib/trpc";

import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import PostImageUploader from "@/components/PostImageUploader.vue";
import CategoryCombobox from "@/components/CategoryCombobox.vue";
import TagSuggestInput from "@/components/TagSuggestInput.vue";
import ConfirmDialog from "@/components/ConfirmDialog.vue";
import PageHeader from "@/components/PageHeader.vue";
import FormError from "@/components/FormError.vue";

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

const showError = (key: keyof typeof errors.value) =>
  submitCount.value > 0 ? errors.value[key] : undefined;
const imagesError = computed(() => uploadError.value ?? showError("images"));

const itemErrors = (field: string) =>
  Object.entries(errors.value)
    .filter(([k]) => k.startsWith(`${field}[`))
    .map(([, v]) => v);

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

const onSubmit = handleSubmit(
  (values) => {
    console.log("VALID", values);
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
  },
  (ctx) => console.log("INVALID", ctx.errors),
);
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
          <div class="relative space-y-1.5">
            <Label for="description">Description</Label>
            <Textarea
              class="text-sm"
              id="description"
              v-model="description"
              placeholder="Tell people about this work..."
              :disabled="isSubmitting"
              rows="4"
            />
            <p class="absolute right-0 text-xs text-muted-foreground text-right">
              {{ description?.length }} / 2000
            </p>
            <FormError field="description" :show-error="showError" />
          </div>

          <!-- Category -->
          <div class="space-y-1.5">
            <Label for="category">Category</Label>
            <CategoryCombobox
              id="category"
              v-model="categoryId"
              :categories="categories"
              :disabled="isSubmitting"
            />
            <FormError field="categoryId" :show-error="showError" />
          </div>

          <!-- Tags -->
          <div class="space-y-1.5">
            <Label>Tags</Label>
            <TagSuggestInput v-model="tags" :disabled="isSubmitting" />
          </div>

          <FormError field="tags" :show-error="showError" :item-errors="itemErrors" />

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
