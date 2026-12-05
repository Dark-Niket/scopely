import { z } from "zod";

export const MAX_REQUEST_LENGTH = 4000;
export const MIN_REQUEST_LENGTH = 20;

export const analysisRequestSchema = z.object({
  request: z
    .string()
    .trim()
    .min(
      MIN_REQUEST_LENGTH,
      `Add at least ${MIN_REQUEST_LENGTH} characters so Scopely has enough context.`,
    )
    .max(
      MAX_REQUEST_LENGTH,
      `Requests are limited to ${MAX_REQUEST_LENGTH.toLocaleString("en-US")} characters.`,
    ),
});

export type AnalysisRequestInput = z.infer<typeof analysisRequestSchema>;

export function validateRequest(value: string): {
  ok: boolean;
  value: string;
  error: string | null;
} {
  const result = analysisRequestSchema.safeParse({ request: value });
  if (result.success) {
    return { ok: true, value: result.data.request, error: null };
  }
  const first = result.error.issues[0];
  return {
    ok: false,
    value: value.trim(),
    error: first?.message ?? "Enter a project request to analyse.",
  };
}
