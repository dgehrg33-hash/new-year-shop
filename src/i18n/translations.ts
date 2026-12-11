import type { Language } from '../types/ecommerce';

export const UI_COPY: Record<
  Language,
  {
    brand: string;
    promoStrip: string;
    reducedMotionOn: string;
    reducedMotionOff: string;
    nav: {
      home: string;
      catalog: string;
      giftFinder: string;
      treeGame: string;
      account: string;
      admin: string;
      cart: string;
    };
    hero: {
      kicker: string;
      headline: string;
      subheadline: string;
      shopNow: string;
      exploreGifts: string;
      playGame: string;
      countdownLabel: string;
      days: string;
      hours: string;
      minutes: string;
      seconds: string;
    };
    sections: {
      featuredTitle: string;
      featuredSubtitle: string;
      viewAllCatalog: string;
      categoriesTitle: string;
      gameTitle: string;
      gameSubtitle: string;
      gameCta: string;
      reviewsTitle: string;
      newsletterTitle: string;
      newsletterSubtitle: string;
      newsletterPlaceholder: string;
      newsletterBtn: string;
      newsletterSuccess: string;
      benefits: { title: string; desc: string }[];
    };
    catalog: {
      title: string;
      subtitle: string;
      searchPlaceholder: string;
      allCategories: string;
      onlyDiscount: string;
      inStockOnly: string;
      minRating: string;
      sortLabel: string;
      sortFeatured: string;
      sortPriceAsc: string;
      sortPriceDesc: string;
      sortRating: string;
      sortBestseller: string;
      showing: string;
      outOfStock: string;
      inStock: string;
      addToCart: string;
      added: string;
      wishlist: string;
      wishlisted: string;
      noResults: string;
      resetFilters: string;
      prevPage: string;
      nextPage: string;
    };
    product: {
      backToCatalog: string;
      sku: string;
      reviews: string;
      specs: string;
      quantity: string;
      addToCart: string;
      buyNow: string;
      deliveryInfo: string;
      deliveryDesc: string;
      related: string;
      recentlyViewed: string;
      zoomHint: string;
      writeReview: string;
      reviewAuthor: string;
      reviewComment: string;
      submitReview: string;
    };
    cart: {
      title: string;
      emptyTitle: string;
      emptyDesc: string;
      continueShopping: string;
      subtotal: string;
      productSavings: string;
      couponLabel: string;
      couponPlaceholder: string;
      applyCoupon: string;
      couponApplied: string;
      couponInvalid: string;
      giftWrap: string;
      delivery: string;
      free: string;
      total: string;
      estimatedPoints: string;
      checkoutBtn: string;
      clearCart: string;
      remove: string;
    };
    checkout: {
      title: string;
      customerInfo: string;
      fullName: string;
      phone: string;
      city: string;
      district: string;
      address: string;
      notes: string;
      deliveryMethod: string;
      courier: string;
      express: string;
      pickup: string;
      paymentMethod: string;
      demoCard: string;
      paymeAdapter: string;
      clickAdapter: string;
      cod: string;
      demoPaymentNotice: string;
      placeOrder: string;
      processing: string;
      orderSuccessTitle: string;
      orderSuccessSubtitle: string;
      orderNumber: string;
      pointsEarned: string;
      trackOrder: string;
      viewTreeGame: string;
    };
    game: {
      title: string;
      subtitle: string;
      currentLevel: string;
      earnedPoints: string;
      nextMilestone: string;
      allUnlocked: string;
      ornamentsTitle: string;
      rewardsTitle: string;
      unlockedLabel: string;
      lockedLabel: string;
      requiresPts: string;
      syncNotice: string;
      simulateHint: string;
      sparkleMsg: string;
    };
    account: {
      title: string;
      signInGoogle: string;
      signOut: string;
      registerTab: string;
      loginTab: string;
      email: string;
      password: string;
      name: string;
      submitLogin: string;
      submitRegister: string;
      profileTab: string;
      ordersTab: string;
      wishlistTab: string;
      addressesTab: string;
      treeTab: string;
      bonusTab: string;
      noOrders: string;
      saveAddress: string;
    };
    admin: {
      title: string;
      claimTitle: string;
      claimSubtitle: string;
      loginSubtitle: string;
      passcodeLabel: string;
      claimBtn: string;
      loginBtn: string;
      overviewTab: string;
      productsTab: string;
      ordersTab: string;
      customersTab: string;
      gameTab: string;
      marketingTab: string;
      logsTab: string;
      totalSales: string;
      totalOrders: string;
      totalProducts: string;
      lowStock: string;
      addProduct: string;
      save: string;
      delete: string;
    };
    footer: {
      about: string;
      delivery: string;
      returns: string;
      faq: string;
      contact: string;
      privacy: string;
      terms: string;
      copyright: string;
    };
  }
> = {
  uz: {
    brand: 'QorBobo',
    promoStrip: "1 000 000 so'mdan ortiq xaridlarga Toshkent bo'ylab bepul yetkazish",
    reducedMotionOn: 'Animatsiya: Kam',
    reducedMotionOff: 'Animatsiya: Faol',
    nav: {
      home: 'Bosh sahifa',
      catalog: 'Katalog',
      giftFinder: "Sovg'a tanlash",
      treeGame: "Archa o'yini",
      account: 'Kabinet',
      admin: 'Admin',
      cart: 'Savatcha',
    },
    hero: {
      kicker: '2026–2027 Qishki Kolleksiya · Toshkent',
      headline: 'Yangi Yilni Sehrliga Aylantiring!',
      subheadline:
        "Shohona Nordmann archalari, qo'lda ishlangan shisha o'yinchoqlar va bayram sovg'alari — har bir xaridda shaxsiy Archangizni bezang.",
      shopNow: 'Xaridni boshlash',
      exploreGifts: "Sovg'alarni ko'rish",
      playGame: "Archa o'yiniga o'tish",
      countdownLabel: 'Yangi Yil kechasigacha',
      days: 'Kun',
      hours: 'Soat',
      minutes: 'Daqiqa',
      seconds: 'Soniya',
    },
    sections: {
      featuredTitle: 'Tanlangan Yangi Yil Kolleksiyasi',
      featuredSubtitle: 'Eng mashhur bayram archalari, bezaklari va sovg‘a to‘plamlari.',
      viewAllCatalog: "1 000+ mahsulotni ko'rish",
      categoriesTitle: "16 ta bayram yo'nalishi",
      gameTitle: "Shaxsiy Yangi Yil Archangizni bezang",
      gameSubtitle:
        "Har 10 000 so'm xarid uchun 1 ball to'plang. 5 ta daraja va 10 ta shaffof yutuq bezagini ochib, bepul yetkazish va maxsus chegirmalarga ega bo'ling.",
      gameCta: "O'yin va yutuqlarni ochish",
      reviewsTitle: 'Mijozlarimiz fikrlari',
      newsletterTitle: 'Bayram yangiliklaridan xabardor bo‘ling',
      newsletterSubtitle: "Chegirma kuponlari va cheklangan kolleksiyalar haqida birinchi bo'lib biling.",
      newsletterPlaceholder: 'Elektron pochtangizni kiriting',
      newsletterBtn: "Obuna bo'lish",
      newsletterSuccess: "Rahmat! Yangi Yil yangiliklariga muvaffaqiyatli obuna bo'ldingiz.",
      benefits: [
        { title: 'Tezkor yetkazish', desc: "Toshkent bo'ylab 24 soat ichida, viloyatlarga 2–4 kunda yetkazib beramiz." },
        { title: 'Kafolatlangan sifat', desc: "Qo'lda saralangan bezaklar, xavfsiz LED chiroqlar va sertifikatlangan sovg'alar." },
        { title: 'Archa bonus tizimi', desc: "Shaffof ballar, bepul qadoqlash va haqiqiy xaridlar bilan bog'langan mukofotlar." },
      ],
    },
    catalog: {
      title: 'Yangi Yil Katalogi',
      subtitle: '16 ta toifa bo‘yicha 1 000 dan ortiq bayram mahsulotlari',
      searchPlaceholder: "Mahsulot nomi, SKU yoki toifa bo'yicha qidirish...",
      allCategories: 'Barcha toifalar',
      onlyDiscount: 'Faqat chegirmadagilar',
      inStockOnly: 'Sotuvda bor',
      minRating: 'Minimal reyting',
      sortLabel: 'Saralash',
      sortFeatured: 'Tavsiya etilgan',
      sortPriceAsc: 'Narx: arzondan qimmatga',
      sortPriceDesc: 'Narx: qimmatdan arzonga',
      sortRating: 'Yuqori baholangan',
      sortBestseller: "Ko'p sotilgan",
      showing: "Ko'rsatilmoqda",
      outOfStock: 'Tugagan',
      inStock: 'Mavjud',
      addToCart: "Savatchaga qo'shish",
      added: "Qo'shildi",
      wishlist: 'Tanlanganlarga',
      wishlisted: 'Saqlangan',
      noResults: "So'rovingiz bo'yicha mahsulot topilmadi.",
      resetFilters: 'Filtrlarni tozalash',
      prevPage: 'Oldingi',
      nextPage: 'Keyingi',
    },
    product: {
      backToCatalog: 'Katalogga qaytish',
      sku: 'Artikul',
      reviews: 'ta sharh',
      specs: 'Xususiyatlari',
      quantity: 'Miqdor',
      addToCart: "Savatchaga qo'shish",
      buyNow: 'Hoziroq xarid qilish',
      deliveryInfo: "Yetkazib berish ma'lumoti",
      deliveryDesc: "Toshkent shahrida kuryer orqali 35 000 so'm (1 mln so'mdan bepul). Ekspress 4 soatda yetkazish mavjud.",
      related: "O'xshash mahsulotlar",
      recentlyViewed: "Yaqinda ko'rilganlar",
      zoomHint: 'Kattalashtirish uchun rasm ustiga bosing',
      writeReview: 'Sharh qoldirish',
      reviewAuthor: 'Ismingiz',
      reviewComment: 'Fikringiz',
      submitReview: 'Sharhni yuborish',
    },
    cart: {
      title: 'Savatcha',
      emptyTitle: 'Savatchangiz hozircha bo‘sh',
      emptyDesc: "Yangi Yil archalari, bezaklar va sovg'a to'plamlarini ko'rib chiqing.",
      continueShopping: "Katalogga o'tish",
      subtotal: 'Mahsulotlar qiymati',
      productSavings: 'Mahsulot chegirmalari',
      couponLabel: 'Kupon kodi (masalan: YANGIYIL2026)',
      couponPlaceholder: 'Kupon kodini kiriting',
      applyCoupon: "Qo'llash",
      couponApplied: "Kupon qo'llandi",
      couponInvalid: 'Kupon yaroqsiz yoki minimal summa yetarli emas',
      giftWrap: "Bayramona ipak lentali qadoqlash (+25 000 so'm)",
      delivery: 'Yetkazib berish',
      free: 'Bepul',
      total: 'Jami to‘lov',
      estimatedPoints: 'Ushbu buyurtmadan olinadigan Archa ballari',
      checkoutBtn: 'Buyurtmani rasmiylashtirish',
      clearCart: 'Savatchani tozalash',
      remove: "O'chirish",
    },
    checkout: {
      title: 'Buyurtmani Rasmiylashtirish',
      customerInfo: "Mijoz va manzil ma'lumotlari",
      fullName: 'F.I.Sh',
      phone: 'Telefon raqam',
      city: 'Shahar / Viloyat',
      district: 'Tuman',
      address: "Ko'cha, uy va xonadon",
      notes: 'Kuryer uchun izoh (ixtiyoriy)',
      deliveryMethod: 'Yetkazib berish usuli',
      courier: 'Standart kuryer (24 soat)',
      express: "Ekspress kuryer (4 soat · 75 000 so'm)",
      pickup: "Do'kondan olib ketish (Toshkent, Amir Temur · Bepul)",
      paymentMethod: "To'lov usuli",
      demoCard: "Demo karta to'lovi (xavfsiz test rejimi)",
      paymeAdapter: 'Payme (Adapter test rejimi)',
      clickAdapter: 'Click (Adapter test rejimi)',
      cod: 'Qabul qilishda naqd / terminal orqali',
      demoPaymentNotice: "Haqiqiy pul yechilmaydi. Barcha hisob-kitoblar serverda tekshiriladi.",
      placeOrder: 'Buyurtmani tasdiqlash',
      processing: 'Buyurtma tekshirilmoqda...',
      orderSuccessTitle: 'Buyurtmangiz qabul qilindi!',
      orderSuccessSubtitle: "Buyurtma raqami va chek quyida ko'rsatilgan.",
      orderNumber: 'Buyurtma raqami',
      pointsEarned: 'Archa o‘yiniga qo‘shilgan ballar',
      trackOrder: 'Kabinetda kuzatish',
      viewTreeGame: "Archa o'yinini ko'rish",
    },
    game: {
      title: "Yangi Yil Archasi O'yini",
      subtitle: 'Shaffof xarid ballari orqali 5 ta daraja va 10 ta bayram bezagini oching',
      currentLevel: 'Joriy daraja',
      earnedPoints: "To'plangan ballar",
      nextMilestone: 'Keyingi bezakgacha',
      allUnlocked: 'Barcha 10 ta shohona bezak ochildi!',
      ornamentsTitle: 'Archa Bezaklari To‘plami',
      rewardsTitle: 'Ochilgan Mukofotlar va Bonuslar',
      unlockedLabel: 'Ochilgan',
      lockedLabel: 'Qulflangan',
      requiresPts: 'ball kerak',
      syncNotice: "Barcha ballar faqat tasdiqlangan va bekor qilinmagan buyurtmalar asosida serverda hisoblanadi.",
      simulateHint: 'Bezak ustiga bosib batafsil ko‘ring',
      sparkleMsg: 'Yangi bezak ochildi!',
    },
    account: {
      title: 'Shaxsiy Kabinet',
      signInGoogle: 'Google orqali kirish',
      signOut: 'Chiqish',
      registerTab: "Ro'yxatdan o'tish",
      loginTab: 'Kirish',
      email: 'Elektron pochta',
      password: 'Parol',
      name: 'Ism familiya',
      submitLogin: 'Hisobga kirish',
      submitRegister: 'Hisob yaratish',
      profileTab: 'Profil',
      ordersTab: 'Buyurtmalar',
      wishlistTab: 'Tanlanganlar',
      addressesTab: 'Manzillar',
      treeTab: 'Archa progressi',
      bonusTab: 'Bonus tarixi',
      noOrders: "Sizda hali buyurtmalar yo'q.",
      saveAddress: 'Manzilni saqlash',
    },
    admin: {
      title: 'Boshqaruv Paneli',
      claimTitle: 'Administrator parolini o‘rnatish',
      claimSubtitle: "Birinchi ishga tushirishda xavfsiz administrator parolini belgilang.",
      loginSubtitle: "Administrator paneliga kirish uchun parolni kiriting.",
      passcodeLabel: 'Administrator paroli',
      claimBtn: 'Parolni saqlash va kirish',
      loginBtn: 'Admin panelga kirish',
      overviewTab: 'Statistika',
      productsTab: 'Mahsulotlar',
      ordersTab: 'Buyurtmalar',
      customersTab: 'Mijozlar',
      gameTab: "O'yin qoidalari",
      marketingTab: 'Marketing',
      logsTab: 'Audit jurnali',
      totalSales: 'Jami savdo',
      totalOrders: 'Buyurtmalar soni',
      totalProducts: 'Katalogdagi mahsulotlar',
      lowStock: 'Kam qolgan tovarlar',
      addProduct: "Yangi mahsulot qo'shish",
      save: 'Saqlash',
      delete: "O'chirish",
    },
    footer: {
      about: 'Biz haqimizda',
      delivery: 'Yetkazib berish',
      returns: 'Qaytarish siyosati',
      faq: 'Savol-javoblar',
      contact: 'Aloqa',
      privacy: 'Maxfiylik siyosati',
      terms: 'Foydalanish shartlari',
      copyright: '© 2026 QorBobo Atelier · Toshkent, O‘zbekiston',
    },
  },
  ru: {
    brand: 'QorBobo',
    promoStrip: 'Бесплатная доставка по Ташкенту при заказе от 1 000 000 сум',
    reducedMotionOn: 'Анимация: Мин',
    reducedMotionOff: 'Анимация: Вкл',
    nav: {
      home: 'Главная',
      catalog: 'Каталог',
      giftFinder: 'Подбор подарка',
      treeGame: 'Игра Ёлка',
      account: 'Кабинет',
      admin: 'Админ',
      cart: 'Корзина',
    },
    hero: {
      kicker: 'Зимняя Коллекция 2026–2027 · Ташкент',
      headline: 'Сделайте Этот Новый Год Волшебным!',
      subheadline:
        'Королевские ели Нордманн, стеклянные игрушки ручной работы и праздничные наборы — украшайте свою виртуальную ёлку с каждым заказом.',
      shopNow: 'Начать покупки',
      exploreGifts: 'Выбрать подарки',
      playGame: 'Играть и получать призы',
      countdownLabel: 'До Нового Года осталось',
      days: 'Дней',
      hours: 'Часов',
      minutes: 'Минут',
      seconds: 'Секунд',
    },
    sections: {
      featuredTitle: 'Избранная Новогодняя Коллекция',
      featuredSubtitle: 'Самые востребованные ели, игрушки и подарочные боксы сезона.',
      viewAllCatalog: 'Смотреть все 1 000+ товаров',
      categoriesTitle: '16 праздничных категорий',
      gameTitle: 'Украшайте свою Новогоднюю Ёлку',
      gameSubtitle:
        'Получайте 1 балл за каждые 10 000 сум заказа. Откройте 5 уровней и 10 украшений с бесплатной доставкой и скидками.',
      gameCta: 'Открыть игру и награды',
      reviewsTitle: 'Отзывы покупателей',
      newsletterTitle: 'Подпишитесь на праздничную рассылку',
      newsletterSubtitle: 'Первыми узнавайте о купонах и лимитированных новогодних наборах.',
      newsletterPlaceholder: 'Введите ваш email',
      newsletterBtn: 'Подписаться',
      newsletterSuccess: 'Спасибо! Вы успешно подписались на новости QorBobo.',
      benefits: [
        { title: 'Быстрая доставка', desc: 'Доставка по Ташкенту за 24 часа, по регионам Узбекистана за 2–4 дня.' },
        { title: 'Гарантия качества', desc: 'Отборные украшения, безопасные LED-гирлянды и премиальная упаковка.' },
        { title: 'Прозрачные бонусы', desc: 'Баллы начисляются автоматически за подтвержденные заказы.' },
      ],
    },
    catalog: {
      title: 'Новогодний Каталог',
      subtitle: 'Более 1 000 праздничных товаров в 16 категориях',
      searchPlaceholder: 'Поиск по названию, артикулу или категории...',
      allCategories: 'Все категории',
      onlyDiscount: 'Только со скидкой',
      inStockOnly: 'В наличии',
      minRating: 'Мин. рейтинг',
      sortLabel: 'Сортировка',
      sortFeatured: 'Рекомендуемые',
      sortPriceAsc: 'Сначала дешевле',
      sortPriceDesc: 'Сначала дороже',
      sortRating: 'По рейтингу',
      sortBestseller: 'Хиты продаж',
      showing: 'Показано',
      outOfStock: 'Нет в наличии',
      inStock: 'В наличии',
      addToCart: 'В корзину',
      added: 'Добавлено',
      wishlist: 'В избранное',
      wishlisted: 'В избранном',
      noResults: 'По вашему запросу ничего не найдено.',
      resetFilters: 'Сбросить фильтры',
      prevPage: 'Назад',
      nextPage: 'Вперед',
    },
    product: {
      backToCatalog: 'Вернуться в каталог',
      sku: 'Артикул',
      reviews: 'отзывов',
      specs: 'Характеристики',
      quantity: 'Количество',
      addToCart: 'Добавить в корзину',
      buyNow: 'Купить сейчас',
      deliveryInfo: 'Условия доставки',
      deliveryDesc: 'Курьером по Ташкенту 35 000 сум (бесплатно от 1 000 000 сум). Доступна экспресс-доставка за 4 часа.',
      related: 'Похожие товары',
      recentlyViewed: 'Недавно просмотренные',
      zoomHint: 'Нажмите на фото для увеличения',
      writeReview: 'Оставить отзыв',
      reviewAuthor: 'Ваше имя',
      reviewComment: 'Ваш отзыв',
      submitReview: 'Отправить отзыв',
    },
    cart: {
      title: 'Корзина',
      emptyTitle: 'Ваша корзина пуста',
      emptyDesc: 'Добавьте ели, гирлянды и подарочные наборы из нашего каталога.',
      continueShopping: 'Перейти в каталог',
      subtotal: 'Сумма товаров',
      productSavings: 'Скидка на товары',
      couponLabel: 'Промокод (например: YANGIYIL2026)',
      couponPlaceholder: 'Введите промокод',
      applyCoupon: 'Применить',
      couponApplied: 'Промокод применен',
      couponInvalid: 'Неверный код или сумма заказа ниже минимальной',
      giftWrap: 'Праздничная упаковка с лентой (+25 000 сум)',
      delivery: 'Доставка',
      free: 'Бесплатно',
      total: 'Итого к оплате',
      estimatedPoints: 'Баллы для Игры Ёлка за этот заказ',
      checkoutBtn: 'Оформить заказ',
      clearCart: 'Очистить корзину',
      remove: 'Удалить',
    },
    checkout: {
      title: 'Оформление Заказа',
      customerInfo: 'Данные получателя и адрес',
      fullName: 'ФИО',
      phone: 'Телефон',
      city: 'Город / Область',
      district: 'Район',
      address: 'Улица, дом, квартира',
      notes: 'Комментарий курьеру',
      deliveryMethod: 'Способ доставки',
      courier: 'Стандартный курьер (24 часа)',
      express: 'Экспресс-доставка (4 часа · 75 000 сум)',
      pickup: 'Самовывоз (Ташкент, Амир Темур · Бесплатно)',
      paymentMethod: 'Способ оплаты',
      demoCard: 'Демо-оплата картой (безопасный тест)',
      paymeAdapter: 'Payme (тестовый адаптер)',
      clickAdapter: 'Click (тестовый адаптер)',
      cod: 'Оплата при получении (наличные / карта)',
      demoPaymentNotice: 'Реальные средства не списываются. Все суммы проверяются сервером.',
      placeOrder: 'Подтвердить заказ',
      processing: 'Проверка заказа...',
      orderSuccessTitle: 'Заказ успешно оформлен!',
      orderSuccessSubtitle: 'Номер заказа и квитанция приведены ниже.',
      orderNumber: 'Номер заказа',
      pointsEarned: 'Начислено баллов в Игре Ёлка',
      trackOrder: 'Отследить в кабинете',
      viewTreeGame: 'Открыть мою Ёлку',
    },
    game: {
      title: 'Новогодняя Игра-Ёлка',
      subtitle: 'Открывайте 5 уровней и 10 украшений за реальные покупки',
      currentLevel: 'Текущий уровень',
      earnedPoints: 'Накоплено баллов',
      nextMilestone: 'До следующего украшения',
      allUnlocked: 'Все 10 королевских украшений открыты!',
      ornamentsTitle: 'Коллекция Украшений',
      rewardsTitle: 'Доступные Награды и Купоны',
      unlockedLabel: 'Открыто',
      lockedLabel: 'Закрыто',
      requiresPts: 'баллов нужно',
      syncNotice: 'Баллы автоматически пересчитываются на сервере при подтверждении или возврате заказа.',
      simulateHint: 'Нажмите на украшение для подробностей',
      sparkleMsg: 'Новое украшение открыто!',
    },
    account: {
      title: 'Личный Кабинет',
      signInGoogle: 'Войти через Google',
      signOut: 'Выйти',
      registerTab: 'Регистрация',
      loginTab: 'Вход',
      email: 'Email',
      password: 'Пароль',
      name: 'Имя и фамилия',
      submitLogin: 'Войти',
      submitRegister: 'Создать аккаунт',
      profileTab: 'Профиль',
      ordersTab: 'Заказы',
      wishlistTab: 'Избранное',
      addressesTab: 'Адреса',
      treeTab: 'Прогресс Ёлки',
      bonusTab: 'История бонусов',
      noOrders: 'У вас пока нет заказов.',
      saveAddress: 'Сохранить адрес',
    },
    admin: {
      title: 'Панель Администратора',
      claimTitle: 'Настройка пароля администратора',
      claimSubtitle: 'Задайте пароль администратора при первом запуске.',
      loginSubtitle: 'Введите пароль администратора для доступа.',
      passcodeLabel: 'Пароль администратора',
      claimBtn: 'Сохранить и войти',
      loginBtn: 'Войти в панель',
      overviewTab: 'Статистика',
      productsTab: 'Товары',
      ordersTab: 'Заказы',
      customersTab: 'Клиенты',
      gameTab: 'Игра и баллы',
      marketingTab: 'Маркетинг',
      logsTab: 'Аудит',
      totalSales: 'Общая выручка',
      totalOrders: 'Всего заказов',
      totalProducts: 'Товаров в каталоге',
      lowStock: 'Малый остаток',
      addProduct: 'Добавить товар',
      save: 'Сохранить',
      delete: 'Удалить',
    },
    footer: {
      about: 'О нас',
      delivery: 'Доставка',
      returns: 'Возврат и обмен',
      faq: 'Частые вопросы',
      contact: 'Контакты',
      privacy: 'Конфиденциальность',
      terms: 'Условия использования',
      copyright: '© 2026 QorBobo Atelier · Ташкент, Узбекистан',
    },
  },
  en: {
    brand: 'QorBobo',
    promoStrip: 'Free courier delivery across Tashkent on orders over 1,000,000 UZS',
    reducedMotionOn: 'Motion: Reduced',
    reducedMotionOff: 'Motion: Full',
    nav: {
      home: 'Home',
      catalog: 'Catalog',
      giftFinder: 'Gift Finder',
      treeGame: 'Tree Game',
      account: 'Account',
      admin: 'Admin',
      cart: 'Cart',
    },
    hero: {
      kicker: '2026–2027 Winter Collection · Tashkent',
      headline: 'Make This New Year Magical!',
      subheadline:
        'Snow-flocked Nordmann firs, hand-blown glass ornaments, and curated New Year hampers — earn ornaments for your personal Christmas Tree with every order.',
      shopNow: 'Shop Now',
      exploreGifts: 'Explore Gifts',
      playGame: 'Play & Earn Rewards',
      countdownLabel: 'Countdown to New Year Midnight',
      days: 'Days',
      hours: 'Hours',
      minutes: 'Min',
      seconds: 'Sec',
    },
    sections: {
      featuredTitle: 'Featured New Year Collection',
      featuredSubtitle: 'Curated seasonal trees, heirloom glass ornaments, and luxury gift boxes.',
      viewAllCatalog: 'Browse all 1,000+ products',
      categoriesTitle: '16 Festive Categories',
      gameTitle: 'Decorate Your Personal Christmas Tree',
      gameSubtitle:
        'Earn 1 point per 10,000 UZS spent. Unlock 5 transparent tree levels and 10 animated ornaments with real delivery & voucher perks.',
      gameCta: 'Open Tree & Rewards',
      reviewsTitle: 'Verified Customer Stories',
      newsletterTitle: 'Join the Seasonal Dispatch',
      newsletterSubtitle: 'Receive curated gift guides, early access to limited boxes, and seasonal codes.',
      newsletterPlaceholder: 'Enter your email address',
      newsletterBtn: 'Subscribe',
      newsletterSuccess: 'Thank you! You are subscribed to QorBobo seasonal updates.',
      benefits: [
        { title: '24-Hour Tashkent Delivery', desc: 'Same-day and next-day courier service in Tashkent, 2–4 days nationwide.' },
        { title: 'Artisan Quality', desc: 'Hand-finished baubles, certified safe LED lighting, and luxury silk wrapping.' },
        { title: 'Transparent Rewards', desc: 'Predictable milestone points synced directly with verified orders.' },
      ],
    },
    catalog: {
      title: 'New Year Catalog',
      subtitle: 'Over 1,000 curated seasonal products across 16 categories',
      searchPlaceholder: 'Search by product name, SKU, or category...',
      allCategories: 'All Categories',
      onlyDiscount: 'On Sale Only',
      inStockOnly: 'In Stock Only',
      minRating: 'Min Rating',
      sortLabel: 'Sort by',
      sortFeatured: 'Featured',
      sortPriceAsc: 'Price: Low to High',
      sortPriceDesc: 'Price: High to Low',
      sortRating: 'Highest Rated',
      sortBestseller: 'Best Sellers',
      showing: 'Showing',
      outOfStock: 'Out of Stock',
      inStock: 'In Stock',
      addToCart: 'Add to Cart',
      added: 'Added',
      wishlist: 'Save to Wishlist',
      wishlisted: 'Saved',
      noResults: 'No products matched your filters.',
      resetFilters: 'Reset Filters',
      prevPage: 'Previous',
      nextPage: 'Next',
    },
    product: {
      backToCatalog: 'Back to Catalog',
      sku: 'SKU',
      reviews: 'reviews',
      specs: 'Specifications',
      quantity: 'Quantity',
      addToCart: 'Add to Cart',
      buyNow: 'Buy Now',
      deliveryInfo: 'Delivery Information',
      deliveryDesc: 'Standard Tashkent courier 35,000 UZS (free over 1,000,000 UZS). Express 4-hour courier available.',
      related: 'Related Products',
      recentlyViewed: 'Recently Viewed',
      zoomHint: 'Click image to toggle close-up zoom',
      writeReview: 'Write a Review',
      reviewAuthor: 'Your Name',
      reviewComment: 'Your Review',
      submitReview: 'Publish Review',
    },
    cart: {
      title: 'Shopping Cart',
      emptyTitle: 'Your bag is currently empty',
      emptyDesc: 'Explore our Christmas trees, ornaments, and curated New Year gift hampers.',
      continueShopping: 'Browse Catalog',
      subtotal: 'Subtotal',
      productSavings: 'Product Discounts',
      couponLabel: 'Coupon Code (try: YANGIYIL2026)',
      couponPlaceholder: 'Enter coupon code',
      applyCoupon: 'Apply',
      couponApplied: 'Coupon Applied',
      couponInvalid: 'Coupon is invalid or minimum order is not met',
      giftWrap: 'Festive Silk-Ribbon Gift Wrapping (+25,000 UZS)',
      delivery: 'Delivery',
      free: 'Free',
      total: 'Grand Total',
      estimatedPoints: 'Christmas Tree points earned with this order',
      checkoutBtn: 'Proceed to Checkout',
      clearCart: 'Clear Bag',
      remove: 'Remove',
    },
    checkout: {
      title: 'Checkout',
      customerInfo: 'Customer & Delivery Details',
      fullName: 'Full Name',
      phone: 'Phone Number',
      city: 'City / Region',
      district: 'District',
      address: 'Street, Building & Apartment',
      notes: 'Courier Notes (optional)',
      deliveryMethod: 'Delivery Method',
      courier: 'Standard Courier (24h)',
      express: 'Express Courier (4h · 75,000 UZS)',
      pickup: 'Boutique Pickup (Tashkent, Amir Temur · Free)',
      paymentMethod: 'Payment Method',
      demoCard: 'Demo Card Payment (Safe Test Mode)',
      paymeAdapter: 'Payme (Adapter Test Mode)',
      clickAdapter: 'Click (Adapter Test Mode)',
      cod: 'Cash or Card on Delivery',
      demoPaymentNotice: 'Safe demonstration mode — no real funds are charged. Totals are verified server-side.',
      placeOrder: 'Confirm Order',
      processing: 'Verifying Order...',
      orderSuccessTitle: 'Order Confirmed!',
      orderSuccessSubtitle: 'Your verified receipt and reward points are below.',
      orderNumber: 'Order ID',
      pointsEarned: 'Tree Game Points Awarded',
      trackOrder: 'Track in Account',
      viewTreeGame: 'View My Christmas Tree',
    },
    game: {
      title: 'Christmas Tree Rewards Game',
      subtitle: 'Unlock 5 festive levels and 10 tree ornaments through verified purchases',
      currentLevel: 'Current Level',
      earnedPoints: 'Earned Points',
      nextMilestone: 'Next Ornament',
      allUnlocked: 'All 10 Royal Ornaments Unlocked!',
      ornamentsTitle: 'Ornament Milestones',
      rewardsTitle: 'Unlocked Rewards & Perks',
      unlockedLabel: 'Unlocked',
      lockedLabel: 'Locked',
      requiresPts: 'pts required',
      syncNotice: 'Points synchronize automatically with verified orders and exclude cancelled or refunded orders.',
      simulateHint: 'Select any ornament to inspect details',
      sparkleMsg: 'New Ornament Unlocked!',
    },
    account: {
      title: 'Customer Account',
      signInGoogle: 'Sign in with Google',
      signOut: 'Sign Out',
      registerTab: 'Register',
      loginTab: 'Sign In',
      email: 'Email',
      password: 'Password',
      name: 'Full Name',
      submitLogin: 'Sign In',
      submitRegister: 'Create Account',
      profileTab: 'Profile',
      ordersTab: 'Orders',
      wishlistTab: 'Wishlist',
      addressesTab: 'Addresses',
      treeTab: 'Tree Progress',
      bonusTab: 'Bonus History',
      noOrders: 'You have not placed any orders yet.',
      saveAddress: 'Save Address',
    },
    admin: {
      title: 'Administrator Console',
      claimTitle: 'Set Initial Admin Passcode',
      claimSubtitle: 'First-time setup: create a secure administrator passcode for this store.',
      loginSubtitle: 'Enter administrator passcode to manage products, orders, and rewards.',
      passcodeLabel: 'Administrator Passcode',
      claimBtn: 'Save Passcode & Enter',
      loginBtn: 'Unlock Admin Console',
      overviewTab: 'Overview',
      productsTab: 'Products',
      ordersTab: 'Orders',
      customersTab: 'Customers',
      gameTab: 'Game Rules',
      marketingTab: 'Marketing',
      logsTab: 'Audit Logs',
      totalSales: 'Total Sales',
      totalOrders: 'Total Orders',
      totalProducts: 'Catalog Products',
      lowStock: 'Low Stock Alerts',
      addProduct: 'Add Product',
      save: 'Save',
      delete: 'Delete',
    },
    footer: {
      about: 'About Us',
      delivery: 'Delivery',
      returns: 'Returns & Refunds',
      faq: 'FAQ',
      contact: 'Contact',
      privacy: 'Privacy Policy',
      terms: 'Terms & Conditions',
      copyright: '© 2026 QorBobo Atelier · Tashkent, Uzbekistan',
    },
  },
};
