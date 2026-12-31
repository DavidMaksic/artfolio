<script setup lang="ts">
import { extractTrpcError } from "@/lib/trpc-error";
import { useMutation } from "@tanstack/vue-query";
import { useAuthStore } from "@/stores/auth.store";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ConfirmDialog.vue";

const auth = useAuthStore();

const { mutate, isPending, error } = useMutation({
  mutationFn: () => auth.deleteAccount(),
});
</script>

<template>
  <Card>
    <CardContent>
      <p class="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
        Danger zone
      </p>
      <div class="flex items-center gap-2 justify-between">
        <div class="space-y-0.5 xs:space-y-1">
          <p class="text-sm font-medium">Delete account</p>
          <p class="text-xs text-muted-foreground">
            Permanently removes your profile and all posts.
          </p>
        </div>

        <ConfirmDialog
          title="Delete your account?"
          description="This will permanently remove your profile, all your posts, and their images. This action cannot be undone."
          confirm-label="Yes, delete everything"
          @confirm="mutate()"
        >
          <template #trigger>
            <Button
              variant="destructive"
              size="sm"
              class="px-6 bg-red-700/70 hover:bg-red-700/80"
              type="button"
              :disabled="isPending"
            >
              {{ isPending ? "Deleting..." : "Delete" }}
            </Button>
          </template>
        </ConfirmDialog>
      </div>

      <p v-if="error" role="alert" class="mt-2 text-sm text-destructive">
        {{ extractTrpcError(error) }}
      </p>
    </CardContent>
  </Card>
</template>
