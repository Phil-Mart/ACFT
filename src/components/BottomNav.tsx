export type Screen = "dashboard" | "today" | "log" | "metrics" | "plan" | "settings";

interface NavItem {
  id: Screen;
  label: string;
  icon: string;
}

const ITEMS: NavItem[] = [
  { id: "dashboard", label: "Home", icon: "📊" },
  { id: "today", label: "Today", icon: "🎯" },
  { id: "log", label: "Log", icon: "📋" },
  { id: "metrics", label: "Metrics", icon: "📈" },
  { id: "plan", label: "Plan", icon: "🗓️" },
  { id: "settings", label: "Settings", icon: "⚙️" },
];

interface BottomNavProps {
  active: Screen;
  onChange: (s: Screen) => void;
}

export default function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-10 border-t border-slate-800 bg-slate-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-md">
        {ITEMS.map((item) => {
          const isActive = item.id === active;
          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-[10px] font-medium ${
                isActive ? "text-emerald-400" : "text-slate-500"
              }`}
            >
              <span className="text-lg leading-none" aria-hidden>
                {item.icon}
              </span>
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
