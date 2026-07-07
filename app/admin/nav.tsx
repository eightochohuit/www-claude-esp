import Link from "next/link";

export function AdminNav({ current }: { current: "subscribers" | "sequences" | "sends" }) {
  const tabs = [
    { key: "subscribers", href: "/admin", label: "Subscribers" },
    { key: "sequences", href: "/admin/sequences", label: "Sequences" },
    { key: "sends", href: "/admin/sends", label: "Send log" },
  ] as const;

  return (
    <nav className="mb-8 flex gap-2 border-b pb-3" style={{ borderColor: "color-mix(in srgb, var(--brand-text) 12%, transparent)" }}>
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          className={t.key === current ? "btn btn-secondary" : "link px-4 py-2 text-sm"}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
