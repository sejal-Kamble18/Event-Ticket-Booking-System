const styles: Record<string, string> = {
  CONFIRMED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  PUBLISHED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  ACTIVE: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  PAID: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  DRAFT: 'bg-amber-100 text-amber-800 border-amber-200',
  PENDING: 'bg-amber-100 text-amber-800 border-amber-200',
  CANCELLED: 'bg-rose-100 text-rose-800 border-rose-200',
  FAILED: 'bg-rose-100 text-rose-800 border-rose-200',
  REFUNDED: 'bg-slate-200 text-slate-700 border-slate-300',
  ADMIN: 'bg-accent/15 text-navy border-accent/25',
  CUSTOMER: 'bg-sand text-ink border-ink/10',
};

const labels: Record<string, string> = {
  CONFIRMED: 'Confirmed',
  PUBLISHED: 'Active',
  ACTIVE: 'Active',
  PAID: 'Paid',
  DRAFT: 'Draft',
  PENDING: 'Pending',
  CANCELLED: 'Cancelled',
  FAILED: 'Failed',
  REFUNDED: 'Refunded',
  ADMIN: 'Admin',
  CUSTOMER: 'Customer',
};

export function StatusBadge({ status }: { status: string }) {
  const key = status.toUpperCase();
  const tone = styles[key] ?? 'bg-sand text-ink border-ink/10';
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold tracking-tight ${tone}`}>
      {labels[key] ?? status}
    </span>
  );
}
