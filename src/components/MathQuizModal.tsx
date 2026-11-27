import React, { useCallback, useEffect, useRef, useState } from 'react';
import { pokoAudio } from '../game/audio';
import {
  InputDirection,
  MathProblem,
  StackedInputState,
  appendStackedDigit,
  backspaceStackedDigit,
  createStackedInputState,
  getStackedDisplayCols,
  getStackedInputValue,
  moveStackedCursor,
  selectStackedColumn,
  toggleStackedDirection,
} from '../game/mathQuiz';

export interface ActiveMathQuiz {
  problem: MathProblem;
  stopIndex: number;
  totalStops: number;
  customerName: string;
  parcelLabel: string;
}

export interface MathQuizSolvedResult {
  bonusScore: number;
  bonusCoins: number;
  bonusTimeSec: number;
  firstTry: boolean;
}

interface MathQuizModalProps {
  quiz: ActiveMathQuiz | null;
  onSolved: (result: MathQuizSolvedResult) => void;
}

const INPUT_DIR_STORAGE_KEY = 'kurir_matematika_input_dir';

function loadSavedDirection(): InputDirection {
  try {
    const raw = window.localStorage.getItem(INPUT_DIR_STORAGE_KEY);
    return raw === 'ltr' ? 'ltr' : 'rtl';
  } catch {
    return 'rtl';
  }
}

function saveDirection(dir: InputDirection) {
  try {
    window.localStorage.setItem(INPUT_DIR_STORAGE_KEY, dir);
  } catch {
    // Abaikan jika penyimpanan diblokir
  }
}

const TIER_BADGE_CLASS: Record<string, string> = {
  Mudah: 'bg-[#2ea836] text-white',
  Menengah: 'bg-[#0ea5e9] text-white',
  Menantang: 'bg-[#f59e0b] text-[#2b1b08]',
  Sulit: 'bg-[#f97316] text-white',
  Mahir: 'bg-[#dc2626] text-white',
};

const COL_NAMES = ['Ribuan', 'Ratusan', 'Puluhan', 'Satuan'];

export const MathQuizModal: React.FC<MathQuizModalProps> = ({
  quiz,
  onSolved,
}) => {
  const [inputState, setInputState] = useState<StackedInputState>(() =>
    createStackedInputState(loadSavedDirection()),
  );
  const [attempts, setAttempts] = useState<number>(0);
  const [feedback, setFeedback] = useState<'idle' | 'wrong' | 'correct'>('idle');
  const [solvedReward, setSolvedReward] = useState<MathQuizSolvedResult | null>(
    null,
  );
  const completedRef = useRef<boolean>(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setInputState((prev) => createStackedInputState(prev.direction));
    setAttempts(0);
    setFeedback('idle');
    setSolvedReward(null);
    completedRef.current = false;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [quiz?.problem.id]);

  const finishQuiz = useCallback(
    (result: MathQuizSolvedResult) => {
      if (completedRef.current) return;
      completedRef.current = true;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      onSolved(result);
    },
    [onSolved],
  );

  const handleAppendDigit = useCallback(
    (digit: string) => {
      if (!quiz || feedback === 'correct') return;
      pokoAudio.playUiClick();
      if (feedback === 'wrong') {
        setFeedback('idle');
      }
      setInputState((prev) => appendStackedDigit(prev, digit));
    },
    [quiz, feedback],
  );

  const handleBackspace = useCallback(() => {
    if (!quiz || feedback === 'correct') return;
    pokoAudio.playUiClick();
    if (feedback === 'wrong') {
      setFeedback('idle');
    }
    setInputState((prev) => backspaceStackedDigit(prev));
  }, [quiz, feedback]);

  const handleClear = useCallback(() => {
    if (!quiz || feedback === 'correct') return;
    pokoAudio.playUiClick();
    setFeedback('idle');
    setInputState((prev) => createStackedInputState(prev.direction));
  }, [quiz, feedback]);

  const handleToggleDirection = useCallback(() => {
    if (!quiz || feedback === 'correct') return;
    pokoAudio.playUiClick();
    setInputState((prev) => {
      const next = toggleStackedDirection(prev);
      saveDirection(next.direction);
      return next;
    });
  }, [quiz, feedback]);

  const handleSelectColumn = useCallback(
    (col: number) => {
      if (!quiz || feedback === 'correct') return;
      pokoAudio.playUiClick();
      if (feedback === 'wrong') {
        setFeedback('idle');
      }
      setInputState((prev) => {
        const next = selectStackedColumn(prev, col);
        saveDirection(next.direction);
        return next;
      });
    },
    [quiz, feedback],
  );

  const numericGuess = getStackedInputValue(inputState);

  const handleSubmit = useCallback(() => {
    if (!quiz) return;
    if (feedback === 'correct' && solvedReward) {
      finishQuiz(solvedReward);
      return;
    }
    if (numericGuess === null) return;

    if (numericGuess === quiz.problem.answer) {
      const firstTry = attempts === 0;
      const lvl = quiz.problem.level;
      const result: MathQuizSolvedResult = {
        bonusScore: firstTry ? 120 + lvl * 30 : 70 + lvl * 20,
        bonusCoins: firstTry ? 30 : 15,
        bonusTimeSec: firstTry ? 5 : 2,
        firstTry,
      };
      setFeedback('correct');
      setSolvedReward(result);
      pokoAudio.playSpinReward();
      timerRef.current = window.setTimeout(() => {
        finishQuiz(result);
      }, 650);
    } else {
      setAttempts((a) => a + 1);
      setFeedback('wrong');
      pokoAudio.playCurbBump();
    }
  }, [quiz, feedback, solvedReward, numericGuess, attempts, finishQuiz]);

  useEffect(() => {
    if (!quiz) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        e.stopPropagation();
        handleAppendDigit(e.key);
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        e.stopPropagation();
        handleBackspace();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        setInputState((prev) => moveStackedCursor(prev, -1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        setInputState((prev) => moveStackedCursor(prev, 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        handleSubmit();
      } else if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [quiz, handleAppendDigit, handleBackspace, handleSubmit]);

  if (!quiz) return null;

  const { problem, stopIndex, totalStops, customerName, parcelLabel } = quiz;
  const opSymbol = problem.operator === '+' ? '+' : '−';
  const tierClass =
    TIER_BADGE_CLASS[problem.tier] ?? 'bg-[#f59e0b] text-[#2b1b08]';

  // Susun setiap bilangan menjadi array 4 karakter kanan-rata [ribuan, ratusan, puluhan, satuan]
  const toFourCols = (val: number): string[] => {
    const s = String(val).padStart(4, ' ');
    return s.split('');
  };
  const answerCols = getStackedDisplayCols(inputState);
  const hasAnyInput = numericGuess !== null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-4 bg-black/55 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="math-quiz-heading"
    >
      <div className="pointer-events-auto arcade-panel rounded-3xl p-4 sm:p-5 w-full max-w-[430px] my-auto flex flex-col gap-3">
        {/* Header Paket & Tingkat Kesulitan Level */}
        <div className="arcade-pill-brown rounded-2xl px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] sm:text-xs font-extrabold text-[#ffee1f] tracking-wide truncate">
              Paket #{stopIndex}/{totalStops} untuk {customerName}
            </div>
            <h2
              id="math-quiz-heading"
              className="arcade-stroke text-white text-xl sm:text-2xl leading-tight"
            >
              SOAL KURIR PAKET
            </h2>
            <div className="text-[11px] font-bold text-[#ffe8a3] truncate">
              {parcelLabel}
            </div>
          </div>

          <div className="flex flex-col items-end gap-1 shrink-0">
            <span className="bg-[#2b1b08] border-2 border-[#140c04] rounded-full px-2.5 py-0.5 arcade-stroke-sm text-[#ffe524] text-xs">
              Level {problem.level}
            </span>
            <span
              className={`border-2 border-[#140c04] rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${tierClass}`}
            >
              {problem.tier}
            </span>
          </div>
        </div>

        {/* Papan Hitungan Bersusun Vertikal 3 Angka */}
        <div className="bg-[#fffdf5] border-[3px] border-[#1d1205] rounded-2xl px-4 py-3.5 flex flex-col items-center shadow-inner">
          <div className="text-xs font-extrabold text-[#784812] mb-2 text-center">
            Hitung {problem.operator === '+' ? 'penjumlahan' : 'pengurangan'}{' '}
            bersusun di bawah ini!
          </div>

          <div className="bg-[#f8efd4] border-2 border-[#d4b475] rounded-2xl px-4 sm:px-5 py-3 flex flex-col items-end min-w-[255px]">
            {/* Label Kolom Nilai Tempat (Rb | Rt | Pl | St) */}
            <div className="grid grid-cols-5 gap-1.5 w-full text-center text-[10px] font-extrabold text-[#8c5a20] mb-1">
              <span />
              <span>Rb</span>
              <span>Rt</span>
              <span>Pl</span>
              <span>St</span>
            </div>

            {problem.operands.map((num, idx) => {
              const cols = toFourCols(num);
              const isLast = idx === problem.operands.length - 1;
              return (
                <div
                  key={`${problem.id}-op-${idx}`}
                  className="grid grid-cols-5 gap-1.5 w-full items-center text-center"
                >
                  <span className="font-num text-2xl sm:text-3xl font-bold text-[#c84a1b]">
                    {isLast ? opSymbol : ''}
                  </span>
                  {cols.map((ch, cIdx) => (
                    <span
                      key={cIdx}
                      className="font-num text-3xl sm:text-4xl font-bold text-[#2b1b08] leading-tight tabular-nums"
                    >
                      {ch === ' ' ? '' : ch}
                    </span>
                  ))}
                </div>
              );
            })}

            {/* Garis Hitung Bersusun */}
            <div className="w-full h-[4px] bg-[#1d1205] rounded-full my-1.5" />

            {/* Kotak Jawaban Sejajar Kolom (Bisa Klik Kolom Langsung Tanpa Geser Digit) */}
            <div className="grid grid-cols-5 gap-1.5 w-full items-center text-center">
              <span className="font-num text-xl font-bold text-[#784812]">=</span>
              <div
                className={`col-span-4 rounded-xl border-[2.5px] p-1 grid grid-cols-4 gap-1 transition-colors ${
                  feedback === 'correct'
                    ? 'bg-[#dcfce7] border-[#16a34a]'
                    : feedback === 'wrong'
                      ? 'bg-[#ffe4e6] border-[#e11d48]'
                      : 'bg-white border-[#1d1205]'
                }`}
                aria-live="polite"
                aria-label={`Jawaban saat ini: ${numericGuess !== null ? numericGuess : 'kosong'}`}
              >
                {answerCols.map((ch, idx) => {
                  const isActiveCell =
                    feedback !== 'correct' &&
                    ((inputState.direction === 'rtl' &&
                      idx === inputState.activeCol) ||
                      (inputState.direction === 'ltr' && !hasAnyInput && idx === 3));
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={feedback === 'correct'}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        handleSelectColumn(idx);
                      }}
                      aria-label={`Kolom ${COL_NAMES[idx]}: ${ch || 'kosong'}`}
                      className={`h-10 sm:h-11 rounded-lg flex items-center justify-center font-num text-3xl sm:text-4xl font-bold leading-none tabular-nums transition-colors cursor-pointer ${
                        isActiveCell
                          ? 'bg-[#fef3c7] ring-2 ring-[#f59e0b]'
                          : 'hover:bg-amber-50/70'
                      } ${
                        feedback === 'correct'
                          ? 'text-[#15803d]'
                          : feedback === 'wrong'
                            ? 'text-[#be123c]'
                            : ch
                              ? 'text-[#1d1205]'
                              : isActiveCell
                                ? 'text-amber-500 animate-pulse'
                                : 'text-stone-300'
                      }`}
                    >
                      {ch || (isActiveCell ? '?' : '')}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Toggle Arah Ketik (Dari Kanan / Satuan vs Dari Kiri) */}
          <div className="mt-2 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={feedback === 'correct'}
              onClick={(e) => {
                e.currentTarget.blur();
                handleToggleDirection();
              }}
              className="rounded-full bg-[#f3e5be] hover:bg-[#ebd7a0] border border-[#b6893a] px-3 py-1 text-[11px] font-extrabold text-[#5c360d] cursor-pointer transition-colors"
            >
              {inputState.direction === 'rtl'
                ? 'Arah Ketik: ⬅ Dari Kanan (Satuan)'
                : 'Arah Ketik: Dari Kiri ➡'}
            </button>
          </div>

          {/* Umpan Balik Benar / Salah + Petunjuk */}
          {feedback === 'correct' && solvedReward && (
            <div className="mt-2.5 w-full rounded-xl bg-[#2ea836] border-2 border-[#140c04] px-3 py-1.5 text-center">
              <span className="arcade-stroke-sm text-white text-sm">
                BENAR! +{solvedReward.bonusScore} Poin · +{solvedReward.bonusCoins} Koin · +{solvedReward.bonusTimeSec}d
              </span>
            </div>
          )}

          {feedback === 'wrong' && (
            <div className="mt-2.5 w-full rounded-xl bg-[#ffe4e6] border-2 border-[#be123c] px-3 py-2 text-center">
              <div className="text-xs font-extrabold text-[#9f1239]">
                Belum tepat! Coba hitung lagi dari kanan (satuan).
              </div>
              <div className="text-[11px] font-bold text-[#7f1d1d] mt-0.5">
                Petunjuk: {problem.hintText}
              </div>
            </div>
          )}
        </div>

        {/* Tombol Angka Numpad Ramah Sentuh & Keyboard */}
        <div className="grid grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              disabled={feedback === 'correct'}
              onClick={(e) => {
                e.currentTarget.blur();
                handleAppendDigit(d);
              }}
              className="arcade-btn-cream py-2 rounded-xl cursor-pointer disabled:opacity-60"
            >
              <span className="arcade-stroke-sm text-white text-xl leading-none">
                {d}
              </span>
            </button>
          ))}

          <button
            type="button"
            disabled={feedback === 'correct' || !hasAnyInput}
            onClick={(e) => {
              e.currentTarget.blur();
              handleClear();
            }}
            className="arcade-pill-brown py-2 rounded-xl cursor-pointer disabled:opacity-50"
          >
            <span className="arcade-stroke-sm text-[#ff8fa3] text-sm leading-none">
              ULANG
            </span>
          </button>

          <button
            type="button"
            disabled={feedback === 'correct'}
            onClick={(e) => {
              e.currentTarget.blur();
              handleAppendDigit('0');
            }}
            className="arcade-btn-cream py-2 rounded-xl cursor-pointer disabled:opacity-60"
          >
            <span className="arcade-stroke-sm text-white text-xl leading-none">
              0
            </span>
          </button>

          <button
            type="button"
            disabled={feedback === 'correct' || !hasAnyInput}
            onClick={(e) => {
              e.currentTarget.blur();
              handleBackspace();
            }}
            aria-label="Hapus satu angka"
            className="arcade-pill-brown py-2 rounded-xl cursor-pointer disabled:opacity-50"
          >
            <span className="arcade-stroke-sm text-[#ffee1f] text-sm leading-none">
              HAPUS
            </span>
          </button>
        </div>

        {/* Tombol Cek Jawaban */}
        <button
          type="button"
          disabled={!hasAnyInput}
          onClick={(e) => {
            e.currentTarget.blur();
            handleSubmit();
          }}
          className={`${
            feedback === 'correct'
              ? 'arcade-btn-green'
              : hasAnyInput
                ? 'arcade-btn-gold'
                : 'bg-stone-600 border-[3px] border-[#140c04] opacity-60 cursor-not-allowed'
          } w-full py-3 px-5 rounded-2xl cursor-pointer`}
        >
          <span className="arcade-stroke text-white text-lg sm:text-xl">
            {feedback === 'correct' ? 'LANJUT ANTAR PAKET!' : 'CEK JAWABAN [ENTER]'}
          </span>
        </button>
      </div>
    </div>
  );
};
