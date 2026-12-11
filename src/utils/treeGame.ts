import type {
  BonusReward,
  OrderRecord,
  TreeLevel,
  TreeOrnament,
  TreeProgress,
} from '../types/ecommerce';
import { calculatePointsForAmount, isOrderEligibleForRewards } from './commerce';

export const TREE_LEVELS: TreeLevel[] = [
  {
    level: 1,
    minPoints: 0,
    name: {
      uz: '1-daraja — Kichik Archa',
      ru: 'Уровень 1 — Маленькая Ёлочка',
      en: 'Level 1 — Little Christmas Tree',
    },
    badge: {
      uz: 'Yangi Yil Boshlovchisi',
      ru: 'Начинающий Праздник',
      en: 'Winter Initiate',
    },
    perks: {
      uz: 'Har bir xariddan ball yig‘ishni boshlang',
      ru: 'Начните копить баллы с каждого заказа',
      en: 'Start earning points on every verified order',
    },
  },
  {
    level: 2,
    minPoints: 50,
    name: {
      uz: '2-daraja — Bayramona Archa',
      ru: 'Уровень 2 — Праздничная Ёлка',
      en: 'Level 2 — Festive Tree',
    },
    badge: {
      uz: 'Bayram Mehmoni',
      ru: 'Гость Праздника',
      en: 'Festive Patron',
    },
    perks: {
      uz: 'Bepul bayramona o‘rash va chiroqlar ochiladi',
      ru: 'Бесплатная подарочная упаковка и гирлянды',
      en: 'Unlocks complimentary gift wrapping & warm lights',
    },
  },
  {
    level: 3,
    minPoints: 150,
    name: {
      uz: '3-daraja — Oltin Archa',
      ru: 'Уровень 3 — Золотая Ёлка',
      en: 'Level 3 — Golden Christmas Tree',
    },
    badge: {
      uz: 'Oltin Ziyofat A’zosi',
      ru: 'Золотой Участник',
      en: 'Golden Patron',
    },
    perks: {
      uz: 'Bepul kuryer yetkazib berish va oltin bezaklar',
      ru: 'Бесплатная доставка и золотые украшения',
      en: 'Unlocks free courier delivery & gilded ornaments',
    },
  },
  {
    level: 4,
    minPoints: 300,
    name: {
      uz: '4-daraja — Sehrli Archa',
      ru: 'Уровень 4 — Волшебная Ёлка',
      en: 'Level 4 — Magical Christmas Tree',
    },
    badge: {
      uz: 'Qishki Sehrgar',
      ru: 'Зимний Волшебник',
      en: 'Winter Enchantment',
    },
    perks: {
      uz: '15% maxsus ARCHA15 kuponi va qo‘shimcha sovg‘alar',
      ru: 'Специальный купон 15% ARCHA15 и подарки',
      en: 'Unlocks exclusive 15% seasonal coupon & gifts',
    },
  },
  {
    level: 5,
    minPoints: 500,
    name: {
      uz: '5-daraja — Shohona Yakuniy Archa',
      ru: 'Уровень 5 — Королевская Главная Ёлка',
      en: 'Level 5 — Ultimate Christmas Tree',
    },
    badge: {
      uz: 'QorBobo VIP Elchisi',
      ru: 'VIP Посол QorBobo',
      en: 'Grand Atelier Patron',
    },
    perks: {
      uz: 'To‘liq yoritilgan shohona archa va bepul VIP sovg‘a',
      ru: 'Полностью украшенная королевская елка и VIP-подарок',
      en: 'Full illuminated tree experience + complimentary VIP gift',
    },
  },
];

export const DEFAULT_ORNAMENTS: TreeOrnament[] = [
  {
    id: 'orn-ribbon',
    slot: 1,
    x: 50,
    y: 72,
    type: 'ribbon',
    requiredPoints: 20,
    levelRequired: 1,
    name: { uz: 'Qizil Ipak Lentasi', ru: 'Красная Шелковая Лента', en: 'Crimson Silk Ribbon' },
    description: { uz: 'Archa shoxlarini bezovchi baxmal lenta', ru: 'Бархатная лента для ветвей елки', en: 'Hand-tied crimson ribbon along lower boughs' },
    rewardText: { uz: '+10 bonus ball', ru: '+10 бонусных баллов', en: '+10 bonus points' },
  },
  {
    id: 'orn-ball-red',
    slot: 2,
    x: 38,
    y: 62,
    type: 'ball_red',
    requiredPoints: 40,
    levelRequired: 1,
    name: { uz: 'Yoqut Qizil Shar', ru: 'Рубиновый Шар', en: 'Ruby Glass Bauble' },
    description: { uz: 'Qo‘lda puflangan shisha bezak', ru: 'Стеклянный шар ручной работы', en: 'Hand-blown ruby glass ornament' },
    rewardText: { uz: 'Maxsus tabrik otkritkasi', ru: 'Подарочная открытка', en: 'Complimentary greeting card' },
  },
  {
    id: 'orn-lights',
    slot: 3,
    x: 50,
    y: 54,
    type: 'lights',
    requiredPoints: 50,
    levelRequired: 2,
    name: { uz: 'Oltin Girlyanda Chiroqlari', ru: 'Теплая Золотая Гирлянда', en: 'Warm Golden Fairy Lights' },
    description: { uz: 'Archangizni issiq oltin nur bilan yoritadi', ru: 'Освещает елку теплым золотым светом', en: 'Illuminates the entire tree in warm candlelight' },
    rewardText: { uz: 'Bepul bayram o‘rashi', ru: 'Бесплатная упаковка подарка', en: 'Free festive gift wrapping' },
  },
  {
    id: 'orn-bell',
    slot: 4,
    x: 62,
    y: 60,
    type: 'bell',
    requiredPoints: 80,
    levelRequired: 2,
    name: { uz: 'Latun Qo‘ng‘iroqcha', ru: 'Латунный Колокольчик', en: 'Antique Brass Bell' },
    description: { uz: 'Yangi yil ohangini taratuvchi qo‘ng‘iroq', ru: 'Праздничный звонкий колокольчик', en: 'Resonant brass bell for holiday fortune' },
    rewardText: { uz: '50 000 so‘m kupon (QORBOBO10)', ru: 'Купон 50 000 сум', en: '50,000 UZS voucher' },
  },
  {
    id: 'orn-gift',
    slot: 5,
    x: 34,
    y: 84,
    type: 'gift',
    requiredPoints: 120,
    levelRequired: 2,
    name: { uz: 'Archa Tagidagi Sovg‘a', ru: 'Подарок под Ёлкой', en: 'Tree-Base Gift Parcel' },
    description: { uz: 'Oltin lentali sovg‘a qutisi', ru: 'Коробка с золотым бантом', en: 'Wrapped luxury parcel beneath the tree' },
    rewardText: { uz: '12% chegirma kodi', ru: 'Скидка 12%', en: '12% seasonal discount' },
  },
  {
    id: 'orn-ball-gold',
    slot: 6,
    x: 57,
    y: 44,
    type: 'ball_gold',
    requiredPoints: 150,
    levelRequired: 3,
    name: { uz: '24K Oltin Shar', ru: 'Золотой Шар 24К', en: 'Gilded Gold Bauble' },
    description: { uz: 'Oltin suvi yugurtirilgan nafis shar', ru: 'Изящный шар с позолотой', en: '24k gold-leaf finished glass sphere' },
    rewardText: { uz: 'Bepul kuryer yetkazish', ru: 'Бесплатная доставка курьером', en: 'Free courier delivery unlocked' },
  },
  {
    id: 'orn-garland',
    slot: 7,
    x: 45,
    y: 38,
    type: 'garland',
    requiredPoints: 220,
    levelRequired: 3,
    name: { uz: 'Marvarid Zanjir Bezak', ru: 'Жемчужная Гирлянда', en: 'Pearl & Gold Garland' },
    description: { uz: 'Shoxlar bo‘ylab tizilgan marvarid tizmasi', ru: 'Нить жемчуга и золота', en: 'Draped pearl and brass garland' },
    rewardText: { uz: 'Eksklyuziv kolleksiya ruxsati', ru: 'Доступ к лимитированным наборам', en: 'Limited collection early access' },
  },
  {
    id: 'orn-snowflake',
    slot: 8,
    x: 61,
    y: 32,
    type: 'snowflake',
    requiredPoints: 300,
    levelRequired: 4,
    name: { uz: 'Billur Qor Parchasi', ru: 'Хрустальная Снежинка', en: 'Crystal Snowflake' },
    description: { uz: 'Nur sochuvchi billur qor parchasi', ru: 'Сияющая хрустальная снежинка', en: 'Prism crystal winter snowflake' },
    rewardText: { uz: '15% VIP chegirma (ARCHA15)', ru: 'VIP скидка 15%', en: '15% VIP coupon unlocked' },
  },
  {
    id: 'orn-angel',
    slot: 9,
    x: 41,
    y: 26,
    type: 'angel',
    requiredPoints: 400,
    levelRequired: 4,
    name: { uz: 'Qishki Farishta Haykalchasi', ru: 'Золотой Ангел', en: 'Gilded Winter Angel' },
    description: { uz: 'Bayramona tinchlik va baxt ramzi', ru: 'Символ уюта и благополучия', en: 'Artisan brass holiday angel' },
    rewardText: { uz: 'Bepul qo‘shimcha sham sovg‘asi', ru: 'Бесплатная ароматическая свеча', en: 'Complimentary holiday candle' },
  },
  {
    id: 'orn-star-top',
    slot: 10,
    x: 50,
    y: 11,
    type: 'star_top',
    requiredPoints: 500,
    levelRequired: 5,
    name: { uz: 'Shohona Porloq Yulduz', ru: 'Королевская Звезда на Верхушку', en: 'Grand Glowing Crown Star' },
    description: { uz: 'Archa cho‘qqisidagi eng oliy bezak', ru: 'Главная звезда на вершине елки', en: 'Radiant crown star atop your tree' },
    rewardText: { uz: 'VIP QorBobo Elchisi nishoni va sovg‘a', ru: 'Статус VIP и подарочный бокс', en: 'VIP Ambassador badge & luxury gift' },
  },
];

export const DEFAULT_BONUS_REWARDS: Omit<BonusReward, 'unlocked'>[] = [
  {
    id: 'rew-wrap',
    requiredPoints: 50,
    code: 'FREE_WRAP',
    title: { uz: 'Bepul Bayram O‘rashi', ru: 'Бесплатная Упаковка', en: 'Free Luxury Gift Wrapping' },
    description: { uz: '50+ ball to‘planganda har bir buyurtmada bepul qadoqlash', ru: 'От 50 баллов — бесплатная упаковка', en: 'Complimentary silk-ribbon wrapping at 50+ pts' },
  },
  {
    id: 'rew-delivery',
    requiredPoints: 150,
    code: 'FREE_DELIVERY',
    title: { uz: 'Bepul Kuryer Yetkazish', ru: 'Бесплатная Доставка', en: 'Free Standard Delivery' },
    description: { uz: '150+ ball to‘planganda Toshkent bo‘ylab bepul kuryer', ru: 'От 150 баллов — бесплатная доставка', en: 'Free Tashkent courier delivery at 150+ pts' },
  },
  {
    id: 'rew-coupon',
    requiredPoints: 300,
    code: 'ARCHA15',
    title: { uz: '15% Maxsus Kupon (ARCHA15)', ru: 'Купон 15% (ARCHA15)', en: '15% Exclusive Voucher (ARCHA15)' },
    description: { uz: '300+ ball to‘planganda 800 000 so‘mdan yuqori xaridlarga 15%', ru: 'От 300 баллов — скидка 15% на заказы', en: '15% off orders over 800,000 UZS at 300+ pts' },
  },
  {
    id: 'rew-vip',
    requiredPoints: 500,
    code: 'VIP_GIFT',
    title: { uz: 'VIP Bepul Sovg‘a To‘plami', ru: 'VIP Подарок к Заказу', en: 'Complimentary VIP Gift Box' },
    description: { uz: '500+ ball to‘planganda har bir yirik buyurtmaga maxsus sovg‘a', ru: 'От 500 баллов — подарок к каждому заказу', en: 'Complimentary artisanal candle & card at 500+ pts' },
  },
];

export function computeTreeProgressFromPoints(
  points: number,
  lifetimeSpent: number,
  eligibleOrderCount: number,
  ornaments: TreeOrnament[] = DEFAULT_ORNAMENTS,
  levels: TreeLevel[] = TREE_LEVELS,
): TreeProgress {
  const safePoints = Math.max(0, Math.floor(points));
  const sortedLevels = [...levels].sort((a, b) => a.minPoints - b.minPoints);

  let currentLevel = sortedLevels[0];
  let nextLevel: TreeLevel | null = null;
  for (let i = 0; i < sortedLevels.length; i++) {
    if (safePoints >= sortedLevels[i].minPoints) {
      currentLevel = sortedLevels[i];
      nextLevel = sortedLevels[i + 1] ?? null;
    }
  }

  const sortedOrnaments = [...ornaments].sort((a, b) => a.requiredPoints - b.requiredPoints);
  const unlockedOrnaments = sortedOrnaments.filter((o) => safePoints >= o.requiredPoints);
  const lockedOrnaments = sortedOrnaments.filter((o) => safePoints < o.requiredPoints);
  const nextOrnament = lockedOrnaments[0] ?? null;

  let progressToNextLevelPct = 100;
  if (nextLevel) {
    const span = Math.max(1, nextLevel.minPoints - currentLevel.minPoints);
    progressToNextLevelPct = Math.min(100, Math.max(0, Math.round(((safePoints - currentLevel.minPoints) / span) * 100)));
  }

  const availableRewards: BonusReward[] = DEFAULT_BONUS_REWARDS.map((r) => ({
    ...r,
    unlocked: safePoints >= r.requiredPoints,
  }));

  return {
    points: safePoints,
    lifetimeSpent: Math.max(0, lifetimeSpent),
    eligibleOrderCount: Math.max(0, eligibleOrderCount),
    level: currentLevel,
    nextLevel,
    unlockedOrnaments,
    lockedOrnaments,
    nextOrnament,
    progressToNextLevelPct,
    availableRewards,
  };
}

export function computeTreeProgressFromOrders(
  orders: Pick<OrderRecord, 'grandTotal' | 'status' | 'paymentStatus'>[],
  bonusAdjustmentPoints = 0,
  ornaments: TreeOrnament[] = DEFAULT_ORNAMENTS,
): TreeProgress {
  let points = bonusAdjustmentPoints;
  let lifetimeSpent = 0;
  let eligibleOrderCount = 0;

  for (const order of orders) {
    if (!isOrderEligibleForRewards(order)) continue;
    points += calculatePointsForAmount(order.grandTotal);
    lifetimeSpent += order.grandTotal;
    eligibleOrderCount += 1;
  }

  return computeTreeProgressFromPoints(points, lifetimeSpent, eligibleOrderCount, ornaments);
}
