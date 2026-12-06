import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  EyeOff,
  Loader2,
  Navigation,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { characterById, CompanionCatalog, defaultAppTourSteps } from '../data/initialData';
import { synthesizeSpeech } from '../services/aiClient';
import {
  CharacterProfile,
  CompanionGuideStep,
  CompanionOverlayState,
  CompanionPhase,
} from '../types/skoolz';

function formatSpeechText(raw: string): string {
  return raw
    .replace(/\$koolZZ\s*HS/gi, 'Skoolz H S')
    .replace(/\$koolZZ/gi, 'Skoolz')
    .replace(/\.pptx\b/gi, ' PowerPoint-Datei')
    .replace(/\.pdf\b/gi, ' PDF')
    .replace(/\.json\b/gi, ' JSON')
    .replace(/\bISBAR\b/g, 'I S B A R')
    .replace(/\bBMI\b/g, 'B M I')
    .replace(/Haupt-OS\b/g, 'Haupt-Betriebssystem')
    .replace(/\bOS\b/g, 'Betriebssystem')
    .replace(/\bCE\s*0?([1-4])\b/g, 'C E $1')
    .replace(/(\d+)\s*[–-]\s*(\d+)/g, '$1 bis $2')
    .replace(/\s*[·•–—→←↔]\s*/g, ', ')
    .replace(/\s*\/\s*/g, ' und ')
    .replace(/,\s*,+/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function pickGermanVoice(
  characterId: string,
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  const german = voices.filter((v) => v.lang.toLowerCase().startsWith('de'));
  if (german.length === 0) return null;

  const malePref = ['conrad', 'florian', 'stefan', 'markus', 'killian', 'yannick', 'daniel', 'male', 'mann'];
  const femalePref = ['katja', 'amala', 'anna', 'helena', 'petra', 'hedda', 'siri', 'female', 'frau'];
  const prefersMale = characterId === 'shankzz' || characterId === 'edge' || characterId === 'cone';
  const charTokens =
    characterId === 'shankzz'
      ? ['conrad', 'stefan', 'markus', 'florian']
      : characterId === 'edge'
        ? ['stefan', 'yannick', 'conrad', 'markus']
        : characterId === 'cone'
          ? ['florian', 'killian', 'google deutsch', 'conrad']
          : characterId === 'blub'
            ? ['amala', 'katja', 'helena', 'anna']
            : characterId === 'mouse'
              ? ['hedda', 'petra', 'anna', 'katja']
              : ['katja', 'amala', 'petra', 'anna'];

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;

  for (const v of german) {
    const name = v.name.toLowerCase();
    const lang = v.lang.toLowerCase();
    let score = lang === 'de-de' ? 30 : 12;

    if (name.includes('natural') || name.includes('online') || name.includes('neural')) score += 45;
    if (name.includes('google') || name.includes('wavenet') || name.includes('enhanced') || name.includes('premium')) score += 32;
    if (name.includes('microsoft') || name.includes('siri') || name.includes('apple')) score += 16;
    if (!v.localService) score += 12;

    const genderHits = (prefersMale ? malePref : femalePref).some((tok) => name.includes(tok));
    if (genderHits) score += 22;

    const idx = charTokens.findIndex((tok) => name.includes(tok));
    if (idx !== -1) score += 24 - idx * 4;

    if (score > bestScore) {
      bestScore = score;
      best = v;
    }
  }

  return best;
}

export type CompanionFormFactor = 'tablet' | 'phone' | 'watch';

export class CompanionAnchorRegistry {
  private anchors = new Map<string, HTMLElement>();

  register(anchorId: string, el: HTMLElement | null) {
    if (el) {
      this.anchors.set(anchorId, el);
    } else {
      this.anchors.delete(anchorId);
    }
  }

  scrollToAnchor(anchorId: string) {
    const el = this.anchors.get(anchorId);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const outOfView = rect.top < 115 || rect.bottom > window.innerHeight - 135;
    if (outOfView) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  getNormalizedCenter(anchorId: string, containerRect: DOMRect): { x: number; y: number } | null {
    const el = this.anchors.get(anchorId);
    if (!el || containerRect.width <= 0 || containerRect.height <= 0) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return null;
    const targetOffsetY = rect.height > 260 ? Math.min(rect.height / 2, 88) : rect.height / 2;
    return {
      x: Math.max(0.06, Math.min(0.94, (rect.left + rect.width / 2 - containerRect.left) / containerRect.width)),
      y: Math.max(0.08, Math.min(0.88, (rect.top + targetOffsetY - containerRect.top) / containerRect.height)),
    };
  }
}

export interface CompanionControllerHandle {
  state: CompanionOverlayState;
  isSpeaking: boolean;
  isLoadingVoice: boolean;
  voiceError: string | null;
  anchorRegistry: CompanionAnchorRegistry;
  showPopup: (characterId?: string, customSpeech?: string) => void;
  switchCharacter: (characterId: string, customSpeech?: string) => void;
  walkToAnchor: (characterId: string, anchorId: string, speechText: string) => void;
  walkToPoint: (target: { x: number; y: number }, speechText?: string, characterId?: string) => void;
  startTour: (steps?: CompanionGuideStep[]) => void;
  nextTourStep: () => void;
  stopTour: () => void;
  toggleFreeRoam: () => void;
  toggleMute: () => void;
  toggleControlPanel: () => void;
  closeControlPanel: () => void;
  setVisible: (visible: boolean) => void;
  setVolume: (volume: number) => void;
  replaySpeech: () => void;
  clearVoiceError: () => void;
  markWalkArrived: () => void;
}

export function useCompanionController(
  initialCharacterId = 'cone',
  initialSpeech?: string
): CompanionControllerHandle {
  const anchorRegistry = useMemo(() => new CompanionAnchorRegistry(), []);
  const initialChar = characterById(initialCharacterId);

  const [state, setState] = useState<CompanionOverlayState>(() => ({
    isVisible: true,
    activeCharacterId: initialChar.id,
    phase: CompanionPhase.POPUP_IDLE,
    startNormalized: { x: 0.16, y: 0.78 },
    targetAnchorId: null,
    manualTargetNormalized: null,
    speechText: initialSpeech || initialChar.voiceProfile.introLine,
    isMuted: false,
    isSpeaking: false,
    isFreeRoamActive: false,
    showControlPanel: false,
    stepQueue: [],
    stepIndex: 0,
    actionNonce: 0,
  }));

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoadingVoice, setIsLoadingVoice] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const speakTokenRef = useRef(0);
  const volumeRef = useRef(0.85);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      const list = synth.getVoices();
      if (list.length > 0) voicesRef.current = list;
    };
    loadVoices();
    synth.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

  const setVolume = useCallback((nextVolume: number) => {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(nextVolume) ? nextVolume : 0.85));
    volumeRef.current = clamped;
    if (currentAudioRef.current) {
      currentAudioRef.current.volume = clamped;
    }
  }, []);

  const stopAudio = useCallback(() => {
    speakTokenRef.current += 1;
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.src = '';
      currentAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsLoadingVoice(false);
    setIsSpeaking(false);
  }, []);

  useEffect(() => stopAudio, [stopAudio]);

  const speakWithProfile = useCallback(
    async (text: string, character: CharacterProfile, isMuted: boolean) => {
      if (!text.trim()) return;
      if (isMuted) {
        stopAudio();
        return;
      }

      stopAudio();
      const token = ++speakTokenRef.current;
      setVoiceError(null);
      const spokenText = formatSpeechText(text);
      const cacheKey = `${character.voiceProfile.geminiVoiceName}|${character.id}|${spokenText}`;

      const playDataUrl = (dataUrl: string) =>
        new Promise<void>((resolve, reject) => {
          const audio = new Audio(dataUrl);
          audio.volume = volumeRef.current;
          currentAudioRef.current = audio;
          audio.onended = () => {
            if (currentAudioRef.current === audio) currentAudioRef.current = null;
            resolve();
          };
          audio.onerror = () => reject(new Error('Audio-Wiedergabe fehlgeschlagen'));
          audio.play().catch(reject);
        });

      const speakFallbackWeb = () => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
        const synth = window.speechSynthesis;
        const voices = voicesRef.current.length > 0 ? voicesRef.current : synth.getVoices();
        const chosenVoice = pickGermanVoice(character.id, voices);

        const utter = new SpeechSynthesisUtterance(spokenText);
        if (chosenVoice) {
          utter.voice = chosenVoice;
          utter.lang = chosenVoice.lang;
        } else {
          utter.lang = 'de-DE';
        }
        // Keep Web Speech pitch & rate in a natural range so browser voices never sound robotic
        utter.pitch = Math.max(0.85, Math.min(1.18, character.voiceProfile.pitch));
        utter.rate = Math.max(0.92, Math.min(1.08, character.voiceProfile.speechRate));
        utter.volume = volumeRef.current;
        utter.onstart = () => {
          if (speakTokenRef.current === token) setIsSpeaking(true);
        };
        utter.onend = () => {
          if (speakTokenRef.current === token) setIsSpeaking(false);
        };
        utter.onerror = () => {
          if (speakTokenRef.current === token) setIsSpeaking(false);
        };
        synth.speak(utter);
      };

      try {
        let dataUrl = audioCacheRef.current.get(cacheKey);
        if (!dataUrl) {
          setIsLoadingVoice(true);
          const { audioBase64, mimeType } = await synthesizeSpeech(
            spokenText,
            character.voiceProfile.geminiVoiceName,
            character.voiceProfile.speakingStyleHint
          );
          if (speakTokenRef.current !== token) return;
          dataUrl = `data:${mimeType};base64,${audioBase64}`;
          audioCacheRef.current.set(cacheKey, dataUrl);
        }
        setIsLoadingVoice(false);
        setIsSpeaking(true);
        await playDataUrl(dataUrl);
        if (speakTokenRef.current === token) setIsSpeaking(false);
      } catch {
        if (speakTokenRef.current !== token) return;
        setIsLoadingVoice(false);
        speakFallbackWeb();
      }
    },
    [stopAudio]
  );

  const showPopup = useCallback(
    (characterId?: string, customSpeech?: string) => {
      const char = characterById(characterId || state.activeCharacterId);
      const speech = customSpeech || char.voiceProfile.introLine;
      stopAudio();
      setState((prev) => ({
        ...prev,
        isVisible: true,
        activeCharacterId: char.id,
        phase: CompanionPhase.POPUP_IDLE,
        startNormalized: { x: 0.16, y: 0.78 },
        targetAnchorId: null,
        manualTargetNormalized: null,
        speechText: speech,
        isFreeRoamActive: false,
        stepQueue: [],
        stepIndex: 0,
        actionNonce: prev.actionNonce + 1,
      }));
      void speakWithProfile(speech, char, state.isMuted);
    },
    [state.activeCharacterId, state.isMuted, speakWithProfile, stopAudio]
  );

  const switchCharacter = useCallback(
    (characterId: string, customSpeech?: string) => {
      const char = characterById(characterId);
      const speech = customSpeech || char.voiceProfile.introLine;
      stopAudio();
      setState((prev) => ({
        ...prev,
        isVisible: true,
        activeCharacterId: char.id,
        speechText: speech,
        actionNonce: prev.actionNonce + 1,
      }));
      void speakWithProfile(speech, char, state.isMuted);
    },
    [state.isMuted, speakWithProfile, stopAudio]
  );

  const walkToAnchor = useCallback(
    (characterId: string, anchorId: string, speechText: string) => {
      const char = characterById(characterId);
      stopAudio();
      setState((prev) => ({
        ...prev,
        isVisible: true,
        activeCharacterId: char.id,
        phase: CompanionPhase.WALKING,
        startNormalized: { x: 0.14, y: 0.78 },
        targetAnchorId: anchorId,
        manualTargetNormalized: null,
        speechText,
        isFreeRoamActive: false,
        stepQueue: [],
        stepIndex: 0,
        actionNonce: prev.actionNonce + 1,
      }));
    },
    [stopAudio]
  );

  const walkToPoint = useCallback(
    (target: { x: number; y: number }, speechText?: string, characterId?: string) => {
      const char = characterById(characterId || state.activeCharacterId);
      const line =
        speechText ||
        char.voiceProfile.roamLines[Math.floor(Math.random() * char.voiceProfile.roamLines.length)] ||
        char.voiceProfile.introLine;
      stopAudio();
      setState((prev) => ({
        ...prev,
        isVisible: true,
        activeCharacterId: char.id,
        phase: CompanionPhase.WALKING,
        targetAnchorId: null,
        manualTargetNormalized: {
          x: Math.max(0.08, Math.min(0.92, target.x)),
          y: Math.max(0.08, Math.min(0.84, target.y)),
        },
        speechText: line,
        stepQueue: [],
        stepIndex: 0,
        actionNonce: prev.actionNonce + 1,
      }));
    },
    [state.activeCharacterId, stopAudio]
  );

  const startTour = useCallback(
    (steps: CompanionGuideStep[] = defaultAppTourSteps) => {
      if (steps.length === 0) return;
      const first = steps[0];
      const char = characterById(first.characterId);
      stopAudio();
      setState((prev) => ({
        ...prev,
        isVisible: true,
        activeCharacterId: char.id,
        phase: CompanionPhase.WALKING,
        startNormalized: first.startNormalized,
        targetAnchorId: first.targetAnchorId,
        manualTargetNormalized: null,
        speechText: first.customSpeechText || char.voiceProfile.exitLine,
        isFreeRoamActive: false,
        showControlPanel: false,
        stepQueue: steps,
        stepIndex: 0,
        actionNonce: prev.actionNonce + 1,
      }));
    },
    [stopAudio]
  );

  const nextTourStep = useCallback(() => {
    setState((prev) => {
      if (prev.stepQueue.length === 0) {
        const char = characterById(prev.activeCharacterId);
        return {
          ...prev,
          phase: CompanionPhase.WALKING,
          targetAnchorId: 'control_center',
          manualTargetNormalized: null,
          speechText: char.voiceProfile.exitLine,
          actionNonce: prev.actionNonce + 1,
        };
      }
      const nextIdx = (prev.stepIndex + 1) % prev.stepQueue.length;
      const step = prev.stepQueue[nextIdx];
      const char = characterById(step.characterId);
      stopAudio();
      return {
        ...prev,
        isVisible: true,
        activeCharacterId: char.id,
        phase: CompanionPhase.WALKING,
        startNormalized: step.startNormalized,
        targetAnchorId: step.targetAnchorId,
        manualTargetNormalized: null,
        speechText: step.customSpeechText || char.voiceProfile.exitLine,
        stepIndex: nextIdx,
        actionNonce: prev.actionNonce + 1,
      };
    });
  }, [stopAudio]);

  const stopTour = useCallback(() => {
    stopAudio();
    setState((prev) => ({
      ...prev,
      stepQueue: [],
      stepIndex: 0,
      phase: CompanionPhase.POPUP_IDLE,
      targetAnchorId: null,
    }));
  }, [stopAudio]);

  const markWalkArrived = useCallback(() => {
    setState((prev) => {
      if (prev.phase !== CompanionPhase.WALKING) return prev;
      const char = characterById(prev.activeCharacterId);
      void speakWithProfile(prev.speechText, char, prev.isMuted);
      return {
        ...prev,
        phase: prev.isFreeRoamActive ? CompanionPhase.FREE_ROAM : CompanionPhase.POINTING_AND_SPEAKING,
      };
    });
  }, [speakWithProfile]);

  const replaySpeech = useCallback(() => {
    const char = characterById(state.activeCharacterId);
    void speakWithProfile(state.speechText, char, state.isMuted);
  }, [state.activeCharacterId, state.isMuted, state.speechText, speakWithProfile]);

  const toggleFreeRoam = useCallback(() => {
    stopAudio();
    setState((prev) => {
      const next = !prev.isFreeRoamActive;
      return {
        ...prev,
        isVisible: true,
        isFreeRoamActive: next,
        phase: next ? CompanionPhase.FREE_ROAM : CompanionPhase.POPUP_IDLE,
        targetAnchorId: next ? null : prev.targetAnchorId,
        stepQueue: [],
        stepIndex: 0,
      };
    });
  }, [stopAudio]);

  const toggleMute = useCallback(() => {
    setState((prev) => {
      const nextMuted = !prev.isMuted;
      if (nextMuted) {
        stopAudio();
      } else {
        const char = characterById(prev.activeCharacterId);
        void speakWithProfile(prev.speechText, char, false);
      }
      return { ...prev, isMuted: nextMuted };
    });
  }, [speakWithProfile, stopAudio]);

  const toggleControlPanel = useCallback(() => {
    setState((prev) => ({ ...prev, showControlPanel: !prev.showControlPanel }));
  }, []);

  const closeControlPanel = useCallback(() => {
    setState((prev) => ({ ...prev, showControlPanel: false }));
  }, []);

  const setVisible = useCallback(
    (visible: boolean) => {
      if (!visible) stopAudio();
      setState((prev) => ({
        ...prev,
        isVisible: visible,
        showControlPanel: false,
        phase: visible ? CompanionPhase.POPUP_IDLE : CompanionPhase.HIDDEN,
        isFreeRoamActive: visible ? prev.isFreeRoamActive : false,
      }));
    },
    [stopAudio]
  );

  return {
    state,
    isSpeaking,
    isLoadingVoice,
    voiceError,
    anchorRegistry,
    showPopup,
    switchCharacter,
    walkToAnchor,
    walkToPoint,
    startTour,
    nextTourStep,
    stopTour,
    toggleFreeRoam,
    toggleMute,
    toggleControlPanel,
    closeControlPanel,
    setVisible,
    setVolume,
    replaySpeech,
    clearVoiceError: () => setVoiceError(null),
    markWalkArrived,
  };
}

export interface ExternalTutorialControls {
  active: boolean;
  stepIndex: number;
  totalSteps: number;
  title?: string;
  onNext: () => void;
  onPrev: () => void;
  onStop: () => void;
}

interface CompanionOverlayProps {
  controller: CompanionControllerHandle;
  formFactor?: CompanionFormFactor;
  containerClassName?: string;
  summonLabel?: string;
  allowedCharacterIds?: string[];
  volume?: number;
  externalTour?: ExternalTutorialControls;
  onStartAreaTour?: () => void;
  onStartFullTutorial?: () => void;
}

export const CompanionOverlay: React.FC<CompanionOverlayProps> = ({
  controller,
  formFactor = 'tablet',
  containerClassName = 'fixed inset-0 pointer-events-none z-40',
  summonLabel = 'Crew-Guide',
  allowedCharacterIds,
  volume,
  externalTour,
  onStartAreaTour,
  onStartFullTutorial,
}) => {
  const { state, isSpeaking, isLoadingVoice, anchorRegistry, markWalkArrived, setVolume } = controller;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [boxSize, setBoxSize] = useState({ width: 1024, height: 700 });

  const [pos, setPos] = useState({ x: 0.16, y: 0.78 });
  const [facingRight, setFacingRight] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (typeof volume === 'number') {
      setVolume(volume);
    }
  }, [setVolume, volume]);

  const visibleRoster = useMemo(
    () =>
      allowedCharacterIds && allowedCharacterIds.length > 0
        ? CompanionCatalog.filter((c) => allowedCharacterIds.includes(c.id))
        : CompanionCatalog,
    [allowedCharacterIds]
  );

  const activeChar = visibleRoster.find((c) => c.id === state.activeCharacterId) ?? visibleRoster[0] ?? characterById(state.activeCharacterId);

  const areaTourSteps = useMemo(() => {
    if (!allowedCharacterIds || allowedCharacterIds.length === 0) return defaultAppTourSteps;
    const filtered = defaultAppTourSteps.filter((step) => allowedCharacterIds.includes(step.characterId));
    if (filtered.length > 0) return filtered;
    return [
      {
        stepId: `area_guide_${activeChar.id}`,
        characterId: activeChar.id,
        targetAnchorId: 'control_center',
        startNormalized: { x: 0.16, y: 0.78 },
        customSpeechText: activeChar.voiceProfile.exitLine,
      },
    ];
  }, [activeChar.id, activeChar.voiceProfile.exitLine, allowedCharacterIds]);

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setBoxSize({ width: rect.width || 1024, height: rect.height || 700 });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const posRef = useRef(pos);
  useEffect(() => {
    posRef.current = pos;
  }, [pos]);

  const [targetNormalized, setTargetNormalized] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (state.manualTargetNormalized) {
      setTargetNormalized(state.manualTargetNormalized);
      return;
    }
    if (!state.targetAnchorId) {
      setTargetNormalized(null);
      return;
    }

    const anchorId = state.targetAnchorId;
    if (formFactor !== 'watch') {
      anchorRegistry.scrollToAnchor(anchorId);
    }

    const measure = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setBoxSize({ width: rect.width || 1024, height: rect.height || 700 });
      const center = anchorRegistry.getNormalizedCenter(anchorId, rect);
      if (center) {
        setTargetNormalized(center);
      }
    };

    measure();
    const t1 = window.setTimeout(measure, 120);
    const t2 = window.setTimeout(measure, 340);
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [anchorRegistry, formFactor, state.actionNonce, state.manualTargetNormalized, state.targetAnchorId]);

  const standSpot = useMemo(() => {
    if (!targetNormalized) return null;
    const isWatch = formFactor === 'watch';
    const xOff = isWatch ? 0.18 : 0.13;
    const yOff = isWatch ? 0.2 : 0.14;
    const standX =
      targetNormalized.x > 0.55
        ? Math.max(0.12, targetNormalized.x - xOff)
        : Math.min(0.88, targetNormalized.x + xOff);
    const standY =
      targetNormalized.y > 0.68
        ? Math.max(0.14, targetNormalized.y - yOff)
        : Math.min(0.84, targetNormalized.y + yOff);
    return { x: standX, y: standY };
  }, [formFactor, targetNormalized]);

  const targetX = targetNormalized?.x ?? standSpot?.x ?? 0.5;
  const hasStandSpot = Boolean(standSpot);

  // Smooth Framer Motion glide to target element
  useEffect(() => {
    if (state.phase === CompanionPhase.WALKING && standSpot) {
      setFacingRight(targetX >= posRef.current.x);
      setPos(standSpot);
    }
  }, [standSpot, state.actionNonce, state.phase, targetX]);

  // Transition to pointing & speaking once the Framer Motion spring glide settles near the element
  useEffect(() => {
    if (state.phase !== CompanionPhase.WALKING || !hasStandSpot) return;
    const timer = window.setTimeout(() => {
      markWalkArrived();
    }, 740);
    return () => window.clearTimeout(timer);
  }, [hasStandSpot, markWalkArrived, state.actionNonce, state.phase]);

  // Turn gently toward the target element when arriving to point and explain
  useEffect(() => {
    if (state.phase === CompanionPhase.POINTING_AND_SPEAKING && targetNormalized) {
      setFacingRight(targetNormalized.x >= posRef.current.x);
    }
  }, [state.phase, targetNormalized]);

  const isWatch = formFactor === 'watch';
  const spritePx = isWatch ? 72 : formFactor === 'phone' ? 112 : 132;
  const centerX = pos.x * boxSize.width;
  const centerY = pos.y * boxSize.height;
  const depthFraction = Math.max(0, Math.min(1, pos.y));
  const depthScale = 0.78 + depthFraction * 0.32;
  const isWalking = state.phase === CompanionPhase.WALKING;
  const isPointing = state.phase === CompanionPhase.POINTING_AND_SPEAKING && Boolean(targetNormalized);
  const pointDir = targetNormalized ? (targetNormalized.x >= pos.x ? 1 : -1) : facingRight ? 1 : -1;

  const targetPx = targetNormalized
    ? { x: targetNormalized.x * boxSize.width, y: targetNormalized.y * boxSize.height }
    : null;

  const shoulderPx = {
    x: centerX + (targetPx && targetPx.x < centerX ? -spritePx * 0.14 : spritePx * 0.14) * depthScale,
    y: centerY - spritePx * 0.18 * depthScale,
  };

  if (!state.isVisible) {
    return (
      <div ref={containerRef} className={containerClassName}>
        <div className={`pointer-events-auto absolute ${isWatch ? 'bottom-3 right-3' : 'bottom-20 right-4'}`}>
          <button
            type="button"
            onClick={() => controller.showPopup()}
            className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-xl backdrop-blur-md transition hover:scale-105 cursor-pointer"
            style={{
              backgroundColor: 'rgba(19, 19, 31, 0.92)',
              borderColor: activeChar.accentColor,
              color: '#F6F7FB',
            }}
          >
            <img src={activeChar.imageSrc} alt={activeChar.name} className="h-5 w-5 rounded-full object-cover" />
            <span>{summonLabel}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={containerClassName}
      onClick={
        state.isFreeRoamActive
          ? (e) => {
              if (!containerRef.current) return;
              const rect = containerRef.current.getBoundingClientRect();
              const nx = (e.clientX - rect.left) / rect.width;
              const ny = (e.clientY - rect.top) / rect.height;
              controller.walkToPoint({ x: nx, y: ny });
            }
          : undefined
      }
      style={{ pointerEvents: state.isFreeRoamActive ? 'auto' : 'none' }}
    >
      {/* Highlight reticle + Pointing Laser/Arm SVG */}
      {(isPointing || isWalking) && targetPx && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <motion.circle
            cx={targetPx.x}
            cy={targetPx.y}
            r={isWatch ? 20 : 30}
            fill={`${activeChar.accentColor}22`}
            stroke={activeChar.accentColor}
            strokeWidth={isWatch ? 2 : 3}
            animate={{ scale: [0.94, 1.12, 0.94], opacity: [0.75, 1, 0.75] }}
            transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
          />
          {isPointing && (
            <>
              <motion.line
                x1={shoulderPx.x}
                y1={shoulderPx.y}
                x2={targetPx.x}
                y2={targetPx.y}
                stroke={activeChar.accentColor}
                strokeWidth={2.5}
                strokeDasharray="6 4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.45 }}
                transition={{ duration: 0.25 }}
              />
              <motion.line
                x1={shoulderPx.x}
                y1={shoulderPx.y}
                x2={shoulderPx.x + (targetPx.x - shoulderPx.x) * 0.55}
                y2={shoulderPx.y + (targetPx.y - shoulderPx.y) * 0.55}
                stroke={activeChar.accentColor}
                strokeWidth={isWatch ? 5 : 8}
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 180, damping: 18 }}
              />
              <motion.circle
                cx={shoulderPx.x + (targetPx.x - shoulderPx.x) * 0.55}
                cy={shoulderPx.y + (targetPx.y - shoulderPx.y) * 0.55}
                r={isWatch ? 5 : 7}
                fill="#F6F7FB"
                stroke={activeChar.accentColor}
                strokeWidth={2}
                initial={{ scale: 0 }}
                animate={{ scale: [0.95, 1.15, 0.95] }}
                transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
              />
            </>
          )}
        </svg>
      )}

      {/* Framer Motion 3D Gliding & Pointing Character Sprite */}
      <motion.div
        className="pointer-events-auto absolute select-none cursor-grab active:cursor-grabbing"
        style={{
          width: spritePx,
          height: spritePx,
          transformPerspective: 720,
        }}
        animate={{
          left: centerX - spritePx / 2,
          top: centerY - spritePx / 2,
          scale: depthScale * (isSpeaking ? 1.05 : 1),
          rotateY: isPointing ? pointDir * 22 : isWalking ? pointDir * 12 : isSpeaking ? pointDir * 6 : 0,
          rotateZ: isPointing ? pointDir * 6 : isWalking ? -pointDir * 5 : 0,
        }}
        transition={
          isDragging
            ? { duration: 0 }
            : {
                left: { type: 'spring', stiffness: 72, damping: 16, mass: 0.92 },
                top: { type: 'spring', stiffness: 72, damping: 16, mass: 0.92 },
                rotateY: { type: 'spring', stiffness: 120, damping: 14 },
                rotateZ: { type: 'spring', stiffness: 120, damping: 14 },
                scale: { type: 'spring', stiffness: 210, damping: 18 },
              }
        }
        onPointerDown={(e) => {
          e.stopPropagation();
          setIsDragging(true);
          const startClient = { x: e.clientX, y: e.clientY };
          const startPos = { ...pos };
          const onMove = (moveEvt: PointerEvent) => {
            const dx = (moveEvt.clientX - startClient.x) / Math.max(1, boxSize.width);
            const dy = (moveEvt.clientY - startClient.y) / Math.max(1, boxSize.height);
            if (Math.abs(dx) > 0.005) setFacingRight(dx >= 0);
            setPos({
              x: Math.max(0.08, Math.min(0.92, startPos.x + dx)),
              y: Math.max(0.08, Math.min(0.86, startPos.y + dy)),
            });
          };
          const onUp = () => {
            setIsDragging(false);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        }}
        onClick={(e) => {
          e.stopPropagation();
          controller.toggleControlPanel();
        }}
      >
        <motion.div
          className="h-full w-full relative flex items-center justify-center"
          animate={{
            y: isWalking ? [0, -10, 0] : [0, -6, 0],
            rotateZ: isPointing ? [0, pointDir * 2.5, 0] : 0,
          }}
          transition={{
            repeat: Infinity,
            duration: isWalking ? 0.55 : 2.6,
            ease: 'easeInOut',
          }}
        >
          <div
            className="absolute bottom-0 h-4 w-3/4 rounded-full blur-sm"
            style={{
              background: `radial-gradient(circle, rgba(7,7,13,0.75) 0%, ${activeChar.accentColor}44 60%, transparent 100%)`,
            }}
          />
          <motion.img
            src={activeChar.imageSrc}
            alt={activeChar.name}
            draggable={false}
            className="h-full w-full object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)]"
            animate={{ scaleX: facingRight ? 1 : -1 }}
            transition={{ type: 'spring', stiffness: 180, damping: 18 }}
          />
        </motion.div>
      </motion.div>

      {/* Speech Bubble */}
      <AnimatePresence mode="wait">
        {state.speechText && (
          <motion.div
            key={`${activeChar.id}-${state.actionNonce}`}
            className="pointer-events-auto absolute rounded-2xl border backdrop-blur-xl shadow-2xl"
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              left: Math.max(10, Math.min(boxSize.width - (isWatch ? 215 : 320), centerX - (isWatch ? 100 : 145))),
              top: Math.max(
                isWatch ? 8 : 74,
                Math.min(
                  boxSize.height - (isWatch ? 132 : 196),
                  pos.y > 0.45
                    ? centerY - spritePx * 0.55 - (isWatch ? 115 : 142)
                    : centerY + spritePx * 0.55
                )
              ),
            }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            transition={{
              opacity: { duration: 0.18 },
              y: { type: 'spring', stiffness: 240, damping: 22 },
              scale: { type: 'spring', stiffness: 240, damping: 22 },
              left: { type: 'spring', stiffness: 90, damping: 18 },
              top: { type: 'spring', stiffness: 90, damping: 18 },
            }}
            style={{
              width: isWatch ? 205 : 310,
              backgroundColor: 'rgba(22, 22, 34, 0.95)',
              borderColor: activeChar.accentColor,
              padding: isWatch ? '8px 10px' : '10px 14px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: activeChar.accentColor }} />
              <span className="text-[11px] font-bold truncate" style={{ color: activeChar.accentColor }}>
                {externalTour?.active
                  ? `${activeChar.name} · ${externalTour.stepIndex + 1}/${externalTour.totalSteps}`
                  : state.stepQueue.length > 0
                    ? `${activeChar.name} · ${state.stepIndex + 1}/${state.stepQueue.length}`
                    : `${activeChar.name} (${activeChar.crewAlias})`}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {isLoadingVoice && !state.isMuted && <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" />}
              {isSpeaking && !state.isMuted && (
                <div className="flex items-end gap-0.5 h-3">
                  {[0.5, 1, 0.7, 0.9].map((s, idx) => (
                    <span
                      key={idx}
                      className="w-0.5 rounded-full"
                      style={{
                        height: `${Math.round(s * 12)}px`,
                        backgroundColor: activeChar.accentColor,
                        animation: `skoolz-voice-bar 0.45s ease-in-out ${idx * 0.08}s infinite`,
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {externalTour?.active && externalTour.title && (
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-300 mb-0.5 truncate">
              {externalTour.title}
            </div>
          )}

          <p className={`text-slate-100 leading-snug ${isWatch ? 'text-[11px]' : 'text-xs'}`}>{state.speechText}</p>

          <div className="mt-2 flex items-center justify-between gap-1">
            {externalTour?.active ? (
              <div className="flex items-center gap-1">
                {externalTour.stepIndex > 0 && (
                  <button
                    type="button"
                    onClick={externalTour.onPrev}
                    className="inline-flex items-center gap-0.5 rounded-full border border-white/20 px-2 py-1 text-[11px] font-semibold text-slate-100 hover:bg-white/10 cursor-pointer"
                    title="Vorheriger Schritt"
                  >
                    <ArrowLeft className="h-3 w-3" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={externalTour.onNext}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-slate-950 cursor-pointer"
                  style={{ backgroundColor: activeChar.accentColor }}
                >
                  <span>
                    {externalTour.stepIndex >= externalTour.totalSteps - 1 ? 'Fertig' : 'Weiter'}
                  </span>
                  <ArrowRight className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={externalTour.onStop}
                  className="p-1 text-slate-400 hover:text-white cursor-pointer"
                  title="Tutorial beenden"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : state.stepQueue.length > 0 ? (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => controller.nextTourStep()}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-slate-950 cursor-pointer"
                  style={{ backgroundColor: activeChar.accentColor }}
                >
                  <span>Weiter</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => controller.stopTour()}
                  className="p-1 text-slate-400 hover:text-white cursor-pointer"
                  title="Tour beenden"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <span className="text-[10px] text-slate-400 truncate">{activeChar.assignedArea}</span>
            )}

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => controller.replaySpeech()}
                className="p-1 rounded-full hover:bg-white/10 cursor-pointer"
                style={{ color: activeChar.accentColor }}
                title="Nochmal sprechen"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => controller.toggleMute()}
                className="p-1 rounded-full hover:bg-white/10 text-slate-200 cursor-pointer"
                title={state.isMuted ? 'Stimme aktivieren' : 'Stumm schalten'}
              >
                {state.isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Compact Dock / Control Panel */}
      <div
        className={`pointer-events-auto absolute ${isWatch ? 'bottom-1.5 right-1.5' : 'bottom-20 right-4'} flex flex-col items-end gap-2`}
        onClick={(e) => e.stopPropagation()}
      >
        <AnimatePresence>
          {state.showControlPanel && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="w-72 rounded-2xl border p-3 shadow-2xl backdrop-blur-xl space-y-2.5"
              style={{
                backgroundColor: 'rgba(18, 18, 30, 0.96)',
                borderColor: activeChar.accentColor,
              }}
            >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Crew-Steuerung · {activeChar.crewAlias}</span>
              <button
                type="button"
                onClick={() => controller.closeControlPanel()}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {visibleRoster.length > 1 ? (
              <div className="grid grid-cols-2 gap-1.5">
                {visibleRoster.map((c) => {
                  const selected = c.id === activeChar.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => controller.switchCharacter(c.id)}
                      className="flex flex-col items-center rounded-xl border p-1.5 text-[10px] transition cursor-pointer"
                      style={{
                        borderColor: selected ? c.accentColor : 'rgba(255,255,255,0.12)',
                        backgroundColor: selected ? `${c.accentColor}22` : 'rgba(255,255,255,0.03)',
                        color: '#F6F7FB',
                      }}
                    >
                      <img src={c.imageSrc} alt={c.name} className="h-8 w-8 object-contain" />
                      <span className="font-semibold truncate w-full text-center mt-0.5">{c.name}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div
                className="flex items-center gap-2.5 rounded-xl border p-2 text-xs"
                style={{ borderColor: `${activeChar.accentColor}55`, backgroundColor: `${activeChar.accentColor}16` }}
              >
                <img src={activeChar.imageSrc} alt={activeChar.name} className="h-9 w-9 object-contain shrink-0" />
                <div className="min-w-0">
                  <div className="font-bold text-white truncate">{activeChar.name}</div>
                  <div className="text-[11px] truncate" style={{ color: activeChar.accentColor }}>
                    Nur für: {activeChar.assignedArea}
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-1.5 pt-1">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    controller.closeControlPanel();
                    if (onStartAreaTour) {
                      onStartAreaTour();
                    } else {
                      controller.startTour(areaTourSteps);
                    }
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-950 cursor-pointer"
                  style={{ backgroundColor: activeChar.accentColor }}
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Bereich-Guide</span>
                </button>
                <button
                  type="button"
                  onClick={() => controller.toggleFreeRoam()}
                  className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  style={{
                    borderColor: state.isFreeRoamActive ? activeChar.accentColor : 'rgba(255,255,255,0.2)',
                    backgroundColor: state.isFreeRoamActive ? `${activeChar.accentColor}26` : 'transparent',
                  }}
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>{state.isFreeRoamActive ? 'Laufen aktiv' : 'Frei laufen'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => controller.setVisible(false)}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/15 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                </button>
              </div>
              {onStartFullTutorial && (
                <button
                  type="button"
                  onClick={() => {
                    controller.closeControlPanel();
                    onStartFullTutorial();
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
                >
                  <Play className="h-3 w-3" style={{ color: activeChar.accentColor }} />
                  <span>Komplettes Crew-Tutorial starten</span>
                </button>
              )}
            </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-1.5">
          {!isWatch && (
            <button
              type="button"
              onClick={() => (onStartAreaTour ? onStartAreaTour() : controller.startTour(areaTourSteps))}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#13131F]/90 px-2.5 py-1 text-[11px] font-semibold text-slate-100 backdrop-blur-md hover:border-cyan-400 cursor-pointer"
            >
              <Sparkles className="h-3 w-3" style={{ color: activeChar.accentColor }} />
              <span>Guide</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => controller.toggleControlPanel()}
            className="inline-flex items-center gap-1.5 rounded-full border bg-[#13131F]/90 px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg backdrop-blur-md cursor-pointer"
            style={{ borderColor: activeChar.accentColor }}
          >
            <img src={activeChar.imageSrc} alt={activeChar.name} className="h-4 w-4 rounded-full object-contain" />
            <span>{activeChar.name}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
