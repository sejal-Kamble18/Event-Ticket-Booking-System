import { type PropsWithChildren } from 'react';

export function Badge({ children, tone = 'neutral' }: PropsWithChildren<{ tone?: 'lime' | 'neutral' | 'success' | 'danger' }>) {
  const tones = {
    lime: 'bg-accent text-navy',
    neutral: 'bg-slate-100 text-slate-700',
    success: 'bg-emerald-50 text-emerald-700',
    danger: 'bg-rose-50 text-rose-700',
  };
  return <span className={`inline-flex h-7 items-center rounded-full px-3 text-xs font-bold ${tones[tone]}`}>{children}</span>;
}
