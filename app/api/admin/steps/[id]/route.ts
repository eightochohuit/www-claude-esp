import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { parseStepForm } from "@/lib/step-form";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const formData = await request.formData();
  const action = String(formData.get("_action") ?? "");

  const step = await prisma.sequenceStep.findUnique({ where: { id } });
  if (!step) {
    return NextResponse.redirect(new URL("/admin/sequences", request.url), 303);
  }
  const backUrl = new URL(`/admin/sequences/${step.sequenceId}`, request.url);

  if (action === "update") {
    const parsed = parseStepForm(formData);
    if (parsed) {
      await prisma.sequenceStep.update({ where: { id }, data: parsed });
    }
  } else if (action === "delete") {
    // Delete, then close the gap in step numbers so ordering stays 1..n.
    await prisma.$transaction([
      prisma.sequenceStep.delete({ where: { id } }),
      prisma.sequenceStep.updateMany({
        where: { sequenceId: step.sequenceId, stepNumber: { gt: step.stepNumber } },
        data: { stepNumber: { decrement: 1 } },
      }),
    ]);
  } else if (action === "move_up" || action === "move_down") {
    const targetNumber = action === "move_up" ? step.stepNumber - 1 : step.stepNumber + 1;
    const neighbor = await prisma.sequenceStep.findFirst({
      where: { sequenceId: step.sequenceId, stepNumber: targetNumber },
    });
    if (neighbor) {
      await prisma.$transaction([
        prisma.sequenceStep.update({
          where: { id: neighbor.id },
          data: { stepNumber: step.stepNumber },
        }),
        prisma.sequenceStep.update({
          where: { id: step.id },
          data: { stepNumber: targetNumber },
        }),
      ]);
    }
  }

  return NextResponse.redirect(backUrl, 303);
}
