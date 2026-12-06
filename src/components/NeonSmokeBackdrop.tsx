import React from 'react';
import { auraToneByKey, SkoolzThemeSpec } from '../themes/skoolzThemes';

interface NeonSmokeBackdropProps {
  theme: SkoolzThemeSpec;
  smokeEnabled: boolean;
  smokeIntensity: number;
  smokeAuraKey: string;
  children: React.ReactNode;
}

export const NeonSmokeBackdrop: React.FC<NeonSmokeBackdropProps> = ({
  theme,
  smokeEnabled,
  smokeIntensity,
  smokeAuraKey,
  children,
}) => {
  const aura = auraToneByKey(smokeAuraKey);
  const clamped = Math.max(0.15, Math.min(1, smokeIntensity));
  const imageOpacity = theme.isDark ? 0.58 + clamped * 0.40 : 0.18 + clamped * 0.16;

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden transition-colors duration-300"
      style={{
        backgroundColor: theme.canvas,
        color: theme.text,
      }}
    >
      {smokeEnabled && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <img
            src="/assets/skoolz/images/img_smoke_bg.jpg"
            alt=""
            className="h-full w-full object-cover transition-opacity duration-500"
            style={{ opacity: imageOpacity }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: theme.isDark
                ? `radial-gradient(circle at 18% 18%, ${aura.primaryColor}28 0%, transparent 45%), radial-gradient(circle at 82% 82%, ${aura.secondaryColor}28 0%, transparent 48%), linear-gradient(180deg, rgba(7,7,13,0.16) 0%, rgba(7,7,13,0.48) 100%)`
                : `radial-gradient(circle at 18% 18%, ${aura.primaryColor}22 0%, transparent 48%), radial-gradient(circle at 82% 82%, ${aura.secondaryColor}22 0%, transparent 48%), linear-gradient(180deg, rgba(255,255,255,0.62) 0%, rgba(246,247,249,0.84) 100%)`,
            }}
          />
        </div>
      )}
      <div className="relative z-10 min-h-screen flex flex-col">{children}</div>
    </div>
  );
};
