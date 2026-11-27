/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DeliveredQuizInfo,
  GameCanvas,
  MathQuizResolution,
} from './components/GameCanvas';
import { GameHud, MinimapSnapshot } from './components/GameHud';
import { GarageShopModal } from './components/GarageShopModal';
import {
  ActiveMathQuiz,
  MathQuizModal,
  MathQuizSolvedResult,
} from './components/MathQuizModal';
import { QuestsRulesModal } from './components/QuestsRulesModal';
import { StatusModal } from './components/StatusModal';
import { TitleOverlay } from './components/TitleOverlay';
import { pokoAudio } from './game/audio';
import { generateStackedMathProblem } from './game/mathQuiz';
import { MAX_LEVEL, getLevelConfig } from './game/proceduralCity';
import {
  SpinWheelSlice,
  VEHICLE_SPECS,
  claimQuest,
  executeLuckySpin,
  incrementQuestProgress,
  loadProgression,
  purchaseOrSelectPaint,
  purchaseOrSelectTopper,
  purchaseOrSelectVehicle,
  purchaseOrSelectWheel,
  purchaseShopConsumable,
  purchaseUpgrade,
  saveProgression,
} from './game/progression';
import {
  GamePhase,
  HudState,
  OutcomeKind,
  PaintId,
  ParcelKind,
  PlayerProgression,
  QuestKind,
  RunSnapshot,
  ShopItemId,
  ShopUpgradeId,
  TopperId,
  VehicleId,
  WheelStyleId,
} from './game/types';

function readInitialPhase(): GamePhase {
  if (typeof window === 'undefined') return GamePhase.Title;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1' ? GamePhase.Playing : GamePhase.Title;
}

function readInitialLevel(): number {
  if (typeof window === 'undefined') return 1;
  const params = new URLSearchParams(window.location.search);
  const parsed = Number(params.get('level'));
  return Number.isFinite(parsed) && parsed >= 1
    ? Math.min(MAX_LEVEL, Math.floor(parsed))
    : 1;
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>(readInitialPhase);
  const [activeLevel, setActiveLevel] = useState<number>(readInitialLevel);
  const [progression, setProgression] =
    useState<PlayerProgression>(loadProgression);
  const [highestUnlockedLevel, setHighestUnlockedLevel] = useState<number>(() => {
    const savedProg = loadProgression();
    const maxStarLvl = Object.keys(savedProg.districtStars).reduce(
      (acc, k) => Math.max(acc, Number(k) + 1),
      1,
    );
    return Math.min(MAX_LEVEL, Math.max(1, readInitialLevel(), maxStarLvl));
  });
  const [runNonce, setRunNonce] = useState<number>(0);
  const [repairKitNonce, setRepairKitNonce] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(0);
  const [muted, setMuted] = useState<boolean>(false);
  const [snapshot, setSnapshot] = useState<RunSnapshot | null>(null);
  const [shopOpen, setShopOpen] = useState<boolean>(false);
  const [questsOpen, setQuestsOpen] = useState<boolean>(false);
  const [activeMathQuiz, setActiveMathQuiz] = useState<ActiveMathQuiz | null>(
    null,
  );
  const [mathQuizResolution, setMathQuizResolution] =
    useState<MathQuizResolution | null>(null);
  const quizResolutionNonceRef = useRef<number>(0);

  const minimapRef = useRef<MinimapSnapshot>({
    city: null,
    truckX: 0,
    truckZ: 0,
    truckYaw: Math.PI / 2,
    activeStopIndex: 1,
  });

  // Persist progression whenever wallet coins, quests, stars, or cosmetics update
  useEffect(() => {
    saveProgression(progression);
  }, [progression]);

  const initialCfg = getLevelConfig(activeLevel);
  const initialVehSpec =
    VEHICLE_SPECS[progression.selectedVehicle] ??
    VEHICLE_SPECS[VehicleId.ClassicVan];
  const initialMaxHp =
    initialVehSpec.maxHealth + (progression.upgrades.armor ?? 0);

  const [hud, setHud] = useState<HudState>({
    level: initialCfg.level,
    districtName: initialCfg.districtName,
    atmosphere: initialCfg.atmosphere,
    deliveredCount: 0,
    totalStops: initialCfg.stopCount,
    timeRemainingSec: initialCfg.timeLimitSec,
    score: 0,
    coins: progression.coins,
    bestScore: 0,
    combo: 0,
    comboTimer: 0,
    isFever: false,
    health: initialMaxHp,
    maxHealth: initialMaxHp,
    hasBumperShield: progression.nextFreeShield,
    greenWaveTimer: 0,
    nextStopIndex: 1,
    nextCustomerName: 'Maya',
    nextParcelLabel: 'Kaleng Teh Matcha',
    nextParcelKind: ParcelKind.Small,
    nextVipRole: 'none',
    thermalPct: 0,
    fragileIntact: true,
    nextStopAppearance: null,
    distanceToStopMeters: 24,
    bearingToStopRad: 0,
    canExpressToss: false,
    canBullseyeToss: false,
    needsBrakeForLarge: false,
    isWrongWay: false,
    wrongWayProgress: 0,
    ticketsCount: 0,
    boostReady: true,
    boostCharge: 1,
    isBoosting: false,
    isDrifting: false,
    speedKmh: 0,
    bannerEvent: null,
    countdownStage: null,
    rocketStartStatus: 'idle',
    demoActive: false,
    demoRemainingSec: 0,
  });

  // Pause simulation cleanly while Garage Shop, Quests, or Math Quiz modal is open
  const effectiveCanvasPhase =
    (shopOpen || questsOpen || Boolean(activeMathQuiz)) &&
    phase === GamePhase.Playing
      ? GamePhase.Paused
      : phase;

  // Mirror state machine to document.body.dataset.state & sync background music loop
  useEffect(() => {
    document.body.dataset.state = effectiveCanvasPhase;
    pokoAudio.setMusicPlaying(effectiveCanvasPhase === GamePhase.Playing);
  }, [effectiveCanvasPhase]);

  const startPlaying = useCallback((targetLevel?: number) => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setShopOpen(false);
    setQuestsOpen(false);
    setActiveMathQuiz(null);
    setMathQuizResolution(null);
    document.body.dataset.state = GamePhase.Playing;
    if (targetLevel !== undefined) {
      setActiveLevel(targetLevel);
    }
    setSnapshot(null);
    setRunNonce((n) => n + 1);
    setPhase(GamePhase.Playing);
    pokoAudio.playStartChime();
    pokoAudio.setMusicPlaying(true);
    const canvas = document.querySelector('canvas');
    if (canvas instanceof HTMLElement) {
      canvas.focus();
    }
  }, []);

  const handleRestart = useCallback(() => {
    startPlaying(activeLevel);
  }, [activeLevel, startPlaying]);

  const handleNextLevel = useCallback(() => {
    const cur = snapshot?.level ?? activeLevel;
    const nextLvl = Math.min(MAX_LEVEL, cur + 1);
    setHighestUnlockedLevel((prev) => Math.min(MAX_LEVEL, Math.max(prev, nextLvl)));
    startPlaying(nextLvl);
  }, [activeLevel, snapshot, startPlaying]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = pokoAudio.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handleAwardLiveCoins = useCallback((delta: number) => {
    if (delta <= 0) return;
    setProgression((prev) => ({
      ...prev,
      coins: prev.coins + delta,
    }));
  }, []);

  const handleQuestEvent = useCallback(
    (kind: QuestKind, amount: number = 1) => {
      setProgression((prev) => incrementQuestProgress(prev, kind, amount));
    },
    [],
  );

  const handleConsumeStartShield = useCallback(() => {
    setProgression((prev) =>
      prev.nextFreeShield ? { ...prev, nextFreeShield: false } : prev,
    );
  }, []);

  const handleConsumeExtraTime = useCallback(() => {
    setProgression((prev) =>
      prev.extraTimeCharges > 0
        ? { ...prev, extraTimeCharges: prev.extraTimeCharges - 1 }
        : prev,
    );
  }, []);

  const handleSelectOrBuyVehicle = useCallback((id: VehicleId) => {
    setProgression((prev) => purchaseOrSelectVehicle(prev, id).next);
  }, []);

  const handleSelectOrBuyTopper = useCallback((id: TopperId) => {
    setProgression((prev) => purchaseOrSelectTopper(prev, id).next);
  }, []);

  const handleSelectOrBuyPaint = useCallback((id: PaintId) => {
    setProgression((prev) => purchaseOrSelectPaint(prev, id).next);
  }, []);

  const handleSelectOrBuyWheel = useCallback((id: WheelStyleId) => {
    setProgression((prev) => purchaseOrSelectWheel(prev, id).next);
  }, []);

  const handleBuyUpgrade = useCallback((id: ShopUpgradeId) => {
    setProgression((prev) => purchaseUpgrade(prev, id).next);
  }, []);

  const handleBuyConsumable = useCallback(
    (id: ShopItemId) => {
      if (id === 'repair_kit') {
        const inShift =
          phase === GamePhase.Playing || phase === GamePhase.Paused;
        if (!inShift || hud.health >= hud.maxHealth) return;
        const res = purchaseShopConsumable(progression, id);
        if (res.success) {
          setProgression(res.next);
          setRepairKitNonce((n) => n + 1);
        }
        return;
      }
      setProgression((prev) => purchaseShopConsumable(prev, id).next);
    },
    [phase, hud.health, hud.maxHealth, progression],
  );

  const handleClaimQuest = useCallback((questId: string) => {
    setProgression((prev) => claimQuest(prev, questId));
  }, []);

  const handleSpinWheel = useCallback((): {
    slice: SpinWheelSlice | null;
    usedToken: boolean;
  } => {
    let spinOut: { slice: SpinWheelSlice | null; usedToken: boolean } = {
      slice: null,
      usedToken: false,
    };
    setProgression((prev) => {
      const res = executeLuckySpin(prev);
      spinOut = { slice: res.slice, usedToken: res.usedToken };
      return res.next;
    });
    return spinOut;
  }, []);

  const handleRunFinished = useCallback((snap: RunSnapshot) => {
    setSnapshot(snap);
    setBestScore((prev) => Math.max(prev, snap.score));
    setProgression((prev) => {
      const prevStars = prev.districtStars[snap.level] ?? 0;
      const nextStars = Math.max(prevStars, snap.starsEarned);
      return {
        ...prev,
        coins: prev.coins + snap.coinsEarned,
        spinTokens: prev.spinTokens + (snap.earnedSpinToken ? 1 : 0),
        districtStars:
          nextStars > prevStars
            ? { ...prev.districtStars, [snap.level]: nextStars }
            : prev.districtStars,
      };
    });
    if (snap.outcome === OutcomeKind.Victory) {
      setHighestUnlockedLevel((prev) =>
        Math.min(MAX_LEVEL, Math.max(prev, snap.level + 1)),
      );
    }
    setShopOpen(false);
    setQuestsOpen(false);
    setActiveMathQuiz(null);
    pokoAudio.setMusicPlaying(false);
    document.body.dataset.state = GamePhase.GameOver;
    setPhase(GamePhase.GameOver);
  }, []);

  const handleParcelDeliveredForQuiz = useCallback((info: DeliveredQuizInfo) => {
    const problem = generateStackedMathProblem(info.level, info.stopIndex);
    setShopOpen(false);
    setQuestsOpen(false);
    setActiveMathQuiz({
      problem,
      stopIndex: info.stopIndex,
      totalStops: info.totalStops,
      customerName: info.customerName,
      parcelLabel: info.parcelLabel,
    });
  }, []);

  const handleMathQuizSolved = useCallback(
    (res: MathQuizSolvedResult) => {
      const magnetMult = 1 + (progression.upgrades.coin_magnet ?? 0) * 0.15;
      const totalBonusCoins = Math.round(res.bonusCoins * magnetMult);
      if (totalBonusCoins > 0) {
        setProgression((prev) => ({
          ...prev,
          coins: prev.coins + totalBonusCoins,
        }));
      }
      setActiveMathQuiz(null);
      const nextNonce = ++quizResolutionNonceRef.current;
      setMathQuizResolution({
        nonce: nextNonce,
        bonusScore: res.bonusScore,
        bonusTimeSec: res.bonusTimeSec,
        bannerLabel: res.firstTry
          ? 'Jawaban Pertama Benar!'
          : 'Hitungan Benar!',
        bannerDetail: `+${res.bonusScore} poin · +${totalBonusCoins} Koin · +${res.bonusTimeSec}d`,
      });
      window.requestAnimationFrame(() => {
        const canvas = document.querySelector('canvas');
        if (canvas instanceof HTMLElement) {
          canvas.focus();
        }
      });
    },
    [progression.upgrades.coin_magnet],
  );

  // Global keyboard shortcuts for Title Start, Mute [M], Restart [R], Garage [G], Quests [J], and Modal Escape
  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (activeMathQuiz) return;

      if (e.code === 'Escape' && (shopOpen || questsOpen)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        pokoAudio.playUiClick();
        setShopOpen(false);
        setQuestsOpen(false);
        return;
      }

      if (
        phase === GamePhase.Title &&
        !shopOpen &&
        !questsOpen &&
        (e.code === 'Enter' || e.code === 'Space')
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
        startPlaying(activeLevel);
        return;
      }
      if (
        phase === GamePhase.GameOver &&
        !shopOpen &&
        !questsOpen &&
        (e.code === 'Enter' || e.code === 'Space')
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (snapshot?.outcome === OutcomeKind.Victory) {
          handleNextLevel();
        } else {
          handleRestart();
        }
        return;
      }
      if (e.code === 'KeyM') {
        handleToggleMute();
      } else if (
        e.code === 'KeyG' &&
        (phase === GamePhase.Playing ||
          phase === GamePhase.Paused ||
          phase === GamePhase.GameOver)
      ) {
        pokoAudio.playUiClick();
        setQuestsOpen(false);
        setShopOpen((v) => !v);
      } else if (
        e.code === 'KeyJ' &&
        (phase === GamePhase.Playing || phase === GamePhase.Paused)
      ) {
        pokoAudio.playUiClick();
        setShopOpen(false);
        setQuestsOpen((v) => !v);
      } else if (
        e.code === 'KeyR' &&
        phase === GamePhase.Playing &&
        !shopOpen &&
        !questsOpen
      ) {
        handleRestart();
      }
    };
    window.addEventListener('keydown', onGlobalKey, true);
    return () => window.removeEventListener('keydown', onGlobalKey, true);
  }, [
    phase,
    activeLevel,
    snapshot,
    shopOpen,
    questsOpen,
    activeMathQuiz,
    startPlaying,
    handleNextLevel,
    handleRestart,
    handleToggleMute,
  ]);

  const hasClaimableQuest = progression.quests.some(
    (q) => q.progress >= q.target && !q.claimed,
  );
  const hasFreeSpin = progression.spinTokens > 0;
  const syncedHud: HudState = {
    ...hud,
    coins: hud.demoActive ? hud.coins : progression.coins,
  };

  return (
    <main className="relative w-full h-full overflow-hidden select-none">
      <GameCanvas
        phase={effectiveCanvasPhase}
        activeLevel={activeLevel}
        runNonce={runNonce}
        bestScore={bestScore}
        selectedVehicle={progression.selectedVehicle}
        selectedTopper={progression.selectedTopper}
        selectedPaint={progression.selectedPaint}
        selectedWheel={progression.selectedWheel}
        upgrades={progression.upgrades}
        extraTimeCharges={progression.extraTimeCharges}
        repairKitNonce={repairKitNonce}
        walletCoins={progression.coins}
        startWithShield={progression.nextFreeShield}
        minimapRef={minimapRef}
        mathQuizResolution={mathQuizResolution}
        onHudUpdate={setHud}
        onPhaseChange={(next) => {
          if (activeMathQuiz || shopOpen || questsOpen) return;
          setPhase(next);
        }}
        onRunFinished={handleRunFinished}
        onAwardLiveCoins={handleAwardLiveCoins}
        onQuestEvent={handleQuestEvent}
        onConsumeStartShield={handleConsumeStartShield}
        onConsumeExtraTime={handleConsumeExtraTime}
        onParcelDeliveredForQuiz={handleParcelDeliveredForQuiz}
      />

      {phase === GamePhase.Title && (
        <TitleOverlay
          selectedLevel={activeLevel}
          highestUnlockedLevel={highestUnlockedLevel}
          districtStars={progression.districtStars}
          muted={muted}
          onSelectLevel={(lvl) =>
            setActiveLevel(Math.max(1, Math.min(MAX_LEVEL, lvl)))
          }
          onStart={() => startPlaying(activeLevel)}
          onToggleMute={handleToggleMute}
        />
      )}

      {phase === GamePhase.Playing && (
        <GameHud
          hud={syncedHud}
          minimapRef={minimapRef}
          muted={muted}
          hasClaimableQuest={hasClaimableQuest}
          hasFreeSpin={hasFreeSpin}
          onToggleMute={handleToggleMute}
          onPause={() => {
            pokoAudio.playUiClick();
            setShopOpen(false);
            setQuestsOpen(false);
            setPhase(GamePhase.Paused);
          }}
          onOpenQuests={() => {
            pokoAudio.playUiClick();
            setShopOpen(false);
            setQuestsOpen(true);
          }}
          onOpenShop={() => {
            pokoAudio.playUiClick();
            setQuestsOpen(false);
            setShopOpen(true);
          }}
          onRestart={handleRestart}
        />
      )}

      {!shopOpen && !questsOpen && !activeMathQuiz && (
        <StatusModal
          phase={phase}
          snapshot={snapshot}
          currentLevel={activeLevel}
          onResume={() => {
            document.body.dataset.state = GamePhase.Playing;
            setPhase(GamePhase.Playing);
          }}
          onRestart={handleRestart}
          onNextLevel={handleNextLevel}
          onOpenShop={() => {
            pokoAudio.playUiClick();
            setShopOpen(true);
          }}
          onBackToTitle={() => {
            document.body.dataset.state = GamePhase.Title;
            setPhase(GamePhase.Title);
          }}
        />
      )}

      <GarageShopModal
        open={shopOpen}
        progression={progression}
        inActiveShift={
          phase === GamePhase.Playing || phase === GamePhase.Paused
        }
        canRepairVehicle={
          (phase === GamePhase.Playing || phase === GamePhase.Paused) &&
          hud.health < hud.maxHealth
        }
        onSelectOrBuyVehicle={handleSelectOrBuyVehicle}
        onSelectOrBuyTopper={handleSelectOrBuyTopper}
        onSelectOrBuyPaint={handleSelectOrBuyPaint}
        onSelectOrBuyWheel={handleSelectOrBuyWheel}
        onBuyUpgrade={handleBuyUpgrade}
        onBuyConsumable={handleBuyConsumable}
        onSpinWheel={handleSpinWheel}
        onClose={() => setShopOpen(false)}
      />

      <QuestsRulesModal
        open={questsOpen}
        progression={progression}
        onClaimQuest={handleClaimQuest}
        onClose={() => setQuestsOpen(false)}
      />

      <MathQuizModal quiz={activeMathQuiz} onSolved={handleMathQuizSolved} />
    </main>
  );
}
