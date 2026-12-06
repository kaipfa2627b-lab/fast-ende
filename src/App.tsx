import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  ControlCenterModal,
  DevicePairingModal,
  DirectAccessModal,
  FloatingTabletDock,
  PinModalDialog,
  SkoolzTopBar,
} from './components/ChromeComponents';
import { CompanionOverlay } from './components/CompanionOverlay';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OutroScreen, SkoolzBootScreen, SkoolzPinAuthScreen } from './components/LifecycleScreens';
import { NeonSmokeBackdrop } from './components/NeonSmokeBackdrop';
import { SkoolzProvider, useSkoolz } from './context/SkoolzContext';
import { characterById } from './data/initialData';
import { tutorialStations } from './data/tutorialSteps';
import { PhoneCompanionScreen, GmailCompanionScreen, WatchCompanionScreen } from './screens/CompanionDevicesScreen';
import { DesignShowcaseScreen } from './screens/DesignShowcaseScreen';
import { LauncherScreen } from './screens/LauncherScreen';
import { PermissionsScreen } from './screens/PermissionsScreen';
import { WorkspaceScreen } from './screens/WorkspaceScreen';
import { LifecycleStage, MainTab, SWIPE_TAB_ORDER } from './types/skoolz';

function allowedCharactersForTab(tab: MainTab): string[] {
  switch (tab) {
    case MainTab.LAUNCHER:
      return ['cone']; // Joint ausschließlich im Launcher
    case MainTab.WORKSPACE:
      return ['edge']; // Klinge ausschließlich im Lernworkspace
    case MainTab.GMAIL:
      return ['blub']; // Bong ausschließlich für Gmail & WhatsApp
    case MainTab.PHONE:
      return ['mouse']; // Handy (Ratte, wartet auf weitere Anweisungen)
    case MainTab.WATCH:
      return ['mouse', 'shankzz']; // Ratte & Shankzz ausschließlich auf der Uhr
    case MainTab.DESIGN:
      return ['spark']; // Spark ausschließlich im Design-Bereich
    case MainTab.PERMISSIONS:
      return ['shankzz']; // Shankzz ausschließlich in Freigaben (OS & Auto-Rechte)
  }
}

const SkoolzShell: React.FC = () => {
  const {
    theme,
    settings,
    smokePrefs,
    lifecycleStage,
    activeTab,
    selectTab,
    companion,
    tutorialActive,
    tutorialSteps,
    tutorialStepIndex,
    startFullTutorial,
    startAreaTutorial,
    nextTutorialStep,
    prevTutorialStep,
    jumpToTutorialStep,
    stopTutorial,
    toastMessage,
    clearToast,
  } = useSkoolz();

  const activeTutorialStep = tutorialActive ? tutorialSteps[tutorialStepIndex] : undefined;
  const tabletExternalTour =
    tutorialActive && activeTutorialStep && !activeTutorialStep.useWatchOverlay
      ? {
          active: true,
          stepIndex: tutorialStepIndex,
          totalSteps: tutorialSteps.length,
          title: activeTutorialStep.title,
          onNext: nextTutorialStep,
          onPrev: prevTutorialStep,
          onStop: () => stopTutorial(false),
        }
      : undefined;

  const [swipeAnim, setSwipeAnim] = useState<'none' | 'left' | 'right'>('none');
  const swipeGestureRef = useRef<{ x: number; y: number; active: boolean } | null>(null);

  const currentIdx = SWIPE_TAB_ORDER.indexOf(activeTab);
  const leftTab =
    currentIdx > 0
      ? SWIPE_TAB_ORDER[currentIdx - 1]
      : currentIdx === -1
        ? MainTab.WORKSPACE
        : null;
  const rightTab =
    currentIdx >= 0 && currentIdx < SWIPE_TAB_ORDER.length - 1 ? SWIPE_TAB_ORDER[currentIdx + 1] : null;

  const navigateWithDirection = useCallback(
    (target: MainTab) => {
      const targetIdx = SWIPE_TAB_ORDER.indexOf(target);
      if (targetIdx !== -1 && currentIdx !== -1 && targetIdx !== currentIdx) {
        setSwipeAnim(targetIdx > currentIdx ? 'right' : 'left');
      }
      selectTab(target);
    },
    [currentIdx, selectTab]
  );

  // Keyboard ArrowLeft / ArrowRight navigation between areas
  useEffect(() => {
    if (lifecycleStage !== LifecycleStage.APP) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowLeft' && leftTab) {
        navigateWithDirection(leftTab);
      } else if (e.key === 'ArrowRight' && rightTab) {
        navigateWithDirection(rightTab);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [leftTab, lifecycleStage, navigateWithDirection, rightTab]);

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    const el = e.target as HTMLElement | null;
    if (el?.closest('input, textarea, select, button, [data-no-swipe="true"], .overflow-x-auto')) {
      swipeGestureRef.current = null;
      return;
    }
    const t = e.touches[0];
    if (!t) return;
    swipeGestureRef.current = { x: t.clientX, y: t.clientY, active: true };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const g = swipeGestureRef.current;
    swipeGestureRef.current = null;
    if (!g || !g.active) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - g.x;
    const dy = t.clientY - g.y;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      if (dx > 0 && leftTab) {
        navigateWithDirection(leftTab);
      } else if (dx < 0 && rightTab) {
        navigateWithDirection(rightTab);
      }
    }
  };

  const brightnessFilter = `brightness(${Math.max(20, Math.min(100, settings.brightness)) / 100})`;
  const areaCharacters = allowedCharactersForTab(activeTab);

  return (
    <NeonSmokeBackdrop
      theme={theme}
      smokeEnabled={smokePrefs.smokeBackgroundEnabled}
      smokeIntensity={smokePrefs.smokeIntensity}
      smokeAuraKey={smokePrefs.smokeAuraKey}
    >
      <div className="min-h-screen transition-[filter] duration-200" style={{ filter: brightnessFilter }}>
        {lifecycleStage === LifecycleStage.PIN_AUTH && <SkoolzPinAuthScreen />}
        {lifecycleStage === LifecycleStage.BOOT && <SkoolzBootScreen />}
        {lifecycleStage === LifecycleStage.OUTRO && <OutroScreen />}

        {lifecycleStage === LifecycleStage.APP && (
          <>
            <SkoolzTopBar />

            {/* Links <-> Rechts Swipe & Bereichs-Aufteilung Bar */}
            <div
              className="border-b backdrop-blur-md"
              style={{
                backgroundColor: theme.isDark ? 'rgba(12, 12, 22, 0.62)' : 'rgba(255, 255, 255, 0.72)',
                borderColor: theme.border,
              }}
            >
              <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-1.5 text-xs">
                <button
                  type="button"
                  disabled={!leftTab}
                  onClick={() => leftTab && navigateWithDirection(leftTab)}
                  className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-semibold transition disabled:opacity-35 cursor-pointer disabled:cursor-default"
                  style={{ borderColor: theme.border, color: theme.text }}
                  title={leftTab ? `Nach links wischen: ${leftTab}` : 'Linker Rand'}
                >
                  <ChevronLeft className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                  <span className="hidden sm:inline">{leftTab ?? 'Start'}</span>
                </button>

                <div className="flex items-center gap-1 overflow-x-auto px-1">
                  {SWIPE_TAB_ORDER.map((tab) => {
                    const active = tab === activeTab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => navigateWithDirection(tab)}
                        className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition cursor-pointer"
                        style={{
                          backgroundColor: active ? theme.accent : 'transparent',
                          color: active ? theme.onAccent : theme.textMuted,
                        }}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={!rightTab}
                  onClick={() => rightTab && navigateWithDirection(rightTab)}
                  className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-semibold transition disabled:opacity-35 cursor-pointer disabled:cursor-default"
                  style={{ borderColor: theme.border, color: theme.text }}
                  title={rightTab ? `Nach rechts wischen: ${rightTab}` : 'Rechter Rand'}
                >
                  <span className="hidden sm:inline">{rightTab ?? 'Ende'}</span>
                  <ChevronRight className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                </button>
              </div>
            </div>

            {tutorialActive && activeTutorialStep && (
              <div
                className="border-b backdrop-blur-md"
                style={{
                  backgroundColor: theme.isDark ? 'rgba(18, 18, 32, 0.88)' : 'rgba(255, 255, 255, 0.92)',
                  borderColor: theme.accent,
                }}
              >
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                    {tutorialStations.map((st) => {
                      const char = characterById(st.characterId);
                      const isCurrent = activeTutorialStep.tab === st.tab;
                      const isFullTour = tutorialSteps.length > 5;
                      return (
                        <button
                          key={st.tab}
                          type="button"
                          onClick={() =>
                            isFullTour ? jumpToTutorialStep(st.firstStepIndex) : startFullTutorial(st.tab)
                          }
                          className="shrink-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer"
                          style={{
                            borderColor: isCurrent ? char.accentColor : theme.border,
                            backgroundColor: isCurrent ? `${char.accentColor}26` : 'transparent',
                            color: isCurrent ? char.accentColor : theme.textMuted,
                          }}
                          title={`${char.name}: ${st.label}`}
                        >
                          <img src={char.imageSrc} alt={char.name} className="h-4 w-4 rounded-full object-contain" />
                          <span>{st.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5 ml-auto">
                    <span className="font-mono text-[11px] hidden sm:inline" style={{ color: theme.textMuted }}>
                      {tutorialStepIndex + 1}/{tutorialSteps.length} · {activeTutorialStep.title}
                    </span>
                    <button
                      type="button"
                      disabled={tutorialStepIndex === 0}
                      onClick={prevTutorialStep}
                      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold disabled:opacity-35 cursor-pointer"
                      style={{ borderColor: theme.border, color: theme.text }}
                    >
                      <ArrowLeft className="h-3 w-3" />
                      <span>Zurück</span>
                    </button>
                    <button
                      type="button"
                      onClick={nextTutorialStep}
                      className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer"
                      style={{ backgroundColor: theme.accent, color: theme.onAccent }}
                    >
                      <span>{tutorialStepIndex >= tutorialSteps.length - 1 ? 'Fertig' : 'Weiter'}</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stopTutorial(false)}
                      className="rounded-full p-1 hover:bg-white/10 cursor-pointer"
                      style={{ color: theme.textMuted }}
                      title="Tutorial schließen"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            <main
              key={`${activeTab}-${swipeAnim}`}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="min-h-[calc(100vh-96px)] touch-pan-y transition-all duration-200"
            >
              {activeTab === MainTab.GMAIL && <GmailCompanionScreen />}
              {activeTab === MainTab.WATCH && <WatchCompanionScreen />}
              {activeTab === MainTab.LAUNCHER && <LauncherScreen />}
              {activeTab === MainTab.PHONE && <PhoneCompanionScreen />}
              {activeTab === MainTab.WORKSPACE && <WorkspaceScreen />}
              {activeTab === MainTab.DESIGN && <DesignShowcaseScreen />}
              {activeTab === MainTab.PERMISSIONS && <PermissionsScreen />}
            </main>

            <FloatingTabletDock />

            {/* 2nd-Layer 3D Crew Overlay strictly locked to the active area's assigned character */}
            {activeTab !== MainTab.WATCH && (
              <CompanionOverlay
                controller={companion}
                formFactor="tablet"
                summonLabel={activeTab}
                allowedCharacterIds={areaCharacters}
                volume={settings.volume / 100}
                externalTour={tabletExternalTour}
                onStartAreaTour={() => startAreaTutorial(activeTab)}
                onStartFullTutorial={() => startFullTutorial(activeTab)}
              />
            )}

            <ControlCenterModal />
            <DirectAccessModal />
            <PinModalDialog />
            <DevicePairingModal />
          </>
        )}

        {toastMessage && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4">
            <button
              type="button"
              onClick={clearToast}
              className="rounded-full border px-4 py-2 text-xs font-semibold shadow-2xl backdrop-blur-xl cursor-pointer"
              style={{
                backgroundColor: theme.isDark ? 'rgba(18, 18, 30, 0.94)' : theme.surface,
                borderColor: theme.accent,
                color: theme.text,
              }}
            >
              {toastMessage}
            </button>
          </div>
        )}
      </div>
    </NeonSmokeBackdrop>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <SkoolzProvider>
        <SkoolzShell />
      </SkoolzProvider>
    </ErrorBoundary>
  );
}

export default App;
