import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { autoEnroll } from "@/lib/enroll";
import { signupSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const formData = await request.formData();

  // Spam protection: if the hidden honeypot field is filled, a bot submitted
  // the form. Pretend everything worked and create nothing.
  const honeypot = String(formData.get("company_website") ?? "");
  if (honeypot.trim() !== "") {
    return NextResponse.redirect(new URL("/?subscribed=1", request.url), 303);
  }

  const parsed = signupSchema.safeParse({
    firstName: String(formData.get("firstName") ?? "").trim(),
    lastName: String(formData.get("lastName") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    phone: String(formData.get("phone") ?? "").trim() || null,
  });

  if (!parsed.success) {
    const emailIssue = parsed.error.issues.some((i) => i.path[0] === "email");
    const code = emailIssue ? "email" : "fields";
    return NextResponse.redirect(new URL(`/?error=${code}`, request.url), 303);
  }

  const { firstName, lastName, email, phone } = parsed.data;

  // If the email already exists, update the record and re-subscribe it
  // instead of erroring. Never delete records.
  const subscriber = await prisma.subscriber.upsert({
    where: { email },
    update: { firstName, lastName, phone, status: "subscribed" },
    create: {
      firstName,
      lastName,
      email,
      phone,
      status: "subscribed",
      unsubscribeToken: randomBytes(32).toString("hex"),
    },
  });

  // Covers both new signups and resubscribes (the upsert's update path).
  await autoEnroll(subscriber.id);

  return NextResponse.redirect(new URL("/?subscribed=1", request.url), 303);
}
