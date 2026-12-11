import type { Language } from '../types/ecommerce';

export type InfoPageKey = 'about' | 'delivery' | 'returns' | 'faq' | 'contact' | 'privacy' | 'terms' | 'not-found';

interface InfoPagesProps {
  page: InfoPageKey;
  lang: Language;
  onGoHome: () => void;
  onGoCatalog: () => void;
}

export function InfoPages({ page, lang, onGoHome, onGoCatalog }: InfoPagesProps) {
  const content: Record<InfoPageKey, Record<Language, { title: string; body: string[] }>> = {
    about: {
      uz: {
        title: 'QorBobo Atelier Haqida',
        body: [
          "QorBobo — O'zbekistondagi premium Yangi Yil archalari, qo'lda ishlangan shisha bezaklar va sovg'a to'plamlari uyi.",
          "Biz har bir oila bayramini unutilmas qilish uchun 16 ta yo'nalishda 1 000 dan ortiq saralangan mahsulotlarni taklif qilamiz.",
        ],
      },
      ru: {
        title: 'О компании QorBobo Atelier',
        body: [
          'QorBobo — дом премиальных новогодних елей, стеклянных игрушек ручной работы и подарочных боксов в Узбекистане.',
          'Мы собрали более 1 000 праздничных товаров в 16 категориях, чтобы каждый дом наполнился теплом и сказкой.',
        ],
      },
      en: {
        title: 'About QorBobo Atelier',
        body: [
          'QorBobo is Uzbekistan’s dedicated New Year atelier for Nordmann fir trees, hand-blown glass ornaments, and curated festive hampers.',
          'We curate over 1,000 seasonal items across 16 categories with transparent delivery and our interactive Christmas Tree Rewards experience.',
        ],
      },
    },
    delivery: {
      uz: {
        title: 'Yetkazib berish shartlari',
        body: [
          "Toshkent shahri bo'ylab standart kuryerlik xizmati 24 soat ichida (35 000 so'm; 1 000 000 so'mdan yuqori buyurtmalar bepul).",
          "Ekspress yetkazib berish 4 soat ichida amalga oshiriladi (75 000 so'm). Viloyatlarga 2–4 ish kuni ichida yetkaziladi.",
        ],
      },
      ru: {
        title: 'Условия доставки',
        body: [
          'Стандартная доставка по Ташкенту за 24 часа — 35 000 сум (бесплатно при заказе от 1 000 000 сум).',
          'Экспресс-доставка за 4 часа — 75 000 сум. Доставка в регионы Узбекистана занимает 2–4 рабочих дня.',
        ],
      },
      en: {
        title: 'Delivery Information',
        body: [
          'Standard Tashkent courier delivers within 24 hours (35,000 UZS, or complimentary on orders over 1,000,000 UZS).',
          'Express 4-hour courier is available across Tashkent (75,000 UZS). Regional deliveries arrive in 2–4 business days.',
        ],
      },
    },
    returns: {
      uz: {
        title: 'Qaytarish va almashtirish siyosati',
        body: [
          "Sifatida nuqson bo'lgan yoki shikastlangan mahsulotlarni 14 kun ichida chek bilan almashtirish yoki qaytarish mumkin.",
          "Buyurtma bekor qilinganda yoki qaytarilganda Archa o'yinidagi ballar avtomatik ravishda qayta hisoblanadi.",
        ],
      },
      ru: {
        title: 'Политика возврата и обмена',
        body: [
          'Товары с заводским дефектом или повреждением при доставке можно обменять или вернуть в течение 14 дней.',
          'При отмене или возврате заказа баллы Игры Ёлка автоматически пересчитываются.',
        ],
      },
      en: {
        title: 'Return & Refund Policy',
        body: [
          'Unopened seasonal goods or damaged items may be returned or exchanged within 14 days of delivery.',
          'When an order is cancelled or refunded, associated Christmas Tree Rewards points are automatically recalibrated.',
        ],
      },
    },
    faq: {
      uz: {
        title: 'Ko‘p so‘raladigan savollar',
        body: [
          "Archa o'yinida ball qanday beriladi? Har 10 000 so'm tasdiqlangan xarid uchun 1 ball beriladi.",
          "Kuponlarni qayerda kiritaman? Savatcha oynasida (masalan: YANGIYIL2026 yoki ARCHA15) kiritishingiz mumkin.",
        ],
      },
      ru: {
        title: 'Часто задаваемые вопросы',
        body: [
          'Как начисляются баллы в Игре Ёлка? Вы получаете 1 балл за каждые 10 000 сум подтвержденного заказа.',
          'Где ввести промокод? Введите код (например YANGIYIL2026) прямо в корзине перед оформлением.',
        ],
      },
      en: {
        title: 'Frequently Asked Questions',
        body: [
          'How do Tree Rewards points work? You earn 1 point for every 10,000 UZS on eligible orders.',
          'Where do I enter a coupon? Apply codes like YANGIYIL2026 or ARCHA15 inside the Cart drawer before checkout.',
        ],
      },
    },
    contact: {
      uz: {
        title: 'Aloqa va Do‘kon manzili',
        body: [
          "Manzil: Toshkent shahri, Yunusobod tumani, Amir Temur shoh ko'chasi, 42-uy.",
          "Telefon: +998 71 200 20 26 · Ish vaqti: Har kuni 09:00 dan 22:00 gacha.",
        ],
      },
      ru: {
        title: 'Контакты и адрес шоурума',
        body: [
          'Адрес: г. Ташкент, Юнусабадский район, проспект Амира Темура, 42.',
          'Телефон: +998 71 200 20 26 · Ежедневно с 09:00 до 22:00.',
        ],
      },
      en: {
        title: 'Contact & Boutique Showroom',
        body: [
          'Showroom: 42 Amir Temur Avenue, Yunusabad District, Tashkent, Uzbekistan.',
          'Concierge Phone: +998 71 200 20 26 · Open daily 09:00 – 22:00.',
        ],
      },
    },
    privacy: {
      uz: {
        title: 'Maxfiylik siyosati',
        body: [
          "Mijozlarning ism, telefon va manzil ma'lumotlari faqat buyurtmalarni yetkazib berish va xizmat ko'rsatish uchun ishlatiladi.",
        ],
      },
      ru: {
        title: 'Политика конфиденциальности',
        body: [
          'Персональные данные клиентов используются исключительно для доставки заказов и учета бонусных баллов.',
        ],
      },
      en: {
        title: 'Privacy Policy',
        body: [
          'Customer contact and delivery records are strictly isolated and used exclusively for order fulfillment and reward synchronization.',
        ],
      },
    },
    terms: {
      uz: {
        title: 'Foydalanish shartlari',
        body: [
          "Barcha narxlar O'zbekiston so'mida (UZS) ko'rsatilgan. Yakuniy to'lov summasi va chegirmalar serverda tasdiqlanadi.",
        ],
      },
      ru: {
        title: 'Условия использования',
        body: [
          'Все цены указаны в узбекских сумах (UZS). Итоговые суммы и скидки проверяются на сервере.',
        ],
      },
      en: {
        title: 'Terms & Conditions',
        body: [
          'All catalog prices are displayed in UZS. Final order totals, coupons, and reward points are calculated server-side.',
        ],
      },
    },
    'not-found': {
      uz: {
        title: '404 — Sahifa topilmadi',
        body: ["Kechirasiz, siz izlayotgan sahifa mavjud emas yoki ko'chirilgan."],
      },
      ru: {
        title: '404 — Страница не найдена',
        body: ['К сожалению, запрашиваемая страница не существует.'],
      },
      en: {
        title: '404 — Page Not Found',
        body: ['The page you requested could not be found.'],
      },
    },
  };

  const entry = content[page][lang];

  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <div className="border border-[#123C2D]/15 bg-white p-8">
        <h1 className="font-display text-4xl font-bold text-[#101B19]">{entry.title}</h1>
        <div className="mt-6 space-y-4 text-base leading-relaxed text-[#101B19]/80">
          {entry.body.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onGoHome}
            className="bg-[#123C2D] px-5 py-2.5 text-xs font-semibold text-[#FFF8EC]"
          >
            {lang === 'uz' ? 'Bosh sahifa' : lang === 'ru' ? 'На главную' : 'Return Home'}
          </button>
          <button
            type="button"
            onClick={onGoCatalog}
            className="border border-[#123C2D]/25 px-5 py-2.5 text-xs font-semibold text-[#123C2D]"
          >
            {lang === 'uz' ? 'Katalog' : lang === 'ru' ? 'Каталог' : 'Browse Catalog'}
          </button>
        </div>
      </div>
    </section>
  );
}
