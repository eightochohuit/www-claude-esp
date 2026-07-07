import { prisma } from "@/lib/db";

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";
  const resubscribe = params.resubscribe === "1";

  const subscriber = token
    ? await prisma.subscriber.findUnique({ where: { unsubscribeToken: token } })
    : null;

  if (!subscriber) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-16">
        <h1 className="text-2xl font-semibold">Hmm, that link doesn&rsquo;t work</h1>
        <p className="muted mt-3 leading-relaxed">
          This unsubscribe link looks invalid or expired. If you were trying to
          leave the list, please use the link from the most recent email we
          sent you.
        </p>
      </main>
    );
  }

  const newStatus = resubscribe ? "subscribed" : "unsubscribed";
  await prisma.subscriber.update({
    where: { id: subscriber.id },
    data: { status: newStatus },
  });

  if (resubscribe) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-16">
        <h1 className="text-2xl font-semibold">Welcome back! 🎉</h1>
        <p className="muted mt-3 leading-relaxed">
          You&rsquo;re back on the list, {subscriber.firstName}. We&rsquo;re glad
          to have you.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-16">
      <h1 className="text-2xl font-semibold">You&rsquo;ve been unsubscribed</h1>
      <p className="muted mt-3 leading-relaxed">
        {subscriber.firstName}, you won&rsquo;t receive any more emails from us.
        No hard feelings — be well.
      </p>
      <p className="mt-6 text-sm">
        Change your mind?{" "}
        <a className="link" href={`/unsubscribe?token=${token}&resubscribe=1`}>
          Click here to resubscribe
        </a>
        .
      </p>
    </main>
  );
}
