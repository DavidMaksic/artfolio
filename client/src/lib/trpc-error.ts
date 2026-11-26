import { TRPCClientError } from "@trpc/client";
import type { PostErrors } from "@/lib/post-validation";

interface ZodIssueLike {
  path: PropertyKey[];
  message: string;
}

function getZodIssues(err: unknown): ZodIssueLike[] | null {
  if (!(err instanceof TRPCClientError)) return null;
  const issues = (err.data as { zodError?: ZodIssueLike[] | null } | undefined)?.zodError;
  return Array.isArray(issues) && issues.length > 0 ? issues : null;
}

export function getTrpcCode(err: unknown): string | null {
  return err instanceof TRPCClientError
    ? ((err.data as { code?: string } | undefined)?.code ?? null)
    : null;
}

export function mapFieldErrors<K extends string>(err: unknown, map: Record<string, K>) {
  const issues = getZodIssues(err);
  if (!issues) return null;

  const fields: Record<string, string> = {};
  let general: string | null = null;

  for (const issue of issues) {
    const key = map[String(issue.path[0])];
    if (key) fields[key] ??= issue.message;
    else general ??= issue.message;
  }
  return { fields: fields as Partial<Record<K, string>>, general };
}

const POST_FIELD_MAP: Record<string, keyof PostErrors> = {
  images: "files",
  description: "description",
  categoryId: "categoryId",
  tags: "tags",
};

export function extractFieldErrors(err: unknown) {
  return mapFieldErrors(err, POST_FIELD_MAP);
}

export function extractTrpcError(err: unknown): string {
  const issues = getZodIssues(err);
  if (issues) return issues[0]!.message;
  return err instanceof Error ? err.message : "Something went wrong";
}
