import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { personalize, renderEmailHtml, sendEmail, unsubscribeUrlFor } from "@/lib/email";

const MAX_ATTEMPTS_PER_STEP = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

export async function POST(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();

  // Anyone who unsubscribed since the last run: stop their active enrollments.
  const { count: stopped } = await prisma.enrollment.updateMany({
    where: { status: "active", subscriber: { status: { not: "subscribed" } } },
    data: { status: "stopped" },
  });

  // Due enrollments. Subscriber status is checked HERE — at send time — and
  // again per-enrollment below; deactivated sequences are paused entirely.
  const due = await prisma.enrollment.findMany({
    where: {
      status: "active",
      nextSendAt: { lte: now },
      subscriber: { status: "subscribed" },
      sequence: { active: true },
    },
    include: {
      subscriber: true,
      sequence: { include: { steps: { orderBy: { stepNumber: "asc" } } } },
    },
  });

  let sent = 0;
  let failed = 0;
  let completed = 0;

  for (const enrollment of due) {
    // Re-check status right before sending, in case it changed mid-run.
    const subscriber = await prisma.subscriber.findUnique({
      where: { id: enrollment.subscriberId },
    });
    if (!subscriber || subscriber.status !== "subscribed") {
      await prisma.enrollment.update({
        where: { id: enrollment.id },
        data: { status: "stopped" },
      });
      continue;
    }

    const steps = enrollment.sequence.steps;
    const step = steps[enrollment.currentStep];
    if (!step) {
      await prisma.enrollment.update({
        where: { id: enrollment.id },
        data: { status: "completed" },
      });
      completed++;
      continue;
    }

    // Give up on a step after 3 failed attempts so one bad address doesn't
    // retry forever. The failures stay visible in the send log.
    const priorFailures = await prisma.sendLog.count({
      where: { subscriberId: subscriber.id, stepId: step.id, status: "failed" },
    });
    if (priorFailures >= MAX_ATTEMPTS_PER_STEP) {
      await prisma.enrollment.update({
        where: { id: enrollment.id },
        data: { status: "stopped" },
      });
      continue;
    }

    const html = renderEmailHtml(
      personalize(step.bodyHtml, subscriber),
      unsubscribeUrlFor(subscriber.unsubscribeToken)
    );
    const result = await sendEmail({
      to: subscriber.email,
      subject: personalize(step.subject, subscriber),
      html,
    });

    await prisma.sendLog.create({
      data: {
        subscriberId: subscriber.id,
        stepId: step.id,
        status: result.ok ? "sent" : "failed",
        error: result.ok ? null : result.error,
      },
    });

    if (!result.ok) {
      // Leave the enrollment untouched; nextSendAt is still in the past, so
      // the next cron run retries this step (up to the attempt cap).
      failed++;
      continue;
    }

    sent++;
    const nextStep = steps[enrollment.currentStep + 1];
    await prisma.enrollment.update({
      where: { id: enrollment.id },
      data: nextStep
        ? {
            currentStep: enrollment.currentStep + 1,
            nextSendAt: new Date(Date.now() + nextStep.delayDays * DAY_MS),
          }
        : { currentStep: enrollment.currentStep + 1, status: "completed" },
    });
    if (!nextStep) completed++;
  }

  return NextResponse.json({ processed: due.length, sent, failed, completed, stopped });
}
