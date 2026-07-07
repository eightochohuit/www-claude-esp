import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Quote a CSV field if it contains a comma, quote, or newline.
function csvField(value: string | null): string {
  const v = value ?? "";
  if (/[",\r\n]/.test(v)) {
    return `"${v.replace(/"/g, '""')}"`;
  }
  return v;
}

export async function GET(request: NextRequest) {
  const includeUnsubscribed =
    request.nextUrl.searchParams.get("include_unsubscribed") === "1";

  const subscribers = await prisma.subscriber.findMany({
    where: includeUnsubscribed ? {} : { status: "subscribed" },
    orderBy: { createdAt: "desc" },
  });

  const rows = [
    ["first_name", "last_name", "email", "phone"],
    ...subscribers.map((s) => [
      csvField(s.firstName),
      csvField(s.lastName),
      csvField(s.email),
      csvField(s.phone),
    ]),
  ];

  // UTF-8 BOM + CRLF line endings so Excel opens the file cleanly.
  const csv = "\uFEFF" + rows.map((r) => r.join(",")).join("\r\n") + "\r\n";

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="subscribers.csv"',
    },
  });
}
