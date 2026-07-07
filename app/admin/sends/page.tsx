import { prisma } from "@/lib/db";
import { AdminNav } from "../nav";

function formatDateTime(d: Date) {
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function SendsPage() {
  const logs = await prisma.sendLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      subscriber: { select: { email: true } },
      step: { select: { subject: true, stepNumber: true, sequence: { select: { name: true } } } },
    },
  });

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-12">
      <AdminNav current="sends" />
      <h1 className="text-2xl font-semibold">Send log</h1>
      <p className="muted mt-1 text-sm">The 100 most recent send attempts.</p>

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="table-line">
              <th className="px-4 py-3 font-semibold">When</th>
              <th className="px-4 py-3 font-semibold">To</th>
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Error</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 && (
              <tr>
                <td colSpan={5} className="muted px-4 py-8 text-center">
                  No sends yet.
                </td>
              </tr>
            )}
            {logs.map((log) => (
              <tr key={log.id} className="table-line">
                <td className="px-4 py-3 whitespace-nowrap">{formatDateTime(log.createdAt)}</td>
                <td className="px-4 py-3">{log.subscriber.email}</td>
                <td className="px-4 py-3">
                  {log.step.sequence.name} · step {log.step.stepNumber}: {log.step.subject}
                </td>
                <td className="px-4 py-3">
                  <span className="badge">{log.status}</span>
                </td>
                <td className="muted px-4 py-3">{log.error ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
