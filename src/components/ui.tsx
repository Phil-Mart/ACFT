import type { ButtonHTMLAttributes, ReactNode } from "react";

// Small shared UI primitives for a consistent dark, mobile-first look.

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-slate-800 bg-slate-900/60 p-4 ${className}`}>
      {children}
    </div>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 text-lg font-semibold text-slate-100">{children}</h2>;
}

export function ScreenTitle({ children, subtitle }: { children: ReactNode; subtitle?: string }) {
  return (
    <div className="mb-4">
      <h1 className="text-2xl font-bold text-slate-50">{children}</h1>
      {subtitle && <p className="mt-0.5 text-sm text-slate-400">{subtitle}</p>}
    </div>
  );
}

type Variant = "primary" | "secondary" | "danger" | "ghost";

const variants: Record<Variant, string> = {
  primary: "bg-emerald-600 text-white active:bg-emerald-700",
  secondary: "bg-slate-700 text-slate-100 active:bg-slate-600",
  danger: "bg-red-600 text-white active:bg-red-700",
  ghost: "bg-transparent text-slate-300 active:bg-slate-800 border border-slate-700",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={`min-h-11 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-40 ${variants[variant]} ${className}`}
    />
  );
}

export function Pill({ children, tone = "slate" }: { children: ReactNode; tone?: "slate" | "emerald" | "amber" | "sky" | "red" }) {
  const tones: Record<string, string> = {
    slate: "bg-slate-800 text-slate-300",
    emerald: "bg-emerald-900/50 text-emerald-300",
    amber: "bg-amber-900/50 text-amber-300",
    sky: "bg-sky-900/50 text-sky-300",
    red: "bg-red-900/50 text-red-300",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <div className="text-xs text-slate-400">{label}</div>
      <div className="text-base font-semibold text-slate-100">{value}</div>
    </div>
  );
}

// Labeled form field wrapper.
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-400">{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-base text-slate-100 outline-none focus:border-emerald-500";
