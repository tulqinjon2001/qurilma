/**
 * Tavsifni tartibli ko'rsatadi:
 * - Har qatorni alohida ro'yxat elementi
 * - Checkmark bilan chiroyli ko'rinish
 */
export default function ProductDescription({ text, className = '', compact = false }) {
  if (!text?.trim()) return null;

  const lines = text
    .split(/[\n\r]+|(?:\s*✅\s*)|(?:\s*[•|]\s*)/)
    .map((s) => s.replace(/✅/g, '').trim())
    .filter(Boolean);

  if (lines.length === 0) return null;

  if (compact) {
    return (
      <ul className={`text-slate-500 text-sm space-y-0.5 ${className}`}>
        {lines.map((line, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <span className="text-emerald-500 shrink-0">✓</span>
            <span>{line}</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className={`space-y-2 text-slate-600 ${className}`}>
      {lines.map((line, i) => (
        <li key={i} className="flex items-start gap-2">
          <span className="text-emerald-500 mt-0.5 shrink-0">✓</span>
          <span>{line}</span>
        </li>
      ))}
    </ul>
  );
}
