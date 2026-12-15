import Link from "next/link";

export default function Pagination({
  page,
  pages,
  basePath,
  params,
}: {
  page: number;
  pages: number;
  basePath: string;
  params?: Record<string, string>;
}) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams(params ?? {});
    sp.set("page", String(p));
    return `${basePath}?${sp.toString()}`;
  };
  return (
    <nav className="mt-8 flex items-center justify-center gap-3 text-sm">
      {page > 1 ? (
        <Link className="rounded-full border px-4 py-1.5 hover:bg-orange-50" href={href(page - 1)}>
          ← Prev
        </Link>
      ) : (
        <span className="rounded-full border px-4 py-1.5 text-zinc-400">← Prev</span>
      )}
      <span className="text-zinc-500">
        Page {page} of {pages}
      </span>
      {page < pages ? (
        <Link className="rounded-full border px-4 py-1.5 hover:bg-orange-50" href={href(page + 1)}>
          Next →
        </Link>
      ) : (
        <span className="rounded-full border px-4 py-1.5 text-zinc-400">Next →</span>
      )}
    </nav>
  );
}
