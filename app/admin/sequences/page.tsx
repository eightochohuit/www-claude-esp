import Link from "next/link";
import { prisma } from "@/lib/db";
import { AdminNav } from "../nav";

export default async function SequencesPage() {
  const sequences = await prisma.sequence.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { steps: true, enrollments: true } },
    },
  });

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-12">
      <AdminNav current="sequences" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Sequences</h1>
          <p className="muted mt-1 text-sm">
            Automated email series. New subscribers are enrolled in every
            active sequence.
          </p>
        </div>
        <form action="/api/admin/sequences" method="post" className="flex gap-2">
          <input
            type="text"
            name="name"
            required
            maxLength={200}
            placeholder="New sequence name…"
            className="field max-w-xs"
          />
          <button type="submit" className="btn">
            Create
          </button>
        </form>
      </div>

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="table-line">
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Steps</th>
              <th className="px-4 py-3 font-semibold">Enrollments</th>
              <th className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sequences.length === 0 && (
              <tr>
                <td colSpan={5} className="muted px-4 py-8 text-center">
                  No sequences yet. Create one above.
                </td>
              </tr>
            )}
            {sequences.map((seq) => (
              <tr key={seq.id} className="table-line">
                <td className="px-4 py-3">
                  <Link href={`/admin/sequences/${seq.id}`} className="link font-semibold">
                    {seq.name}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <span className="badge">{seq.active ? "active" : "inactive"}</span>
                </td>
                <td className="px-4 py-3">{seq._count.steps}</td>
                <td className="px-4 py-3">{seq._count.enrollments}</td>
                <td className="px-4 py-3">
                  <form action={`/api/admin/sequences/${seq.id}`} method="post" className="inline">
                    <input type="hidden" name="_action" value={seq.active ? "deactivate" : "activate"} />
                    <button type="submit" className="btn btn-secondary">
                      {seq.active ? "Deactivate" : "Activate"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
