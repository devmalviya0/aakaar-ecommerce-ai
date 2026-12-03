import { CheckCircle2, Info } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-5 z-50 flex max-w-sm items-center gap-2.5 rounded-full border border-ivory-border bg-forest px-4 py-3 text-xs font-medium text-ivory shadow-soft animate-fade-up"
    >
      {toast.tone === 'success' ? (
        <CheckCircle2 className="h-4 w-4 text-blush" />
      ) : (
        <Info className="h-4 w-4 text-sage-light" />
      )}
      <span>{toast.message}</span>
    </div>
  );
}
