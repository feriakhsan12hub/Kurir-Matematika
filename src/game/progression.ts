import {
  OutcomeKind,
  PaintId,
  PlayerProgression,
  QuestItem,
  QuestKind,
  ShopItemId,
  ShopUpgradeId,
  TopperId,
  VehicleId,
  WheelStyleId,
} from './types';

export interface VehicleSpec {
  id: VehicleId;
  name: string;
  tagline: string;
  costCoins: number;
  maxSpeedMult: number;
  turnSpeedMult: number;
  accelMult: number;
  maxHealth: number;
  smallTossRangeBonus: number;
  hasShockAbsorber: boolean;
  accentHex: string;
}

export const VEHICLE_SPECS: Record<VehicleId, VehicleSpec> = {
  [VehicleId.ClassicVan]: {
    id: VehicleId.ClassicVan,
    name: 'Van Kurir Klasik',
    tagline: 'Kendali seimbang · 3 HP Bodi',
    costCoins: 0,
    maxSpeedMult: 1.0,
    turnSpeedMult: 1.0,
    accelMult: 1.0,
    maxHealth: 3,
    smallTossRangeBonus: 0,
    hasShockAbsorber: false,
    accentHex: '#f48836',
  },
  [VehicleId.KeiTruck]: {
    id: VehicleId.KeiTruck,
    name: 'Truk Kei Gelato Mint',
    tagline: 'Belokan drift tajam 90° · +15% Akselerasi',
    costCoins: 450,
    maxSpeedMult: 1.05,
    turnSpeedMult: 1.24,
    accelMult: 1.15,
    maxHealth: 3,
    smallTossRangeBonus: 0.4,
    hasShockAbsorber: false,
    accentHex: '#2ec4b6',
  },
  [VehicleId.VespaTrike]: {
    id: VehicleId.VespaTrike,
    name: 'Motor Roda Tiga Espresso',
    tagline: '+14% Kecepatan · +1,6m Jarak Lempar',
    costCoins: 850,
    maxSpeedMult: 1.14,
    turnSpeedMult: 1.28,
    accelMult: 1.2,
    maxHealth: 2,
    smallTossRangeBonus: 1.6,
    hasShockAbsorber: false,
    accentHex: '#ff4d6d',
  },
  [VehicleId.ArmoredVan]: {
    id: VehicleId.ArmoredVan,
    name: 'Van Baja Berat',
    tagline: '5 HP Bodi · Peredam Paket Rapuh',
    costCoins: 1250,
    maxSpeedMult: 0.97,
    turnSpeedMult: 0.96,
    accelMult: 0.98,
    maxHealth: 5,
    smallTossRangeBonus: 0.3,
    hasShockAbsorber: true,
    accentHex: '#3a86ff',
  },
  [VehicleId.IceCreamTruck]: {
    id: VehicleId.IceCreamTruck,
    name: 'Truk Es Krim Pelangi',
    tagline: '+12% Kecepatan · +1,0m Lempar · 4 HP',
    costCoins: 1500,
    maxSpeedMult: 1.12,
    turnSpeedMult: 1.1,
    accelMult: 1.12,
    maxHealth: 4,
    smallTossRangeBonus: 1.0,
    hasShockAbsorber: false,
    accentHex: '#ff70a6',
  },
  [VehicleId.SportCoupe]: {
    id: VehicleId.SportCoupe,
    name: 'Mobil Sport Kurir Kilat',
    tagline: '+22% Kecepatan · +25% Akselerasi · Spoiler',
    costCoins: 1850,
    maxSpeedMult: 1.22,
    turnSpeedMult: 1.22,
    accelMult: 1.25,
    maxHealth: 3,
    smallTossRangeBonus: 0.8,
    hasShockAbsorber: false,
    accentHex: '#facc15',
  },
  [VehicleId.MonsterPickup]: {
    id: VehicleId.MonsterPickup,
    name: 'Pikap Monster Offroad',
    tagline: '5 HP · Ban Raksasa & Peredam Rapuh',
    costCoins: 2200,
    maxSpeedMult: 1.08,
    turnSpeedMult: 1.05,
    accelMult: 1.15,
    maxHealth: 5,
    smallTossRangeBonus: 0.6,
    hasShockAbsorber: true,
    accentHex: '#22c55e',
  },
  [VehicleId.CyberShuttle]: {
    id: VehicleId.CyberShuttle,
    name: 'Van Masa Depan Neon',
    tagline: '+18% Cepat · +1,4m Lempar · 4 HP & Peredam',
    costCoins: 2800,
    maxSpeedMult: 1.18,
    turnSpeedMult: 1.26,
    accelMult: 1.22,
    maxHealth: 4,
    smallTossRangeBonus: 1.4,
    hasShockAbsorber: true,
    accentHex: '#a855f7',
  },
};

export interface TopperSpec {
  id: TopperId;
  name: string;
  tagline: string;
  costCoins: number;
}

export const TOPPER_SPECS: Record<TopperId, TopperSpec> = {
  [TopperId.Beacon]: {
    id: TopperId.Beacon,
    name: 'Lampu Sirine Kurir',
    tagline: 'Lampu atap standar pengiriman',
    costCoins: 0,
  },
  [TopperId.RubberDuck]: {
    id: TopperId.RubberDuck,
    name: 'Kapten Bebek Karet',
    tagline: 'Teman bebek pelabuhan pembawa hoki',
    costCoins: 250,
  },
  [TopperId.EspressoCup]: {
    id: TopperId.EspressoCup,
    name: 'Cangkir Espresso Raksasa',
    tagline: 'Hiasan cangkir kopi berputar di atap',
    costCoins: 400,
  },
  [TopperId.PartyBalloons]: {
    id: TopperId.PartyBalloons,
    name: 'Trio Balon Festival',
    tagline: 'Tiga balon warna pastel melayang',
    costCoins: 600,
  },
  [TopperId.CatEars]: {
    id: TopperId.CatEars,
    name: 'Kuping Kucing Lucu',
    tagline: 'Sepasang telinga kucing imut di kabin',
    costCoins: 650,
  },
  [TopperId.CrownGold]: {
    id: TopperId.CrownGold,
    name: 'Mahkota Juara Emas',
    tagline: 'Mahkota kurir terbaik bertatahkan rubi',
    costCoins: 750,
  },
  [TopperId.PizzaSign]: {
    id: TopperId.PizzaSign,
    name: 'Papan Pizza Menyala',
    tagline: 'Papan segitiga pengiriman ekspres hangat',
    costCoins: 800,
  },
  [TopperId.RocketBooster]: {
    id: TopperId.RocketBooster,
    name: 'Roket Mini Atap',
    tagline: 'Hiasan roket pendorong penuh gaya',
    costCoins: 900,
  },
};

export interface PaintSpec {
  id: PaintId;
  name: string;
  tagline: string;
  costCoins: number;
  swatchHex: string;
  cabHex: number;
  cargoHex: number;
  stripeHex: number;
}

export const PAINT_SPECS: Record<PaintId, PaintSpec> = {
  [PaintId.Standard]: {
    id: PaintId.Standard,
    name: 'Cat Asli Pabrik',
    tagline: 'Mengikuti warna khas tiap mobil',
    costCoins: 0,
    swatchHex: '#f48836',
    cabHex: 0xf48836,
    cargoHex: 0xfff6e6,
    stripeHex: 0xffb703,
  },
  [PaintId.SakuraPink]: {
    id: PaintId.SakuraPink,
    name: 'Merah Muda Sakura',
    tagline: 'Cat pastel pink manis & garis putih krim',
    costCoins: 300,
    swatchHex: '#ff70a6',
    cabHex: 0xff70a6,
    cargoHex: 0xfff0f6,
    stripeHex: 0xffc8dd,
  },
  [PaintId.MatchaCream]: {
    id: PaintId.MatchaCream,
    name: 'Hijau Matcha Segar',
    tagline: 'Hijau daun teh lembut dengan aksen emas',
    costCoins: 400,
    swatchHex: '#52b788',
    cabHex: 0x40916c,
    cargoHex: 0xf3faee,
    stripeHex: 0xffd166,
  },
  [PaintId.LavaFlame]: {
    id: PaintId.LavaFlame,
    name: 'Merah Api Balap',
    tagline: 'Merah menyala bergaris kuning turbo',
    costCoins: 500,
    swatchHex: '#ef4444',
    cabHex: 0xdc2626,
    cargoHex: 0xfff5f5,
    stripeHex: 0xfacc15,
  },
  [PaintId.RoyalGold]: {
    id: PaintId.RoyalGold,
    name: 'Emas Sultan',
    tagline: 'Lapisan emas mewah & bodi putih mutiara',
    costCoins: 550,
    swatchHex: '#f59e0b',
    cabHex: 0xf59e0b,
    cargoHex: 0xfffbeb,
    stripeHex: 0xfde047,
  },
  [PaintId.MidnightNeon]: {
    id: PaintId.MidnightNeon,
    name: 'Biru Malam Neon',
    tagline: 'Biru gelap elegan berpadu aksen sian terang',
    costCoins: 650,
    swatchHex: '#38bdf8',
    cabHex: 0x1e293b,
    cargoHex: 0xe2e8f0,
    stripeHex: 0x38bdf8,
  },
};

export interface WheelSpec {
  id: WheelStyleId;
  name: string;
  tagline: string;
  costCoins: number;
  swatchHex: string;
  rimHex: number;
  capHex: number;
  emissiveHex: number;
}

export const WHEEL_SPECS: Record<WheelStyleId, WheelSpec> = {
  [WheelStyleId.ClassicRim]: {
    id: WheelStyleId.ClassicRim,
    name: 'Velg Krom Standar',
    tagline: 'Velg perak klasik mengkilap',
    costCoins: 0,
    swatchHex: '#e8eef5',
    rimHex: 0xe8eef5,
    capHex: 0xffb703,
    emissiveHex: 0x000000,
  },
  [WheelStyleId.GoldStar]: {
    id: WheelStyleId.GoldStar,
    name: 'Velg Emas Bintang',
    tagline: 'Velg emas berkilau untuk juara rute',
    costCoins: 350,
    swatchHex: '#fbbf24',
    rimHex: 0xfbbf24,
    capHex: 0x1d1205,
    emissiveHex: 0x78350f,
  },
  [WheelStyleId.SportRed]: {
    id: WheelStyleId.SportRed,
    name: 'Velg Balap Merah',
    tagline: 'Velg sport merah terang dengan dop perak',
    costCoins: 450,
    swatchHex: '#ef4444',
    rimHex: 0xef4444,
    capHex: 0xffffff,
    emissiveHex: 0x450a0a,
  },
  [WheelStyleId.NeonCyan]: {
    id: WheelStyleId.NeonCyan,
    name: 'Velg Neon Sian',
    tagline: 'Velg bercahaya biru elektrik malam hari',
    costCoins: 550,
    swatchHex: '#22d3ee',
    rimHex: 0x22d3ee,
    capHex: 0x0f172a,
    emissiveHex: 0x0891b2,
  },
};

export interface UpgradeSpec {
  id: ShopUpgradeId;
  name: string;
  tagline: string;
  maxLevel: number;
  costs: number[];
}

export const UPGRADE_SPECS: Record<ShopUpgradeId, UpgradeSpec> = {
  turbo: {
    id: 'turbo',
    name: 'Mesin Turbo Hemat',
    tagline: 'Isi ulang Nitro lebih cepat (+14% per level)',
    maxLevel: 3,
    costs: [400, 800, 1400],
  },
  coin_magnet: {
    id: 'coin_magnet',
    name: 'Kantung Tip Matematika',
    tagline: 'Bonus koin antar paket & soal (+15% per level)',
    maxLevel: 3,
    costs: [450, 900, 1500],
  },
  armor: {
    id: 'armor',
    name: 'Rangka Bumper Kuat',
    tagline: 'Tambah +1 HP maksimal permanen semua mobil',
    maxLevel: 2,
    costs: [500, 1000],
  },
};

export interface ShopConsumableSpec {
  id: ShopItemId;
  name: string;
  tagline: string;
  costCoins: number;
}

export const SHOP_CONSUMABLE_SPECS: Record<ShopItemId, ShopConsumableSpec> = {
  start_shield: {
    id: 'start_shield',
    name: 'Perisai Bumper Awal',
    tagline: 'Menahan 1 tabrakan pertama di shift berikutnya',
    costCoins: 150,
  },
  extra_time: {
    id: 'extra_time',
    name: 'Baterai Jam Ekstra (+15d)',
    tagline: 'Tambah +15 detik waktu pengiriman saat mulai level',
    costCoins: 180,
  },
  repair_kit: {
    id: 'repair_kit',
    name: 'Kotak Perkakas (+1 HP)',
    tagline: 'Pulihkan +1 HP mobil langsung (saat shift dijeda)',
    costCoins: 140,
  },
};

const QUEST_TEMPLATES: {
  kind: QuestKind;
  title: string;
  target: number;
  rewardCoins: number;
}[] = [
  {
    kind: 'bullseye_drops',
    title: 'Cetak 3 Lemparan Tepat Sasaran',
    target: 3,
    rewardCoins: 220,
  },
  {
    kind: 'express_tosses',
    title: 'Selesaikan 4 Lempar Ekspres',
    target: 4,
    rewardCoins: 200,
  },
  {
    kind: 'pitstops_used',
    title: 'Singgah di 2 Kios Kopi atau Bengkel',
    target: 2,
    rewardCoins: 180,
  },
  {
    kind: 'near_misses',
    title: 'Salip Tipis Lalu Lintas 3 Kali',
    target: 3,
    rewardCoins: 240,
  },
  {
    kind: 'clean_deliveries',
    title: 'Antar 5 Paket Tanpa Tilang',
    target: 5,
    rewardCoins: 260,
  },
];

export function createInitialQuests(offset: number = 0): QuestItem[] {
  const picked: QuestItem[] = [];
  for (let i = 0; i < 3; i++) {
    const tpl = QUEST_TEMPLATES[(offset + i) % QUEST_TEMPLATES.length];
    picked.push({
      id: `quest-${offset}-${i}-${tpl.kind}`,
      kind: tpl.kind,
      title: tpl.title,
      progress: 0,
      target: tpl.target,
      rewardCoins: tpl.rewardCoins,
      claimed: false,
    });
  }
  return picked;
}

export function createDefaultProgression(): PlayerProgression {
  return {
    coins: 300,
    spinTokens: 1,
    unlockedVehicles: [VehicleId.ClassicVan],
    selectedVehicle: VehicleId.ClassicVan,
    unlockedToppers: [TopperId.Beacon],
    selectedTopper: TopperId.Beacon,
    unlockedPaints: [PaintId.Standard],
    selectedPaint: PaintId.Standard,
    unlockedWheels: [WheelStyleId.ClassicRim],
    selectedWheel: WheelStyleId.ClassicRim,
    upgrades: {
      turbo: 0,
      coin_magnet: 0,
      armor: 0,
    },
    extraTimeCharges: 0,
    districtStars: {},
    quests: createInitialQuests(0),
    nextFreeShield: false,
  };
}

const STORAGE_KEY = 'kurir_matematika_save_v1';

export function loadProgression(): PlayerProgression {
  if (typeof window === 'undefined') return createDefaultProgression();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgression();
    const parsed = JSON.parse(raw) as Partial<PlayerProgression>;
    const base = createDefaultProgression();
    const rawUpgrades =
      parsed.upgrades && typeof parsed.upgrades === 'object'
        ? parsed.upgrades
        : ({} as Partial<Record<ShopUpgradeId, number>>);
    return {
      coins: typeof parsed.coins === 'number' ? Math.max(0, parsed.coins) : base.coins,
      spinTokens:
        typeof parsed.spinTokens === 'number'
          ? Math.max(0, parsed.spinTokens)
          : base.spinTokens,
      unlockedVehicles: Array.isArray(parsed.unlockedVehicles) && parsed.unlockedVehicles.length > 0
        ? (parsed.unlockedVehicles as VehicleId[]).filter((id) => Boolean(VEHICLE_SPECS[id]))
        : base.unlockedVehicles,
      selectedVehicle:
        parsed.selectedVehicle && VEHICLE_SPECS[parsed.selectedVehicle]
          ? parsed.selectedVehicle
          : base.selectedVehicle,
      unlockedToppers: Array.isArray(parsed.unlockedToppers) && parsed.unlockedToppers.length > 0
        ? (parsed.unlockedToppers as TopperId[]).filter((id) => Boolean(TOPPER_SPECS[id]))
        : base.unlockedToppers,
      selectedTopper:
        parsed.selectedTopper && TOPPER_SPECS[parsed.selectedTopper]
          ? parsed.selectedTopper
          : base.selectedTopper,
      unlockedPaints: Array.isArray(parsed.unlockedPaints) && parsed.unlockedPaints.length > 0
        ? (parsed.unlockedPaints as PaintId[]).filter((id) => Boolean(PAINT_SPECS[id]))
        : base.unlockedPaints,
      selectedPaint:
        parsed.selectedPaint && PAINT_SPECS[parsed.selectedPaint]
          ? parsed.selectedPaint
          : base.selectedPaint,
      unlockedWheels: Array.isArray(parsed.unlockedWheels) && parsed.unlockedWheels.length > 0
        ? (parsed.unlockedWheels as WheelStyleId[]).filter((id) => Boolean(WHEEL_SPECS[id]))
        : base.unlockedWheels,
      selectedWheel:
        parsed.selectedWheel && WHEEL_SPECS[parsed.selectedWheel]
          ? parsed.selectedWheel
          : base.selectedWheel,
      upgrades: {
        turbo: Math.max(0, Math.min(UPGRADE_SPECS.turbo.maxLevel, Number(rawUpgrades.turbo ?? 0))),
        coin_magnet: Math.max(
          0,
          Math.min(UPGRADE_SPECS.coin_magnet.maxLevel, Number(rawUpgrades.coin_magnet ?? 0)),
        ),
        armor: Math.max(0, Math.min(UPGRADE_SPECS.armor.maxLevel, Number(rawUpgrades.armor ?? 0))),
      },
      extraTimeCharges:
        typeof parsed.extraTimeCharges === 'number'
          ? Math.max(0, Math.floor(parsed.extraTimeCharges))
          : 0,
      districtStars:
        parsed.districtStars && typeof parsed.districtStars === 'object'
          ? parsed.districtStars
          : {},
      quests:
        Array.isArray(parsed.quests) && parsed.quests.length === 3
          ? parsed.quests
          : base.quests,
      nextFreeShield: Boolean(parsed.nextFreeShield),
    };
  } catch {
    return createDefaultProgression();
  }
}

export function saveProgression(prog: PlayerProgression): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prog));
  } catch {
    // Ignore storage quota errors in sandboxed iframes
  }
}

export function incrementQuestProgress(
  prog: PlayerProgression,
  kind: QuestKind,
  amount: number = 1,
): PlayerProgression {
  let changed = false;
  const nextQuests = prog.quests.map((q) => {
    if (q.kind !== kind || q.claimed || q.progress >= q.target) return q;
    changed = true;
    return {
      ...q,
      progress: Math.min(q.target, q.progress + amount),
    };
  });
  return changed ? { ...prog, quests: nextQuests } : prog;
}

export function claimQuest(
  prog: PlayerProgression,
  questId: string,
): PlayerProgression {
  const idx = prog.quests.findIndex((q) => q.id === questId);
  if (idx === -1) return prog;
  const q = prog.quests[idx];
  if (q.claimed || q.progress < q.target) return prog;

  // Replace claimed quest with a fresh rotating quest so players always have goals!
  const usedKinds = new Set(prog.quests.map((item) => item.kind));
  const replacementTpl =
    QUEST_TEMPLATES.find((t) => !usedKinds.has(t.kind)) ??
    QUEST_TEMPLATES[(idx + 2) % QUEST_TEMPLATES.length];

  const nextQuests = [...prog.quests];
  nextQuests[idx] = {
    id: `quest-${Date.now()}-${idx}-${replacementTpl.kind}`,
    kind: replacementTpl.kind,
    title: replacementTpl.title,
    progress: 0,
    target: replacementTpl.target,
    rewardCoins: replacementTpl.rewardCoins,
    claimed: false,
  };

  return {
    ...prog,
    coins: prog.coins + q.rewardCoins,
    quests: nextQuests,
  };
}

export function purchaseOrSelectVehicle(
  prog: PlayerProgression,
  vehicleId: VehicleId,
): { next: PlayerProgression; purchased: boolean; success: boolean } {
  const spec = VEHICLE_SPECS[vehicleId];
  if (!spec) return { next: prog, purchased: false, success: false };
  if (prog.unlockedVehicles.includes(vehicleId)) {
    return {
      next: { ...prog, selectedVehicle: vehicleId },
      purchased: false,
      success: true,
    };
  }
  if (prog.coins < spec.costCoins) {
    return { next: prog, purchased: false, success: false };
  }
  return {
    next: {
      ...prog,
      coins: prog.coins - spec.costCoins,
      unlockedVehicles: [...prog.unlockedVehicles, vehicleId],
      selectedVehicle: vehicleId,
    },
    purchased: true,
    success: true,
  };
}

export function purchaseOrSelectTopper(
  prog: PlayerProgression,
  topperId: TopperId,
): { next: PlayerProgression; purchased: boolean; success: boolean } {
  const spec = TOPPER_SPECS[topperId];
  if (!spec) return { next: prog, purchased: false, success: false };
  if (prog.unlockedToppers.includes(topperId)) {
    return {
      next: { ...prog, selectedTopper: topperId },
      purchased: false,
      success: true,
    };
  }
  if (prog.coins < spec.costCoins) {
    return { next: prog, purchased: false, success: false };
  }
  return {
    next: {
      ...prog,
      coins: prog.coins - spec.costCoins,
      unlockedToppers: [...prog.unlockedToppers, topperId],
      selectedTopper: topperId,
    },
    purchased: true,
    success: true,
  };
}

export function purchaseOrSelectPaint(
  prog: PlayerProgression,
  paintId: PaintId,
): { next: PlayerProgression; purchased: boolean; success: boolean } {
  const spec = PAINT_SPECS[paintId];
  if (!spec) return { next: prog, purchased: false, success: false };
  if (prog.unlockedPaints.includes(paintId)) {
    return {
      next: { ...prog, selectedPaint: paintId },
      purchased: false,
      success: true,
    };
  }
  if (prog.coins < spec.costCoins) {
    return { next: prog, purchased: false, success: false };
  }
  return {
    next: {
      ...prog,
      coins: prog.coins - spec.costCoins,
      unlockedPaints: [...prog.unlockedPaints, paintId],
      selectedPaint: paintId,
    },
    purchased: true,
    success: true,
  };
}

export function purchaseOrSelectWheel(
  prog: PlayerProgression,
  wheelId: WheelStyleId,
): { next: PlayerProgression; purchased: boolean; success: boolean } {
  const spec = WHEEL_SPECS[wheelId];
  if (!spec) return { next: prog, purchased: false, success: false };
  if (prog.unlockedWheels.includes(wheelId)) {
    return {
      next: { ...prog, selectedWheel: wheelId },
      purchased: false,
      success: true,
    };
  }
  if (prog.coins < spec.costCoins) {
    return { next: prog, purchased: false, success: false };
  }
  return {
    next: {
      ...prog,
      coins: prog.coins - spec.costCoins,
      unlockedWheels: [...prog.unlockedWheels, wheelId],
      selectedWheel: wheelId,
    },
    purchased: true,
    success: true,
  };
}

export function purchaseUpgrade(
  prog: PlayerProgression,
  upgradeId: ShopUpgradeId,
): { next: PlayerProgression; success: boolean; newLevel: number } {
  const spec = UPGRADE_SPECS[upgradeId];
  if (!spec) return { next: prog, success: false, newLevel: 0 };
  const currentLvl = prog.upgrades[upgradeId] ?? 0;
  if (currentLvl >= spec.maxLevel) {
    return { next: prog, success: false, newLevel: currentLvl };
  }
  const cost = spec.costs[currentLvl] ?? 99999;
  if (prog.coins < cost) {
    return { next: prog, success: false, newLevel: currentLvl };
  }
  const newLevel = currentLvl + 1;
  return {
    next: {
      ...prog,
      coins: prog.coins - cost,
      upgrades: {
        ...prog.upgrades,
        [upgradeId]: newLevel,
      },
    },
    success: true,
    newLevel,
  };
}

export function purchaseShopConsumable(
  prog: PlayerProgression,
  itemId: ShopItemId,
): { next: PlayerProgression; success: boolean } {
  const spec = SHOP_CONSUMABLE_SPECS[itemId];
  if (!spec || prog.coins < spec.costCoins) {
    return { next: prog, success: false };
  }
  if (itemId === 'start_shield') {
    if (prog.nextFreeShield) return { next: prog, success: false };
    return {
      next: {
        ...prog,
        coins: prog.coins - spec.costCoins,
        nextFreeShield: true,
      },
      success: true,
    };
  }
  if (itemId === 'extra_time') {
    return {
      next: {
        ...prog,
        coins: prog.coins - spec.costCoins,
        extraTimeCharges: prog.extraTimeCharges + 1,
      },
      success: true,
    };
  }
  // repair_kit ditangani juga di App/GameCanvas untuk memulihkan +1 HP jika sedang bermain
  return {
    next: {
      ...prog,
      coins: prog.coins - spec.costCoins,
    },
    success: true,
  };
}

export interface SpinWheelSlice {
  index: number;
  label: string;
  detail: string;
  colorHex: string;
  coinsAward: number;
  grantsShield: boolean;
}

export const SPIN_WHEEL_SLICES: SpinWheelSlice[] = [
  {
    index: 0,
    label: '+150 Koin',
    detail: 'Kantong Tip Kurir',
    colorHex: '#ff3b3b',
    coinsAward: 150,
    grantsShield: false,
  },
  {
    index: 1,
    label: 'Perisai Bumper',
    detail: 'Perisai Gratis Shift Berikutnya + 80 Koin',
    colorHex: '#2ee54d',
    coinsAward: 80,
    grantsShield: true,
  },
  {
    index: 2,
    label: '+300 Koin',
    detail: 'Bonus Rute Ekspres',
    colorHex: '#ffdf24',
    coinsAward: 300,
    grantsShield: false,
  },
  {
    index: 3,
    label: '+180 Koin',
    detail: 'Hadiah Prangko Pelabuhan',
    colorHex: '#38bdf8',
    coinsAward: 180,
    grantsShield: false,
  },
  {
    index: 4,
    label: '+500 JACKPOT!',
    detail: 'Brankas Emas Pengiriman',
    colorHex: '#f97316',
    coinsAward: 500,
    grantsShield: false,
  },
  {
    index: 5,
    label: 'Perisai + 200',
    detail: 'Paket Awal Anti Bentur',
    colorHex: '#a855f7',
    coinsAward: 200,
    grantsShield: true,
  },
];

export const SPIN_COST_COINS = 200;

export function executeLuckySpin(
  prog: PlayerProgression,
  rngValue: number = Math.random(),
): {
  next: PlayerProgression;
  slice: SpinWheelSlice | null;
  usedToken: boolean;
} {
  const canUseToken = prog.spinTokens > 0;
  if (!canUseToken && prog.coins < SPIN_COST_COINS) {
    return { next: prog, slice: null, usedToken: false };
  }
  const idx =
    Math.floor(Math.max(0, Math.min(0.9999, rngValue)) * SPIN_WHEEL_SLICES.length);
  const slice = SPIN_WHEEL_SLICES[idx];

  const baseCoins = canUseToken ? prog.coins : prog.coins - SPIN_COST_COINS;
  return {
    next: {
      ...prog,
      spinTokens: canUseToken ? prog.spinTokens - 1 : prog.spinTokens,
      coins: baseCoins + slice.coinsAward,
      nextFreeShield: prog.nextFreeShield || slice.grantsShield,
    },
    slice,
    usedToken: canUseToken,
  };
}

export function computeRunRewards(
  outcome: OutcomeKind,
  score: number,
  deliveredCount: number,
  ticketsCount: number,
  timeRemainingSec: number,
): { coinsEarned: number; starsEarned: number; earnedSpinToken: boolean } {
  if (outcome !== OutcomeKind.Victory) {
    const consolation = Math.max(25, deliveredCount * 28 + Math.floor(score * 0.06));
    return {
      coinsEarned: consolation,
      starsEarned: 0,
      earnedSpinToken: false,
    };
  }

  let stars = 1;
  if (ticketsCount === 0 || timeRemainingSec >= 14) stars = 2;
  if (ticketsCount === 0 && timeRemainingSec >= 12) stars = 3;

  const coinsEarned = Math.round(140 + score * 0.14 + stars * 45);
  return {
    coinsEarned,
    starsEarned: stars,
    earnedSpinToken: true,
  };
}
