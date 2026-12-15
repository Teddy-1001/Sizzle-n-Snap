const TONES: Record<string, string> = {
  green: "bg-green-100 text-green-800",
  amber: "bg-amber-100 text-amber-800",
  red: "bg-red-100 text-red-700",
  zinc: "bg-zinc-100 text-zinc-600",
  orange: "bg-orange-100 text-orange-800",
  blue: "bg-blue-100 text-blue-800",
};

export default function Badge({
  tone = "zinc",
  children,
}: {
  tone?: keyof typeof TONES;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
