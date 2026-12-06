import React from 'react';
import { Delete, ShieldCheck, X } from 'lucide-react';
import { SkoolzThemeSpec } from '../themes/skoolzThemes';

export const SkoolzBadge: React.FC<{
  theme: SkoolzThemeSpec;
  text: string;
  tone?: 'accent' | 'success' | 'danger' | 'neutral';
  className?: string;
}> = ({ theme, text, tone = 'accent', className = '' }) => {
  const style: React.CSSProperties =
    tone === 'success'
      ? {
          backgroundColor: 'rgba(16, 185, 129, 0.16)',
          borderColor: 'rgba(16, 185, 129, 0.4)',
          color: '#10B981',
        }
      : tone === 'danger'
        ? {
            backgroundColor: 'rgba(225, 29, 72, 0.16)',
            borderColor: 'rgba(225, 29, 72, 0.4)',
            color: '#F43F5E',
          }
        : tone === 'neutral'
          ? {
              backgroundColor: theme.surfaceMuted,
              borderColor: theme.border,
              color: theme.textMuted,
            }
          : {
              backgroundColor: theme.accentSoft,
              borderColor: theme.border,
              color: theme.accent,
            };

  return (
    <span
      style={style}
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight ${className}`}
    >
      {text}
    </span>
  );
};

export const SkoolzTickRulerProgress: React.FC<{
  theme: SkoolzThemeSpec;
  progressPercent: number;
  segments?: number;
}> = ({ theme, progressPercent, segments = 20 }) => {
  const clamped = Math.max(0, Math.min(100, progressPercent));
  const activeCount = Math.round((clamped / 100) * segments);

  return (
    <div className="flex items-center gap-1 w-full" aria-label={`Fortschritt ${clamped}%`}>
      {Array.from({ length: segments }, (_, i) => {
        const active = i < activeCount;
        return (
          <div
            key={i}
            className="h-2 flex-1 rounded-sm transition-colors duration-200"
            style={{
              backgroundColor: active ? theme.accent : theme.surfaceMuted,
              opacity: active ? 1 : 0.75,
            }}
          />
        );
      })}
    </div>
  );
};

export const PinKeypad: React.FC<{
  theme: SkoolzThemeSpec;
  pin: string;
  errorText: string | null;
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  onTestBypass?: () => void;
}> = ({ theme, pin, errorText, onDigit, onBackspace, onTestBypass }) => {
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="w-full max-w-xs mx-auto space-y-4">
      <div className="flex items-center justify-center gap-2.5 py-2">
        {Array.from({ length: 6 }, (_, i) => {
          const filled = i < pin.length;
          return (
            <div
              key={i}
              className="h-4 w-4 rounded-full border-2 transition-all duration-150"
              style={{
                borderColor: filled ? theme.accent : theme.border,
                backgroundColor: filled ? theme.accent : 'transparent',
                transform: filled ? 'scale(1.12)' : 'scale(1)',
              }}
            />
          );
        })}
      </div>

      {errorText && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-center text-xs font-medium text-rose-400">
          {errorText}
        </div>
      )}

      <div className="grid grid-cols-3 gap-2.5">
        {digits.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => onDigit(d)}
            style={{
              backgroundColor: theme.surfaceMuted,
              borderColor: theme.border,
              color: theme.text,
            }}
            className="h-14 rounded-2xl border text-lg font-bold transition hover:brightness-110 active:scale-95 cursor-pointer"
          >
            {d}
          </button>
        ))}

        {onTestBypass ? (
          <button
            type="button"
            onClick={onTestBypass}
            style={{
              backgroundColor: theme.accentSoft,
              borderColor: theme.accent,
              color: theme.accent,
            }}
            className="h-14 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center gap-0.5 transition hover:brightness-110 active:scale-95 cursor-pointer"
            title="Schnelltest mit PIN 123123"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>123 Test</span>
          </button>
        ) : (
          <div />
        )}

        <button
          type="button"
          onClick={() => onDigit('0')}
          style={{
            backgroundColor: theme.surfaceMuted,
            borderColor: theme.border,
            color: theme.text,
          }}
          className="h-14 rounded-2xl border text-lg font-bold transition hover:brightness-110 active:scale-95 cursor-pointer"
        >
          0
        </button>

        <button
          type="button"
          onClick={onBackspace}
          style={{
            backgroundColor: theme.surfaceMuted,
            borderColor: theme.border,
            color: theme.textMuted,
          }}
          className="h-14 rounded-2xl border flex items-center justify-center transition hover:brightness-110 active:scale-95 cursor-pointer"
          aria-label="Löschen"
        >
          <Delete className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export const SkoolzModalFrame: React.FC<{
  theme: SkoolzThemeSpec;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}> = ({ theme, title, onClose, children, maxWidthClass = 'max-w-lg' }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
    onClick={onClose}
  >
    <div
      className={`w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto rounded-3xl border p-5 shadow-2xl space-y-4`}
      style={{
        backgroundColor: theme.isDark ? '#141422' : theme.surface,
        borderColor: theme.border,
        color: theme.text,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold" style={{ color: theme.text }}>
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-1.5 transition hover:bg-white/10 cursor-pointer"
          style={{ color: theme.textMuted }}
          aria-label="Schließen"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      {children}
    </div>
  </div>
);
