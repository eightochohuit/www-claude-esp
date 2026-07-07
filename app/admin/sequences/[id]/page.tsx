import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { AdminNav } from "../../nav";
import { StepEditor } from "./step-editor";

export default async function SequenceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const testResult = typeof sp.test === "string" ? sp.test : null;

  const sequence = await prisma.sequence.findUnique({
    where: { id },
    include: { steps: { orderBy: { stepNumber: "asc" } } },
  });
  if (!sequence) notFound();

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-12">
      <AdminNav current="sequences" />
      <p className="text-sm">
        <Link href="/admin/sequences" className="link">
          ← All sequences
        </Link>
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold">{sequence.name}</h1>
          <span className="badge">{sequence.active ? "active" : "inactive"}</span>
        </div>
        <div className="flex gap-2">
          <form action={`/api/admin/sequences/${sequence.id}`} method="post" className="flex gap-2">
            <input type="hidden" name="_action" value="rename" />
            <input
              type="text"
              name="name"
              defaultValue={sequence.name}
              required
              maxLength={200}
              className="field max-w-[220px]"
            />
            <button type="submit" className="btn btn-secondary">
              Rename
            </button>
          </form>
          <form action={`/api/admin/sequences/${sequence.id}`} method="post">
            <input type="hidden" name="_action" value={sequence.active ? "deactivate" : "activate"} />
            <button type="submit" className="btn btn-secondary">
              {sequence.active ? "Deactivate" : "Activate"}
            </button>
          </form>
        </div>
      </div>

      {testResult === "sent" && (
        <div className="card mt-4 p-4" role="status">
          <p className="text-sm font-semibold">Test email sent — check your inbox.</p>
        </div>
      )}
      {testResult && testResult !== "sent" && (
        <div className="card mt-4 p-4" role="alert">
          <p className="text-sm font-semibold">Test send failed:</p>
          <p className="muted mt-1 text-sm">{testResult}</p>
        </div>
      )}

      <div className="mt-8 grid gap-6">
        {sequence.steps.length === 0 && (
          <p className="muted">No steps yet. Add the first one below.</p>
        )}
        {sequence.steps.map((step, i) => (
          <section key={step.id} className="card p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-semibold">
                Step {step.stepNumber}
                <span className="muted ml-2 text-sm font-normal">
                  {step.delayDays === 0
                    ? i === 0
                      ? "sends immediately on enrollment"
                      : "sends same day as previous step"
                    : `${step.delayDays} day${step.delayDays === 1 ? "" : "s"} after ${i === 0 ? "enrollment" : "previous step"}`}
                </span>
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <form action={`/api/admin/steps/${step.id}`} method="post">
                  <input type="hidden" name="_action" value="move_up" />
                  <button type="submit" className="btn btn-secondary" disabled={i === 0}>
                    ↑
                  </button>
                </form>
                <form action={`/api/admin/steps/${step.id}`} method="post">
                  <input type="hidden" name="_action" value="move_down" />
                  <button type="submit" className="btn btn-secondary" disabled={i === sequence.steps.length - 1}>
                    ↓
                  </button>
                </form>
                <form action={`/api/admin/steps/${step.id}`} method="post">
                  <input type="hidden" name="_action" value="delete" />
                  <button type="submit" className="btn btn-secondary">
                    Delete
                  </button>
                </form>
              </div>
            </div>

            <StepEditor
              action={`/api/admin/steps/${step.id}`}
              submitLabel="Save step"
              defaults={{
                delayDays: step.delayDays,
                subject: step.subject,
                bodyHtml: step.bodyHtml,
              }}
            />

            <form
              action={`/api/admin/steps/${step.id}/test`}
              method="post"
              className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4"
              style={{ borderColor: "color-mix(in srgb, var(--brand-text) 12%, transparent)" }}
            >
              <input
                type="email"
                name="email"
                required
                placeholder="you@example.com"
                className="field max-w-xs"
              />
              <button type="submit" className="btn btn-secondary">
                Send me a test
              </button>
            </form>
          </section>
        ))}

        <section className="card p-5">
          <h2 className="mb-4 font-semibold">Add a step</h2>
          <StepEditor
            action={`/api/admin/sequences/${sequence.id}/steps`}
            submitLabel="Add step"
          />
        </section>
      </div>
    </main>
  );
}
