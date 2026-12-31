import { trpc } from "@/lib/trpc";

export function useProfileImageUpload() {
  // Remember the last upload so retrying a failed save doesn't upload again
  let last: { file: File; url: string } | null = null;

  async function upload(file: File): Promise<string> {
    if (last?.file === file) return last.url;

    const { signature, timestamp, folder, transformation, apiKey, cloudName } =
      await trpc.profile.getProfileImageUploadSignature.mutate();

    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", apiKey);
    formData.append("timestamp", String(timestamp));
    formData.append("signature", signature);
    formData.append("folder", folder);
    formData.append("transformation", transformation);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) throw new Error("Image upload failed");
    const url: string = (await res.json()).secure_url;
    last = { file, url };
    return url;
  }

  return { upload };
}
