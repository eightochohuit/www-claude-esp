import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const formData = await request.formData();
  const action = String(formData.get("_action") ?? "");

  const sequence = await prisma.sequence.findUnique({ where: { id } });
  if (!sequence) {
    return NextResponse.redirect(new URL("/admin/sequences", request.url), 303);
  }

  if (action === "activate" || action === "deactivate") {
    await prisma.sequence.update({
      where: { id },
      data: { active: action === "activate" },
    });
    // Toggle buttons live on both the list and detail pages; go back to the referrer.
    const back = request.headers.get("referer") ?? "/admin/sequences";
    return NextResponse.redirect(new URL(back, request.url), 303);
  }

  if (action === "rename") {
    const name = String(formData.get("name") ?? "").trim();
    if (name && name.length <= 200) {
      await prisma.sequence.update({ where: { id }, data: { name } });
    }
    return NextResponse.redirect(new URL(`/admin/sequences/${id}`, request.url), 303);
  }

  return NextResponse.redirect(new URL("/admin/sequences", request.url), 303);
}
