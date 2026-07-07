import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { appUrl, personalize, renderEmailHtml, sendEmail } from "@/lib/email";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const formData = await request.formData();
  const emailResult = z.string().trim().email().max(200).safeParse(formData.get("email"));

  const step = await prisma.sequenceStep.findUnique({ where: { id } });
  if (!step) {
    return NextResponse.redirect(new URL("/admin/sequences", request.url), 303);
  }

  const backTo = (result: string) =>
    NextResponse.redirect(
      new URL(
        `/admin/sequences/${step.sequenceId}?test=${encodeURIComponent(result)}`,
        request.url
      ),
      303
    );

  if (!emailResult.success) {
    return backTo("Please enter a valid email address.");
  }

  // Test sends use sample personalization values and a placeholder
  // unsubscribe link — still rendered through the same wrapper as real sends.
  const sample = { firstName: "Jane", lastName: "Doe" };
  const html = renderEmailHtml(
    personalize(step.bodyHtml, sample),
    `${appUrl()}/unsubscribe?token=test-link-preview`
  );

  const sent = await sendEmail({
    to: emailResult.data,
    subject: `[TEST] ${personalize(step.subject, sample)}`,
    html,
  });

  return backTo(sent.ok ? "sent" : sent.error);
}
