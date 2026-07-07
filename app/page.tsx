export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const subscribed = params.subscribed === "1";
  const error = typeof params.error === "string" ? params.error : null;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-16">
      <h1 className="text-2xl font-semibold">Join the list</h1>
      <p className="muted mt-2 text-sm leading-relaxed">
        Sign up and we&rsquo;ll keep you in the loop. No spam, and you can
        leave any time.
      </p>

      {subscribed && (
        <div className="card mt-6 p-4" role="status">
          <p className="font-semibold">You&rsquo;re on the list! 🎉</p>
          <p className="muted mt-1 text-sm">
            Thanks for signing up — we&rsquo;re so glad you&rsquo;re here.
          </p>
        </div>
      )}

      {error && (
        <div className="card mt-6 p-4" role="alert">
          <p className="font-semibold">Hmm, that didn&rsquo;t go through.</p>
          <p className="muted mt-1 text-sm">
            {error === "email"
              ? "Please double-check your email address and try again."
              : "Please fill in your first name, last name, and a valid email."}
          </p>
        </div>
      )}

      <form action="/api/signup" method="post" className="mt-8 grid gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="firstName" className="mb-1.5 block text-sm font-semibold">
              First name
            </label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              required
              maxLength={100}
              autoComplete="given-name"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="lastName" className="mb-1.5 block text-sm font-semibold">
              Last name
            </label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              required
              maxLength={100}
              autoComplete="family-name"
              className="field"
            />
          </div>
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            maxLength={200}
            autoComplete="email"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="phone" className="mb-1.5 block text-sm font-semibold">
            Phone <span className="muted font-normal">(optional)</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            maxLength={30}
            autoComplete="tel"
            className="field"
          />
        </div>

        {/* Honeypot — humans never see or fill this field */}
        <div className="hp" aria-hidden="true">
          <label htmlFor="company_website">Company website</label>
          <input
            id="company_website"
            name="company_website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <button type="submit" className="btn">
          Sign me up
        </button>
      </form>
    </main>
  );
}
