import { z } from "zod";

const stepSchema = z.object({
  delayDays: z.coerce.number().int().min(0).max(365),
  subject: z.string().trim().min(1).max(300),
  bodyHtml: z.string().trim().min(1).max(100_000),
});

export function parseStepForm(formData: FormData) {
  const result = stepSchema.safeParse({
    delayDays: formData.get("delayDays"),
    subject: formData.get("subject"),
    bodyHtml: formData.get("bodyHtml"),
  });
  return result.success ? result.data : null;
}
