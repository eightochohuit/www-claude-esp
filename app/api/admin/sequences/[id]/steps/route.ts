import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { parseStepForm } from "@/lib/step-form";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const formData = await request.formData();
  const parsed = parseStepForm(formData);

  const sequence = await prisma.sequence.findUnique({
    where: { id },
    include: { steps: { orderBy: { stepNumber: "desc" }, take: 1 } },
  });

  if (sequence && parsed) {
    const nextNumber = (sequence.steps[0]?.stepNumber ?? 0) + 1;
    await prisma.sequenceStep.create({
      data: { sequenceId: id, stepNumber: nextNumber, ...parsed },
    });
  }

  return NextResponse.redirect(new URL(`/admin/sequences/${id}`, request.url), 303);
}
