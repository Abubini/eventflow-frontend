import { Loader2, Ticket } from "lucide-react";

export function Loader({ label = "Loading…", fullScreen = false }: { label?: string; fullScreen?: boolean }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-text-secondary">
      <div className="relative">
        <Ticket size={28} className="text-gold/30" />
        <Loader2 size={16} className="animate-spin text-gold absolute -bottom-1 -right-1" />
      </div>
      <p className="text-sm">{label}</p>
    </div>
  );

  if (fullScreen) {
    return <div className="min-h-[60vh] flex items-center justify-center">{content}</div>;
  }
  return content;
}

export function InlineSpinner({ size = 16 }: { size?: number }) {
  return <Loader2 size={size} className="animate-spin" />;
}
