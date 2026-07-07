import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const name = String(formData.get("name") ?? "").trim();

  if (name && name.length <= 200) {
    await prisma.sequence.create({ data: { name } });
  }

  return NextResponse.redirect(new URL("/admin/sequences", request.url), 303);
}
