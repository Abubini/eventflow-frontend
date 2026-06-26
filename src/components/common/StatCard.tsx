import type { ReactNode } from "react";
import { Card } from "../common/Card";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  accent?: boolean;
}

export function StatCard({ label, value, icon, accent }: StatCardProps) {
  return (
    <Card className="p-5 flex items-center gap-4">
      <div
        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
          accent ? "bg-gold/15 text-gold" : "bg-white/5 text-text-secondary"
        }`}
      >
        {icon}
      </div>
      <div>
        <p className="text-2xl font-display font-bold text-text leading-tight">{value}</p>
        <p className="text-sm text-text-secondary">{label}</p>
      </div>
    </Card>
  );
}
