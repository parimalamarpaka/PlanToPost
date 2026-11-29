"use client";
import { useEffect, useState } from "react";

export function Loading({ messages }: { messages: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % messages.length), 3500);
    return () => clearInterval(t);
  }, [messages.length]);
  return (
    <div className="card flex flex-col items-center gap-4 py-12 text-center" role="status" aria-live="polite">
      <div className="flex gap-2">
        {[0, 1, 2].map((d) => (
          <span key={d} className="pulse h-3 w-3 rounded-full bg-accent" style={{ animationDelay: `${d * 0.25}s` }} />
        ))}
      </div>
      <p className="text-lg font-semibold">{messages[i]}</p>
      <p className="text-sm text-muted">This usually takes under a minute.</p>
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="card border-amber-300 bg-amber-50 text-center">
      <p className="font-semibold">That didn&apos;t work this time.</p>
      <p className="mt-1 text-sm text-muted">{message}</p>
      <button className="btn btn-primary mt-4" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

export function Why({ children }: { children: React.ReactNode }) {
  return (
    <p className="why">
      <b>Why:</b> {children}
    </p>
  );
}
