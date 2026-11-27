export type MathOperator = '+' | '-';

export type MathDifficultyTier =
  | 'Mudah'
  | 'Menengah'
  | 'Menantang'
  | 'Sulit'
  | 'Mahir';

export interface MathProblem {
  id: string;
  level: number;
  tier: MathDifficultyTier;
  operator: MathOperator;
  operands: number[]; // Bilangan 3 angka (100..999) disusun vertikal
  answer: number;
  hintText: string;
  isThreeRow: boolean;
}

function randInt(min: number, max: number, rng: () => number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function buildDigits(h: number, t: number, o: number): number {
  return h * 100 + t * 10 + o;
}

export function getDifficultyTier(level: number): MathDifficultyTier {
  if (level <= 1) return 'Mudah';
  if (level === 2) return 'Menengah';
  if (level === 3) return 'Menantang';
  if (level === 4) return 'Sulit';
  return 'Mahir';
}

/**
 * Menghasilkan soal matematika penjumlahan (+) dan pengurangan (-) bersusun
 * dengan bilangan 3 angka (100..999) yang tingkat kesulitannya meningkat setiap level:
 * - Level 1 (Mudah): Tanpa menyimpan / tanpa meminjam
 * - Level 2 (Menengah): 1x menyimpan atau meminjam di kolom satuan
 * - Level 3 (Menantang): Menyimpan / meminjam berulang (satuan & puluhan)
 * - Level 4 (Sulit): Angka nol di tengah/belakang (meminjam lintas nol) & hasil ribuan
 * - Level 5+ (Mahir): Bersusun 3 bilangan 3-angka atau pengurangan berulang tingkat lanjut
 */
export function generateStackedMathProblem(
  level: number,
  stopIndex: number,
  rng: () => number = Math.random,
): MathProblem {
  const safeLevel = Math.max(1, Math.floor(level));
  const tier = getDifficultyTier(safeLevel);
  const id = `math-${safeLevel}-${stopIndex}-${Date.now()}-${Math.floor(rng() * 10000)}`;

  // Bergantian antara penjumlahan dan pengurangan agar seimbang setiap level
  const preferAdd = (stopIndex + Math.floor(rng() * 2)) % 2 === 1;
  const operator: MathOperator = preferAdd ? '+' : '-';

  // Level 1: Tanpa menyimpan / tanpa meminjam
  if (safeLevel === 1) {
    if (operator === '+') {
      const h1 = randInt(1, 6, rng);
      const h2 = randInt(1, 9 - h1, rng);
      const t1 = randInt(1, 6, rng);
      const t2 = randInt(1, 9 - t1, rng);
      const o1 = randInt(1, 6, rng);
      const o2 = randInt(1, 9 - o1, rng);
      const a = buildDigits(h1, t1, o1);
      const b = buildDigits(h2, t2, o2);
      return {
        id,
        level: safeLevel,
        tier,
        operator: '+',
        operands: [a, b],
        answer: a + b,
        hintText: `Hitung dari kanan (satuan): ${o1} + ${o2} = ${o1 + o2}, lalu puluhan ${t1} + ${t2} = ${t1 + t2}.`,
        isThreeRow: false,
      };
    } else {
      const h1 = randInt(3, 9, rng);
      const h2 = randInt(1, h1 - 1, rng);
      const t1 = randInt(2, 9, rng);
      const t2 = randInt(1, t1, rng);
      const o1 = randInt(2, 9, rng);
      const o2 = randInt(1, o1, rng);
      const a = buildDigits(h1, t1, o1);
      const b = buildDigits(h2, t2, o2);
      return {
        id,
        level: safeLevel,
        tier,
        operator: '-',
        operands: [a, b],
        answer: a - b,
        hintText: `Kurangkan dari kanan (satuan): ${o1} - ${o2} = ${o1 - o2}, lalu puluhan ${t1} - ${t2} = ${t1 - t2}.`,
        isThreeRow: false,
      };
    }
  }

  // Level 2: 1 kali menyimpan atau meminjam di kolom satuan
  if (safeLevel === 2) {
    if (operator === '+') {
      const o1 = randInt(4, 9, rng);
      const o2 = randInt(10 - o1, 9, rng); // o1 + o2 >= 10 (menyimpan 1)
      const t1 = randInt(1, 5, rng);
      const t2 = randInt(1, 8 - t1, rng); // t1 + t2 + 1 <= 9
      const h1 = randInt(1, 6, rng);
      const h2 = randInt(1, 9 - h1, rng);
      const a = buildDigits(h1, t1, o1);
      const b = buildDigits(h2, t2, o2);
      return {
        id,
        level: safeLevel,
        tier,
        operator: '+',
        operands: [a, b],
        answer: a + b,
        hintText: `Satuan ${o1} + ${o2} = ${o1 + o2}: tulis ${(o1 + o2) % 10}, simpan 1 ke kolom puluhan!`,
        isThreeRow: false,
      };
    } else {
      const o1 = randInt(0, 5, rng);
      const o2 = randInt(o1 + 1, 9, rng); // perlu pinjam 1 dari puluhan
      const t1 = randInt(3, 9, rng);
      const t2 = randInt(1, t1 - 1, rng); // setelah dipinjam 1 masih >= t2
      const h1 = randInt(3, 9, rng);
      const h2 = randInt(1, h1 - 1, rng);
      const a = buildDigits(h1, t1, o1);
      const b = buildDigits(h2, t2, o2);
      return {
        id,
        level: safeLevel,
        tier,
        operator: '-',
        operands: [a, b],
        answer: a - b,
        hintText: `Satuan ${o1} < ${o2}, pinjam 1 puluhan menjadi ${10 + o1} - ${o2} = ${10 + o1 - o2}. Puluhan berkurang 1!`,
        isThreeRow: false,
      };
    }
  }

  // Level 3: Menyimpan / meminjam berulang (satuan & puluhan)
  if (safeLevel === 3) {
    if (operator === '+') {
      const o1 = randInt(5, 9, rng);
      const o2 = randInt(10 - o1, 9, rng);
      const t1 = randInt(4, 9, rng);
      const t2 = randInt(Math.max(1, 9 - t1), 9, rng); // t1 + t2 + 1 >= 10
      const h1 = randInt(1, 5, rng);
      const h2 = randInt(1, 8 - h1, rng);
      const a = buildDigits(h1, t1, o1);
      const b = buildDigits(h2, t2, o2);
      return {
        id,
        level: safeLevel,
        tier,
        operator: '+',
        operands: [a, b],
        answer: a + b,
        hintText: `Simpan 1 dari satuan ke puluhan, lalu simpan lagi 1 dari puluhan ke ratusan!`,
        isThreeRow: false,
      };
    } else {
      const o1 = randInt(0, 6, rng);
      const o2 = randInt(o1 + 1, 9, rng);
      const t1 = randInt(1, 5, rng);
      const t2 = randInt(t1, 9, rng); // setelah dipinjam 1 pasti butuh pinjam ratusan
      const h1 = randInt(4, 9, rng);
      const h2 = randInt(1, h1 - 2, rng);
      const a = buildDigits(h1, t1, o1);
      const b = buildDigits(h2, t2, o2);
      return {
        id,
        level: safeLevel,
        tier,
        operator: '-',
        operands: [a, b],
        answer: a - b,
        hintText: `Pinjam di satuan dan puluhan: ingat angka puluhan berkurang 1 sebelum meminjam dari ratusan!`,
        isThreeRow: false,
      };
    }
  }

  // Level 4: Angka nol di tengah/belakang & hasil penjumlahan menembus ribuan
  if (safeLevel === 4) {
    if (operator === '+') {
      const o1 = randInt(5, 9, rng);
      const o2 = randInt(10 - o1, 9, rng);
      const t1 = randInt(5, 9, rng);
      const t2 = randInt(10 - t1, 9, rng);
      const h1 = randInt(5, 9, rng);
      const h2 = randInt(10 - h1, 9, rng); // hasil >= 1000
      const a = buildDigits(h1, t1, o1);
      const b = buildDigits(h2, t2, o2);
      return {
        id,
        level: safeLevel,
        tier,
        operator: '+',
        operands: [a, b],
        answer: a + b,
        hintText: `Jumlahnya melebihi 999 (menjadi ribuan)! Hitung bertahap dari satuan ke ratusan.`,
        isThreeRow: false,
      };
    } else {
      const zeroAtTens = rng() < 0.65;
      const h1 = randInt(5, 9, rng);
      const h2 = randInt(1, h1 - 2, rng);
      const t1 = zeroAtTens ? 0 : randInt(1, 4, rng);
      const t2 = randInt(3, 9, rng);
      const o1 = zeroAtTens ? randInt(0, 6, rng) : 0;
      const o2 = randInt(Math.max(1, o1 + 1), 9, rng);
      const a = buildDigits(h1, t1, o1);
      const b = buildDigits(h2, t2, o2);
      return {
        id,
        level: safeLevel,
        tier,
        operator: '-',
        operands: [a, b],
        answer: a - b,
        hintText: `Ada angka 0 saat meminjam! Pinjam dari ratusan sehingga puluhan menjadi 9 setelah dipinjam satuan.`,
        isThreeRow: false,
      };
    }
  }

  // Level 5..50: Mahir! Penjumlahan bersusun 3 bilangan 3-angka ATAU pengurangan angka besar lintas nol
  const masterProgress = Math.min(1, (safeLevel - 5) / 45);
  if (operator === '+') {
    const minVal = Math.round(140 + masterProgress * 340); // 140 -> 480
    const maxAB = Math.round(480 + masterProgress * 510); // 480 -> 990
    const maxC = Math.round(390 + masterProgress * 590); // 390 -> 980
    const a = randInt(minVal, maxAB, rng);
    const b = randInt(minVal, maxAB, rng);
    const c = randInt(Math.round(115 + masterProgress * 260), maxC, rng);
    return {
      id,
      level: safeLevel,
      tier,
      operator: '+',
      operands: [a, b, c],
      answer: a + b + c,
      hintText: `Penjumlahan 3 baris bersusun: jumlahkan ketiga angka satuan dulu, simpan puluhannya ke kolom sebelah kiri!`,
      isThreeRow: true,
    };
  } else {
    // Pengurangan 3-angka sulit (makin tinggi level, makin sering angka 0 berantai dan selisih rapat)
    const h1 = randInt(safeLevel >= 20 ? 8 : 7, 9, rng);
    const t1 = rng() < 0.72 ? 0 : randInt(1, 2, rng);
    const o1 = randInt(0, safeLevel >= 25 ? 2 : 3, rng);
    const minH2 = safeLevel >= 25 ? Math.min(h1 - 1, 5) : 3;
    const h2 = randInt(minH2, h1 - 1, rng);
    const t2 = randInt(4, 9, rng);
    const o2 = randInt(Math.max(4, o1 + 1), 9, rng);
    const a = buildDigits(h1, t1, o1);
    const b = buildDigits(h2, t2, o2);
    return {
      id,
      level: safeLevel,
      tier,
      operator: '-',
      operands: [a, b],
      answer: a - b,
      hintText: `Pinjam berantai dari ratusan ke puluhan (jadi 9) dan satuan (jadi ${10 + o1}). ${10 + o1} - ${o2} = ${10 + o1 - o2}.`,
      isThreeRow: false,
    };
  }
}

export type InputDirection = 'rtl' | 'ltr';

export interface StackedInputState {
  direction: InputDirection;
  slots: [string, string, string, string]; // [Rb, Rt, Pl, St]
  activeCol: number; // 0..3 untuk mode 'rtl'
  ltrDigits: string; // hingga 4 digit untuk mode 'ltr'
}

export function createStackedInputState(
  direction: InputDirection = 'rtl',
): StackedInputState {
  return {
    direction,
    slots: ['', '', '', ''],
    activeCol: 3,
    ltrDigits: '',
  };
}

export function appendStackedDigit(
  state: StackedInputState,
  digit: string,
): StackedInputState {
  if (!/^[0-9]$/.test(digit)) return state;
  if (state.direction === 'rtl') {
    const nextSlots: [string, string, string, string] = [...state.slots];
    nextSlots[state.activeCol] = digit;
    const nextCol = state.activeCol > 0 ? state.activeCol - 1 : 0;
    return {
      ...state,
      slots: nextSlots,
      activeCol: nextCol,
    };
  }
  if (state.ltrDigits.length >= 4) return state;
  return {
    ...state,
    ltrDigits: state.ltrDigits + digit,
  };
}

export function backspaceStackedDigit(
  state: StackedInputState,
): StackedInputState {
  if (state.direction === 'rtl') {
    const nextSlots: [string, string, string, string] = [...state.slots];
    if (nextSlots[state.activeCol] !== '') {
      nextSlots[state.activeCol] = '';
      return {
        ...state,
        slots: nextSlots,
      };
    }
    if (state.activeCol < 3) {
      const nextCol = state.activeCol + 1;
      nextSlots[nextCol] = '';
      return {
        ...state,
        slots: nextSlots,
        activeCol: nextCol,
      };
    }
    return state;
  }
  if (state.ltrDigits.length === 0) return state;
  return {
    ...state,
    ltrDigits: state.ltrDigits.slice(0, -1),
  };
}

export function moveStackedCursor(
  state: StackedInputState,
  deltaCol: number,
): StackedInputState {
  if (state.direction !== 'rtl') return state;
  const nextCol = Math.max(0, Math.min(3, state.activeCol + deltaCol));
  return nextCol === state.activeCol ? state : { ...state, activeCol: nextCol };
}

export function selectStackedColumn(
  state: StackedInputState,
  col: number,
): StackedInputState {
  const clamped = Math.max(0, Math.min(3, Math.floor(col)));
  if (state.direction === 'rtl') {
    return { ...state, activeCol: clamped };
  }
  const padded = state.ltrDigits.padStart(4, ' ').split('');
  return {
    direction: 'rtl',
    slots: [
      padded[0] === ' ' ? '' : padded[0],
      padded[1] === ' ' ? '' : padded[1],
      padded[2] === ' ' ? '' : padded[2],
      padded[3] === ' ' ? '' : padded[3],
    ],
    activeCol: clamped,
    ltrDigits: state.ltrDigits,
  };
}

export function getStackedInputValue(state: StackedInputState): number | null {
  if (state.direction === 'rtl') {
    if (!state.slots.some((s) => s !== '')) return null;
    return Number(state.slots.map((s) => s || '0').join(''));
  }
  if (state.ltrDigits.length === 0) return null;
  return Number(state.ltrDigits);
}

export function getStackedDisplayCols(state: StackedInputState): string[] {
  if (state.direction === 'rtl') {
    return [...state.slots];
  }
  return state.ltrDigits
    .padStart(4, ' ')
    .split('')
    .map((ch) => (ch === ' ' ? '' : ch));
}

export function toggleStackedDirection(
  state: StackedInputState,
): StackedInputState {
  if (state.direction === 'rtl') {
    const val = getStackedInputValue(state);
    return {
      ...state,
      direction: 'ltr',
      ltrDigits: val === null ? '' : String(val),
    };
  }
  const padded = state.ltrDigits.padStart(4, ' ').split('');
  return {
    direction: 'rtl',
    slots: [
      padded[0] === ' ' ? '' : padded[0],
      padded[1] === ' ' ? '' : padded[1],
      padded[2] === ' ' ? '' : padded[2],
      padded[3] === ' ' ? '' : padded[3],
    ],
    activeCol: Math.max(0, 3 - state.ltrDigits.length),
    ltrDigits: state.ltrDigits,
  };
}
