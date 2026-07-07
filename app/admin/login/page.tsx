export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const failed = params.error === "1";

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-6 py-16">
      <h1 className="text-2xl font-semibold">Admin login</h1>
      <p className="muted mt-2 text-sm">Enter the admin password to continue.</p>

      {failed && (
        <div className="card mt-6 p-4" role="alert">
          <p className="text-sm font-semibold">That password isn&rsquo;t right. Try again.</p>
        </div>
      )}

      <form action="/api/admin/login" method="post" className="mt-8 grid gap-5">
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="field"
          />
        </div>
        <button type="submit" className="btn">
          Log in
        </button>
      </form>
    </main>
  );
}
