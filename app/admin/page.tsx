import { prisma } from "@/lib/db";
import { AdminNav } from "./nav";

function formatDate(d: Date) {
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const status = typeof params.status === "string" ? params.status : "all";

  const where = {
    ...(q
      ? {
          OR: [
            { firstName: { contains: q } },
            { lastName: { contains: q } },
            { email: { contains: q } },
          ],
        }
      : {}),
    ...(status === "subscribed" || status === "unsubscribed"
      ? { status }
      : {}),
  };

  const [subscribers, totalCount] = await Promise.all([
    prisma.subscriber.findMany({ where, orderBy: { createdAt: "desc" } }),
    prisma.subscriber.count(),
  ]);

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-12">
      <AdminNav current="subscribers" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Subscribers</h1>
          <p className="muted mt-1 text-sm">
            {subscribers.length} shown · {totalCount} total
          </p>
        </div>

        <form action="/api/admin/export" method="get" className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="include_unsubscribed" value="1" />
            Include unsubscribed
          </label>
          <button type="submit" className="btn btn-secondary">
            Export CSV
          </button>
        </form>
      </div>

      <form action="/admin" method="get" className="mt-6 flex flex-wrap gap-3">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search name or email…"
          className="field max-w-xs"
        />
        <select name="status" defaultValue={status} className="field max-w-[180px]">
          <option value="all">All statuses</option>
          <option value="subscribed">Subscribed</option>
          <option value="unsubscribed">Unsubscribed</option>
        </select>
        <button type="submit" className="btn btn-secondary">
          Filter
        </button>
      </form>

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="table-line">
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Phone</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Signed up</th>
            </tr>
          </thead>
          <tbody>
            {subscribers.length === 0 && (
              <tr>
                <td colSpan={5} className="muted px-4 py-8 text-center">
                  No subscribers found.
                </td>
              </tr>
            )}
            {subscribers.map((s) => (
              <tr key={s.id} className="table-line">
                <td className="px-4 py-3">
                  {s.firstName} {s.lastName}
                </td>
                <td className="px-4 py-3">{s.email}</td>
                <td className="px-4 py-3">{s.phone ?? "—"}</td>
                <td className="px-4 py-3">
                  <span className="badge">{s.status}</span>
                </td>
                <td className="px-4 py-3">{formatDate(s.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
