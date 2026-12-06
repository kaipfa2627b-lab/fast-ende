import React from 'react';
import { ArrowUpRight, CheckCircle2, Compass, Navigation } from 'lucide-react';
import { CompanionCatalog, tabForCharacterId } from '../data/initialData';
import { useSkoolz } from '../context/SkoolzContext';
import { SkoolzCard } from '../components/SkoolzCard';
import { SkoolzBadge } from '../components/SkoolzUi';
import { AuraTones, SkoolzThemes } from '../themes/skoolzThemes';

export const DesignShowcaseScreen: React.FC = () => {
  const { theme, settings, smokePrefs, updateSmokePrefs, setThemeId, companion, selectTab } = useSkoolz();

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 pt-4 pb-28">
      <div ref={(el) => companion.anchorRegistry.register('design_smoke', el)}>
      <SkoolzCard theme={theme} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SkoolzBadge theme={theme} text="Design Studio · Bunter Rauch & Spark" />
          <img
            src="/assets/skoolz/images/img_smoke_bg.jpg"
            alt="Bunter Rauch Vorschau"
            className="h-10 w-24 rounded-xl object-cover border"
            style={{ borderColor: theme.border }}
          />
        </div>
        <div>
          <h1 className="text-xl font-bold">Bunter Rauch Hintergrund, Aura & Bereichs-Übersicht</h1>
          <p className="text-xs mt-1" style={{ color: theme.textMuted }}>
            Der bunte Neon-Smoke Hintergrund liegt hinter allen Karten. Hier im Design-Bereich führt dich Spark — jeder andere Charakter arbeitet fest in seinem eigenen Bereich.
          </p>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold">Bunter Rauch Hintergrund aktiv</span>
          <input
            type="checkbox"
            checked={smokePrefs.smokeBackgroundEnabled}
            onChange={(e) => updateSmokePrefs({ smokeBackgroundEnabled: e.target.checked })}
            className="h-5 w-5 accent-cyan-400 cursor-pointer"
          />
        </div>

        {smokePrefs.smokeBackgroundEnabled && (
          <div className="space-y-3">
            <div>
              <div className="text-xs mb-1" style={{ color: theme.textMuted }}>
                Smoke-Intensität ({Math.round(smokePrefs.smokeIntensity * 100)}%)
              </div>
              <input
                type="range"
                min={0.25}
                max={1}
                step={0.01}
                value={smokePrefs.smokeIntensity}
                onChange={(e) => updateSmokePrefs({ smokeIntensity: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>

            <div>
              <div className="text-xs mb-2" style={{ color: theme.textMuted }}>
                Aura-Farbverlauf:
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {AuraTones.map((tone) => {
                  const sel = tone.key === smokePrefs.smokeAuraKey;
                  return (
                    <button
                      key={tone.key}
                      type="button"
                      onClick={() => updateSmokePrefs({ smokeAuraKey: tone.key })}
                      className="shrink-0 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      style={{
                        backgroundColor: sel ? `${tone.primaryColor}33` : theme.surfaceMuted,
                        borderColor: sel ? tone.primaryColor : theme.border,
                        color: theme.text,
                      }}
                    >
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: tone.primaryColor }} />
                      <span>{tone.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div>
          <div className="text-xs mb-2" style={{ color: theme.textMuted }}>
            Feste Bereichs-Zuständigkeit (Tippen öffnet direkt den jeweiligen Bereich):
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {CompanionCatalog.map((profile) => {
              const targetTab = tabForCharacterId(profile.id);
              const isDesign = profile.id === 'spark';
              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => selectTab(targetTab)}
                  className="flex flex-col items-center rounded-2xl border p-2.5 text-center transition hover:brightness-110 cursor-pointer"
                  style={{
                    backgroundColor: isDesign ? `${profile.accentColor}26` : theme.surfaceMuted,
                    borderColor: isDesign ? profile.accentColor : theme.border,
                  }}
                >
                  <img src={profile.imageSrc} alt={profile.name} className="h-12 w-12 object-contain" />
                  <span className="mt-1 text-xs font-bold">{profile.name}</span>
                  <span className="text-[10px] truncate w-full" style={{ color: profile.accentColor }}>
                    {profile.crewAlias}
                  </span>
                  <span className="mt-1 inline-flex items-center gap-0.5 text-[10px]" style={{ color: theme.textMuted }}>
                    <span>{targetTab}</span>
                    <ArrowUpRight className="h-2.5 w-2.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() =>
              companion.walkToAnchor(
                'spark',
                'control_center',
                'Spark im Design-Studio: Hier steuerst du bunten Rauch, Aura und alle 11 Themes!'
              )
            }
            className="inline-flex items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-bold cursor-pointer"
            style={{ backgroundColor: theme.accent, color: theme.onAccent }}
          >
            <Compass className="h-4 w-4" />
            <span>Spark Guide</span>
          </button>
          <button
            type="button"
            onClick={() => companion.toggleFreeRoam()}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border py-2.5 text-sm font-semibold cursor-pointer"
            style={{
              borderColor: companion.state.isFreeRoamActive ? theme.accent : theme.border,
              color: theme.text,
            }}
          >
            <Navigation className="h-4 w-4" style={{ color: theme.accent }} />
            <span>{companion.state.isFreeRoamActive ? 'Roam an' : 'Frei laufen'}</span>
          </button>
        </div>
      </SkoolzCard>
      </div>

      <div ref={(el) => companion.anchorRegistry.register('design_themes', el)}>
      <SkoolzCard theme={theme}>
        <SkoolzBadge theme={theme} text={`${SkoolzThemes.length} Themes · 0% Dunkelblau`} />
        <h2 className="text-lg font-bold mt-2">$koolZZ HS Cross-Device Designsystem</h2>
        <p className="text-xs mt-0.5" style={{ color: theme.textMuted }}>
          Jedes Theme synchronisiert Tablet, Handy und Galaxy Watch gleichzeitig.
        </p>
      </SkoolzCard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {SkoolzThemes.map((spec) => {
          const selected = spec.id === settings.themeId;
          return (
            <button
              key={spec.id}
              type="button"
              onClick={() => setThemeId(spec.id)}
              className="w-full rounded-2xl border p-4 text-left transition hover:brightness-105 cursor-pointer space-y-3"
              style={{
                backgroundColor: spec.surface,
                borderColor: selected ? spec.accent : spec.border,
                color: spec.text,
                boxShadow: selected ? `0 0 0 1px ${spec.accent}` : undefined,
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-base">
                    <span>{spec.name}</span>
                    {selected && <CheckCircle2 className="h-4 w-4" style={{ color: spec.accent }} />}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: spec.textMuted }}>
                    {spec.subtitle}
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  {spec.swatches.map((sw, idx) => (
                    <span
                      key={idx}
                      className="h-4 w-4 rounded-full border"
                      style={{ backgroundColor: sw, borderColor: spec.border }}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-[11px]">
                <div className="rounded-xl border p-2" style={{ backgroundColor: spec.canvas, borderColor: spec.border }}>
                  <div className="font-bold" style={{ color: spec.accent }}>
                    Tablet
                  </div>
                  <div className="truncate">{spec.tabletTag}</div>
                </div>
                <div
                  className="rounded-xl border p-2"
                  style={{ backgroundColor: spec.surfaceMuted, borderColor: spec.border }}
                >
                  <div className="font-bold" style={{ color: spec.accent }}>
                    Handy
                  </div>
                  <div className="truncate">{spec.phoneTag}</div>
                </div>
                <div className="rounded-xl border p-2" style={{ backgroundColor: spec.watchFace, borderColor: spec.bezel }}>
                  <div className="font-bold" style={{ color: spec.accent }}>
                    Watch
                  </div>
                  <div className="truncate" style={{ color: spec.isDark ? spec.accent : '#FFFFFF' }}>
                    {spec.watchTag}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
