import { prisma } from "@/lib/db";

// Enroll a subscriber in every active sequence they aren't already enrolled
// in (any status — completed/stopped enrollments are not restarted).
// nextSendAt comes from step 1's delayDays; sequences with no steps are skipped.
export async function autoEnroll(subscriberId: string): Promise<void> {
  const [sequences, existing] = await Promise.all([
    prisma.sequence.findMany({
      where: { active: true },
      include: { steps: { orderBy: { stepNumber: "asc" }, take: 1 } },
    }),
    prisma.enrollment.findMany({
      where: { subscriberId },
      select: { sequenceId: true },
    }),
  ]);

  const enrolledIn = new Set(existing.map((e) => e.sequenceId));
  const now = Date.now();

  for (const sequence of sequences) {
    const firstStep = sequence.steps[0];
    if (!firstStep || enrolledIn.has(sequence.id)) continue;

    await prisma.enrollment.create({
      data: {
        subscriberId,
        sequenceId: sequence.id,
        currentStep: 0,
        status: "active",
        nextSendAt: new Date(now + firstStep.delayDays * 24 * 60 * 60 * 1000),
      },
    });
  }
}
