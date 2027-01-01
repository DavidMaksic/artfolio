import type { TypedSchema } from "vee-validate";
import type { z } from "zod";

export function toStandardTypedSchema<T extends z.ZodType>(
  schema: T,
): TypedSchema<z.input<T>, z.output<T>> {
  return {
    __type: "VVTypedSchema",
    async parse(values) {
      const result = await schema["~standard"].validate(values);
      if (!result.issues) return { value: result.value as z.output<T>, errors: [] };

      const byPath: Record<string, { path: string; errors: string[] }> = {};
      for (const issue of result.issues) {
        const path = (issue.path ?? [])
          .map((p) => (typeof p === "object" ? p.key : p))
          .reduce<string>(
            (acc, k) =>
              typeof k === "number" ? `${acc}[${k}]` : acc ? `${acc}.${String(k)}` : String(k),
            "",
          );
        (byPath[path] ??= { path, errors: [] }).errors.push(issue.message);
      }
      return { errors: Object.values(byPath) };
    },
    cast: (values) => values as z.input<T>,
  };
}
