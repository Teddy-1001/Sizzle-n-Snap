import Link from "next/link";
import { EVENT_CATEGORIES } from "@/lib/constants";

export default function EventFilters({
  category,
  availability,
}: {
  category?: string;
  availability?: string;
}) {
  return (
    <form method="get" className="flex flex-wrap items-end gap-3">
      <label className="text-sm font-medium">
        Category
        <select
          name="category"
          defaultValue={category ?? ""}
          className="mt-1 block rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All</option>
          {EVENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm font-medium">
        Availability
        <select
          name="availability"
          defaultValue={availability ?? ""}
          className="mt-1 block rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">Any</option>
          <option value="open">Spots left</option>
          <option value="full">Full / waitlist</option>
        </select>
      </label>
      <button
        type="submit"
        className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-700"
      >
        Filter
      </button>
      <Link href="/events" className="pb-2 text-sm text-zinc-500 hover:underline">
        Clear
      </Link>
    </form>
  );
}
