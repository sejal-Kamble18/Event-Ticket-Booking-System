import { type ButtonHTMLAttributes, type PropsWithChildren } from 'react';
import { Link, type LinkProps } from 'react-router-dom';

type Variant = 'accent' | 'ghost' | 'light';
const styles: Record<Variant, string> = {
  accent: 'bg-accent text-navy shadow-refined hover:bg-accent-light',
  ghost: 'border border-white/25 text-white hover:border-accent hover:text-accent',
  light: 'bg-white text-navy hover:bg-mist',
};

export function Button({ children, variant = 'accent', className = '', ...props }: PropsWithChildren<LinkProps & { variant?: Variant }>) {
  return <Link {...props} className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${styles[variant]} ${className}`}>{children}</Link>;
}

export function ButtonAction({ children, variant = 'accent', className = '', ...props }: PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }>) {
  return <button {...props} className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${styles[variant]} ${className}`}>{children}</button>;
}
