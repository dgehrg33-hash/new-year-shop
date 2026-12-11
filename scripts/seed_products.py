#!/usr/bin/env python3
"""
Deterministic seed script that generates 1,024 realistic New Year & Christmas
products across all 16 categories in Uzbek (Latin), Russian, and English,
with UZS pricing, discounts, stock levels, ratings, specifications, and
multi-image galleries using locally stored studio assets.
"""

import json
import os
import random

SEED = 20261231
random.seed(SEED)

IMAGES = {
    "trees": [
        "/src/assets/images/product_christmas_tree_1797005074477.jpg",
        "/src/assets/images/hero_new_year_showcase_1797005074493.jpg",
        "/src/assets/images/product_led_lights_1797005074931.jpg",
    ],
    "ornaments": [
        "/src/assets/images/product_glass_ornaments_1797005074864.jpg",
        "/src/assets/images/product_festive_decor_1797005076281.jpg",
        "/src/assets/images/hero_new_year_showcase_1797005074493.jpg",
    ],
    "lights": [
        "/src/assets/images/product_led_lights_1797005074931.jpg",
        "/src/assets/images/product_christmas_tree_1797005074477.jpg",
        "/src/assets/images/hero_new_year_showcase_1797005074493.jpg",
    ],
    "gifts": [
        "/src/assets/images/product_luxury_gift_box_1797005075088.jpg",
        "/src/assets/images/product_festive_decor_1797005076281.jpg",
        "/src/assets/images/product_glass_ornaments_1797005074864.jpg",
    ],
    "decor": [
        "/src/assets/images/product_festive_decor_1797005076281.jpg",
        "/src/assets/images/product_glass_ornaments_1797005074864.jpg",
        "/src/assets/images/product_luxury_gift_box_1797005075088.jpg",
    ],
}

CATEGORIES = [
    {
        "id": "christmas-trees",
        "uz": "Yangi Yil Archalari",
        "ru": "Новогодние Ёлки",
        "en": "Christmas Trees",
        "img_key": "trees",
        "price_range": (450000, 4800000),
        "nouns": [
            ("Nordmann Qorli Archasi", "Заснеженная Ель Нордманн", "Snow-Flocked Nordmann Fir"),
            ("Shohona Zumrad Archa", "Королевская Изумрудная Ель", "Royal Emerald Pine"),
            ("LED Chiroqli Stol Archasi", "Настольная Ель с LED Подсветкой", "Pre-Lit Tabletop Fir"),
            ("Skandinaviya Oq Qarag'ayi", "Скандинавская Белая Сосна", "Nordic Frosted Spruce"),
            ("Premium Latun Tubakli Archa", "Премиальная Ель в Латунном Кашпо", "Brass-Planter Holiday Tree"),
            ("Klassik Yashil Archa", "Классическая Зеленая Ель", "Classic Heritage Pine"),
            ("Minimalist Yog'ochli Archa", "Минималистичная Деревянная Ель", "Minimalist Timber Fir"),
            ("Baland Salon Archasi", "Высокая Салонная Ель", "Grand Salon Christmas Tree"),
        ],
        "specs": {"Material": "PE + PVC Silicone", "Stand": "Brushed Brass / Steel", "Origin": "Uzbekistan / EU Design"},
    },
    {
        "id": "christmas-ornaments",
        "uz": "Archa O'yinchoqlari",
        "ru": "Ёлочные Игрушки",
        "en": "Christmas Ornaments",
        "img_key": "ornaments",
        "price_range": (65000, 950000),
        "nouns": [
            ("Qo'lda Ishlangan Shisha Shar", "Стеклянный Шар Ручной Работы", "Hand-Blown Glass Bauble"),
            ("Oltin Yulduz Uchi", "Золотая Звезда на Верхушку", "Antique Brass Star Topper"),
            ("Baxmal Qutidagi Sharlar To'plami", "Набор Шаров в Бархатной Шкатулке", "Velvet-Boxed Ornament Set"),
            ("Yoqut Qizil Billur Bezagi", "Рубиновое Хрустальное Украшение", "Crimson Cut-Glass Finial"),
            ("Zumrad Naqshli Shisha O'yinchoq", "Изумрудная Расписная Игрушка", "Emerald Gilded Bauble"),
            ("Latun Qo'ng'iroqcha Bezagi", "Латунный Колокольчик", "Engraved Brass Bell"),
            ("Qor Parchasi Billur Shokilasi", "Хрустальная Подвеска Снежинка", "Crystal Snowflake Drop"),
            ("Retro Shisha Konki", "Ретро Конёк из Стекла", "Vintage Glass Keepsake"),
        ],
        "specs": {"Material": "Hand-blown Borosilicate Glass", "Finish": "24k Gold Leaf / Matte Velvet", "Packaging": "Velvet Keepsake Box"},
    },
    {
        "id": "led-christmas-lights",
        "uz": "LED Bayram Chiroqlari",
        "ru": "LED Гирлянды и Огни",
        "en": "LED Christmas Lights",
        "img_key": "lights",
        "price_range": (85000, 1250000),
        "nouns": [
            ("Issiq Oltin Mis Simli Girlyanda", "Теплая Золотая Гирлянда Роса", "Warm Gold Copper Fairy String"),
            ("Fasetli Shisha Fonus Chirog'i", "Граненый Стеклянный Фонарь", "Faceted Glass LED Lantern"),
            ("Deraza Pardasi Yulduzli Chiroq", "Штора-Гирлянда Звездный Дождь", "Starlight Curtain String"),
            ("Tashqi Hovli Muzdek Chiroqlari", "Уличная Бахрома Морозный Свет", "Outdoor Icicle Light Strand"),
            ("Smart Wi-Fi Archa Yoritgichi", "Умная Wi-Fi Гирлянда для Елки", "App-Controlled Tree Lights"),
            ("Mikro-LED Shamlar To'plami", "Набор Беспроводных LED Свечей", "Flameless Taper Candles"),
            ("Qarag'ay Konusli Chiroq Zanjiri", "Гирлянда с Шишками и Огнями", "Pinecone Warm LED Garland"),
            ("Aylanuvchi Qor Proyektor Chiroq", "Проектор Падающего Снега", "Snowfall Ambience Projector"),
        ],
        "specs": {"ColorTemp": "2700K Warm Candlelight", "Rating": "IP44 / IP65 Safe Low-Voltage", "Timer": "6h On / 18h Off Auto"},
    },
    {
        "id": "christmas-decorations",
        "uz": "Bayram Bezaklari",
        "ru": "Новогодний Декор",
        "en": "Christmas Decorations",
        "img_key": "decor",
        "price_range": (110000, 1850000),
        "nouns": [
            ("Eshik Gulchambari Qarag'ayli", "Рождественский Венок из Хвои", "Nordic Pine Door Wreath"),
            ("Kamin Ustidagi Qarag'ay Gulchambari", "Хвойная Гирлянда для Камина", "Mantelpiece Cedar Garland"),
            ("Yog'och Shchelkunchik Haykalchasi", "Деревянный Щелкунчик", "Hand-Painted Wooden Nutcracker"),
            ("Musiqali Qorli Shisha Shar", "Музыкальный Снежный Шар", "Musical Winter Snow Globe"),
            ("Oltin Kiyik Dekorativ Haykali", "Декоративная Статуэтка Оленя", "Sculpted Brass Reindeer"),
            ("Bayram Paypog'i Naqshli", "Вязаный Новогодний Носок", "Heirloom Knit Stocking"),
            ("Kichik Qishloq Chiroqli Maketi", "Светящийся Зимний Домик", "Illuminated Porcelain Village"),
            ("Qizil Baxmal Bantli Gulchambar", "Венок с Бархатным Бантом", "Velvet-Ribbon Festive Wreath"),
        ],
        "specs": {"Craft": "Artisanal Hand-Finished", "Dimensions": "35cm - 180cm", "Care": "Dry Clean / Dust Cloth"},
    },
    {
        "id": "new-year-gifts",
        "uz": "Yangi Yil Sovg'alari",
        "ru": "Новогодние Подарки",
        "en": "New Year Gifts",
        "img_key": "gifts",
        "price_range": (140000, 2900000),
        "nouns": [
            ("Shohona Yangi Yil Sovg'a To'plami", "Королевский Подарочный Набор", "Grand Celebration Gift Set"),
            ("Kedr va Amber Aromatik Shami", "Ароматическая Свеча Кедр и Амбра", "Cedarwood & Amber Candle"),
            ("Qishki Choy va Asal To'plami", "Зимний Набор Чая и Меда", "Spiced Winter Tea & Honey Set"),
            ("Qo'lda Tayyorlangan Tryufel Qutisi", "Коробка Трюфелей Ручной Работы", "Artisanal Gold Truffle Box"),
            ("Premium Charm Yon Daftar To'plami", "Премиальный Набор с Ежедневником", "Executive New Year Folio"),
            ("Termos va Qahva Bayram To'plami", "Термос и Подарочный Кофе", "Insulated Flask & Roast Set"),
            ("Xushbo'y Uy Diffuzeri To'plami", "Ароматический Диффузор для Дома", "Spruce & Bergamot Diffuser"),
            ("Oila Uchun Stol O'yini To'plami", "Семейная Настольная Игра Премиум", "Heirloom Family Board Game"),
        ],
        "specs": {"Wrapping": "Silk Ribbon & Wax Seal Included", "Card": "Complimentary Gold Foil Card", "ShelfLife": "12 Months Freshness"},
    },
    {
        "id": "gifts-for-children",
        "uz": "Bolalar Uchun Sovg'alar",
        "ru": "Подарки для Детей",
        "en": "Gifts for Children",
        "img_key": "decor",
        "price_range": (95000, 1450000),
        "nouns": [
            ("Sehrli Qor Bobo Qo'g'irchog'i", "Волшебный Дед Мороз Плюш", "Plush Grandfather Frost Toy"),
            ("Yog'och Poyezd Qishki Yo'li", "Деревянная Зимняя Железная Дорога", "Wooden Winter Express Train"),
            ("Yangi Yil Konstruktor Qasr", "Новогодний Конструктор Замок", "Winter Castle Building Kit"),
            ("Yumshoq Shimol Kiyigi", "Мягкий Северный Олень", "Cuddly Alpine Reindeer"),
            ("Ijodiy Archa Bezatish To'plami", "Творческий Набор Укрась Елку", "DIY Kids Felt Tree Kit"),
            ("Ertaklar Kitobi Oltin Muqovali", "Книга Зимних Сказок", "Illustrated Winter Tales Book"),
            ("Bolalar Shirinlik Sandig'i", "Детский Сладкий Сундучок", "Festive Treats Treasure Chest"),
            ("Musiqali Karusel O'yinchoq", "Музыкальная Карусель", "Wind-Up Musical Carousel"),
        ],
        "specs": {"Age": "3+ Years Certified Safe", "Safety": "Non-Toxic CE / EN71", "Material": "Organic Cotton & Beechwood"},
    },
    {
        "id": "gifts-for-family",
        "uz": "Oila Uchun Sovg'alar",
        "ru": "Подарки для Семьи",
        "en": "Gifts for Family",
        "img_key": "gifts",
        "price_range": (220000, 3200000),
        "nouns": [
            ("Oilaviy Jun Pled va Yostiqlar", "Семейный Шерстяной Плед и Подушки", "Merino Family Throw & Cushions"),
            ("Choy Marosimi Chinni To'plami", "Фарфоровый Чайный Сервиз", "Porcelain Winter Tea Service"),
            ("Oila Fotoalbomi Baxmal Muqovali", "Семейный Фотоальбом в Бархате", "Velvet Family Memory Album"),
            ("Katta Oilaviy Shirinlik Savati", "Большая Семейная Корзина Сладостей", "Grand Family Delicacy Hamper"),
            ("Oshxona Dasturxon va Salfetkalar", "Праздничная Скатерть и Салфетки", "Embroidered Linen Table Set"),
            ("Oilaviy Bayram Krujkalari (4 dona)", "Набор Семейных Кружек (4 шт)", "Ceramic Cocoa Mug Quartet"),
            ("Issiq Shokolad Tayyorlash To'plami", "Набор для Горячего Шоколада", "Artisanal Hot Cocoa Kit"),
            ("Ziyofat Shamdonlari Komplekti", "Комплект Праздничных Подсвечников", "Brass Trio Candle Holders"),
        ],
        "specs": {"SetSize": "For 4-6 Family Members", "Packaging": "Signature Green Gift Box", "Warranty": "1 Year Quality Guarantee"},
    },
    {
        "id": "gifts-for-friends",
        "uz": "Do'stlar Uchun Sovg'alar",
        "ru": "Подарки для Друзей",
        "en": "Gifts for Friends",
        "img_key": "gifts",
        "price_range": (90000, 1100000),
        "nouns": [
            ("Qishki Qahva va Krujka To'plami", "Зимний Кофейный Набор с Кружкой", "Roaster Coffee & Mug Gift"),
            ("Zamonaviy Stol Kalendari 2027", "Дизайнерский Настольный Календарь", "Minimalist Brass Desk Calendar"),
            ("Scented Soy Candle Duo", "Дуэт Соевых Свечей", "Spiced Pine & Vanilla Candle Duo"),
            ("Yumshoq Qishki Paypoq va Shokolad", "Теплые Носки и Бельгийский Шоколад", "Cozy Socks & Praline Box"),
            ("Do'stlik Tilaklari Bankasi", "Баночка Новогодних Пожеланий", "Jar of New Year Wishes"),
            ("Premium Choy Paketi Kolleksiyasi", "Коллекция Элитных Чаев", "Loose-Leaf Winter Tea Tin"),
            ("Sayohat Uchun Issiq Yopinchiq", "Дорожный Плед в Чехле", "Compact Travel Fleece Throw"),
            ("Mini Shisha Terarium Archa", "Мини Стеклянный Террариум", "Glass Terrarium Pine Keepsake"),
        ],
        "specs": {"ReadyToGift": "Pre-Wrapped with Ribbon", "Delivery": "Same-Day Tashkent Option", "Card": "Personal Note Included"},
    },
    {
        "id": "luxury-gift-boxes",
        "uz": "Lyuks Sovg'a Qutilari",
        "ru": "Люксовые Подарочные Боксы",
        "en": "Luxury Gift Boxes",
        "img_key": "gifts",
        "price_range": (480000, 5500000),
        "nouns": [
            ("Samarqand Zardo'zli VIP Quti", "VIP Шкатулка с Золотым Тиснением", "Royal Gold-Foil VIP Hamper"),
            ("Imperial Yangi Yil Korzinasi", "Императорская Новогодняя Корзина", "Imperial Celebration Chest"),
            ("Korporativ Hamkorlar VIP Boksi", "Корпоративный VIP Бокс", "Executive Partner Gift Box"),
            ("Baxmal Sandiq — Qishki Hashamat", "Бархатный Сундук Зимняя Роскошь", "Velvet Trunk Winter Luxury"),
            ("Shokolad, Sham va Qo'ng'iroq Boksi", "Бокс Трюфели, Свеча и Колокольчик", "Truffle, Candle & Bell Hamper"),
            ("Oltin Tunukali Premium To'plam", "Премиум Набор Золотая Ночь", "Golden Midnight Collector Box"),
            ("Ipak Lentali Elita Sovg'a", "Элитный Подарок с Шелковой Лентой", "Silk-Ribbon Signature Box"),
            ("Yangi Yil Shampan Bokallari Boksi", "Бокс с Хрустальными Бокалами", "Crystal Flutes & Treats Box"),
        ],
        "specs": {"Edition": "Limited 2026-2027 Holiday Run", "BoxMaterial": "Rigid Velvet & Foil Board", "Concierge": "Custom Engraving Available"},
    },
    {
        "id": "christmas-toys",
        "uz": "Yangi Yil O'yinchoqlari",
        "ru": "Новогодние Игрушки",
        "en": "Christmas Toys",
        "img_key": "decor",
        "price_range": (80000, 1200000),
        "nouns": [
            ("Ayiqcha Qizil Sharfli", "Медвежонок в Красном Шарфе", "Teddy Bear in Crimson Scarf"),
            ("Qor Qiz Qo'g'irchog'i", "Коллекционная Снегурочка", "Collectible Snow Maiden Doll"),
            ("Qo'g'irchoq Teatri To'plami", "Новогодний Кукольный Театр", "Festive Puppet Theater Set"),
            ("Shamolli Temir Yo'l Poyezdi", "Винтажный Заводной Поезд", "Vintage Wind-Up Express"),
            ("Qorbola Yumshoq O'yinchoq", "Плюшевый Снеговик в Шляпе", "Top-Hat Snowman Plush"),
            ("Yog'och Otcha Tebranma", "Деревянная Лошадка-Качалка", "Heirloom Carved Rocking Horse"),
            ("Elf Yordamchi Qo'g'irchog'i", "Плюшевый Эльф Помощник", "Holiday Workshop Elf Plush"),
            ("Kichik Qishki Avtomobil Modeli", "Ретро Авто с Елкой на Крыше", "Die-Cast Holiday Coupe"),
        ],
        "specs": {"Quality": "Child-Safe Stitching & Paint", "Height": "22cm - 45cm", "Care": "Surface Washable"},
    },
    {
        "id": "festive-clothing",
        "uz": "Bayram Kiyimlari",
        "ru": "Праздничная Одежда",
        "en": "Festive Clothing",
        "img_key": "decor",
        "price_range": (130000, 1750000),
        "nouns": [
            ("Kashmir Qizil Qishki Sharf", "Красный Зимний Шарф Кашемир", "Crimson Cashmere-Blend Scarf"),
            ("Qor Naqshli Jun Sviter", "Шерстяной Свитер со Снежинками", "Nordic Fair Isle Knit Sweater"),
            ("Oilaviy Bayram Pijamasi", "Семейная Новогодняя Пижама", "Tartan Cotton Holiday Pajamas"),
            ("To'q Yashil Baxmal Ko'ylak", "Изумрудное Бархатное Платье", "Emerald Velvet Evening Dress"),
            ("Issiq Merinos Qo'lqop va Qalpoq", "Шапка и Варежки из Мериноса", "Merino Beanie & Mitten Set"),
            ("Oltin Tugmali Bayram Kardigani", "Кардиган с Золотыми Пуговицами", "Gold-Button Festive Cardigan"),
            ("Bolalar Uchun Qorbobo Kostyumi", "Детский Костюм Деда Мороза", "Kids Velvet Santa Outfit"),
            ("Qishki Yumshoq Uy Shipaklari", "Теплые Меховые Домашние Тапочки", "Shearling Holiday Slippers"),
        ],
        "specs": {"Fabric": "100% Combed Cotton / Merino", "Sizes": "S / M / L / XL / Kids", "Care": "Gentle Wash 30C"},
    },
    {
        "id": "home-decorations",
        "uz": "Uy Bezaklari",
        "ru": "Декор для Дома",
        "en": "Home Decorations",
        "img_key": "hero" if False else "decor",
        "price_range": (120000, 2100000),
        "nouns": [
            ("Baxmal Yostiq Jildi Qizil-Oltin", "Бархатная Наволочка Бордо и Золото", "Crimson & Gold Velvet Cushion"),
            ("Latun Shamdon Mehmonxona Uchun", "Латунный Канделябр для Гостиной", "Five-Arm Brass Candelabra"),
            ("Qarag'ay Iforli Katta Sham", "Большая Свеча с Ароматом Хвои", "3-Wick Pine Forest Candle"),
            ("Kamin Yonidagi Savat To'plami", "Плетеная Корзина у Камина", "Woven Fireside Storage Basket"),
            ("Shisha Vaza Qishki Shoxlar Uchun", "Стеклянная Ваза для Зимнего Букета", "Fluted Crystal Branch Vase"),
            ("Oynali Oltin Ramkali Dekor", "Зеркало в Золотой Раме", "Baroque Gold Accent Mirror"),
            ("Yumshoq Shohona Divan Yopinchig'i", "Плед из Эко-Меха Люкс", "Faux-Fur Luxury Sofa Throw"),
            ("Seramika Uy Chiroqchasi", "Керамический Фонарь-Домик", "Matte Ceramic Lantern House"),
        ],
        "specs": {"InteriorStyle": "Classic Luxury / Nordic Warm", "Finish": "Brushed Brass & Linen", "Origin": "Artisan Studio"},
    },
    {
        "id": "christmas-table-decorations",
        "uz": "Bayram Dasturxoni Bezaklari",
        "ru": "Декор Новогоднего Стола",
        "en": "Christmas Table Decorations",
        "img_key": "gifts",
        "price_range": (95000, 1650000),
        "nouns": [
            ("Oltin Hoshiyali Chinni Tarelka", "Фарфоровая Тарелка с Золотой Каймой", "Gold-Rimmed Charger Plate"),
            ("Baxmal Salfetka Halqasi (6 dona)", "Кольца для Салфеток Золотые (6 шт)", "Brass Pinecone Napkin Rings"),
            ("Zig'ir Bayram Dasturxoni", "Льняная Праздничная Скатерть", "Ivory Embroidered Tablecloth"),
            ("Stol Markazi Qarag'ay Kompozitsiyasi", "Настольная Композиция со Свечами", "Cedar Centerpiece with Candles"),
            ("Kristall Shampan Qadahlari (6 dona)", "Хрустальные Бокалы для Шампанского", "Crystal Champagne Flutes Set"),
            ("Oltin Qoshiq-Vilka To'plami", "Золотые Столовые Приборы", "Brushed Gold Cutlery Set"),
            ("Yangi Yil Salfetkalari Naqshli", "Текстильные Салфетки с Вышивкой", "Monogrammed Linen Napkins"),
            ("Qor Parchasi Taglik (6 dona)", "Подставки под Тарелки Снежинка", "Woven Gold-Thread Placemats"),
        ],
        "specs": {"Pieces": "Set of 4 to 24 Pieces", "Dishwasher": "Hand Wash Recommended", "Material": "Fine Porcelain & Linen"},
    },
    {
        "id": "greeting-cards",
        "uz": "Tabrik Otkritkalari",
        "ru": "Поздравительные Открытки",
        "en": "Greeting Cards",
        "img_key": "gifts",
        "price_range": (25000, 240000),
        "nouns": [
            ("Oltin Folgali Yangi Yil Otkritkasi", "Открытка с Золотым Тиснением", "Gold-Foil Embossed Greeting Card"),
            ("3D Pop-Up Archa Otkritkasi", "3D Объемная Открытка Елка", "3D Pop-Up Christmas Tree Card"),
            ("Mum Muhrli Konvertli Tabriknoma", "Открытка с Сургучной Печатью", "Wax-Sealed Cotton Paper Card"),
            ("10 Donali Oilaviy Otkritka To'plami", "Набор из 10 Праздничных Открыток", "Boxed Set of 10 Holiday Cards"),
            ("Akvarel Qishki Toshkent Otkritkasi", "Акварельная Открытка Зимний Город", "Watercolor Winter City Card"),
            ("Musiqali Yorug'likli Tabriknoma", "Музыкальная Открытка с Огнями", "Musical Illuminated Card"),
            ("Korporativ Oltin Tabrik Blanki", "Корпоративное Поздравление Премиум", "Corporate Foil Card Pack"),
            ("Kaligrafiyali Qizil Konvert To'plami", "Набор Красных Конвертов с Каллиграфией", "Calligraphy Gift Envelope Set"),
        ],
        "specs": {"Paper": "350gsm Cotton Cardstock", "Envelope": "Deep Forest Green / Cream", "Print": "Hot Gold Foil Stamping"},
    },
    {
        "id": "artificial-snow-accessories",
        "uz": "Sun'iy Qor va Aksessuarlar",
        "ru": "Искусственный Снег и Аксессуары",
        "en": "Artificial Snow & Accessories",
        "img_key": "trees",
        "price_range": (35000, 520000),
        "nouns": [
            ("Mayin Sun'iy Qor Spreyi", "Спрей Искусственный Снег", "Flocked Window Snow Spray"),
            ("Yaltiroq Qor Kukuni (500g)", "Пушистый Искусственный Снег 500г", "Iridescent Faux Snow Flakes"),
            ("Archa Tagidagi Baxmal Gilamcha", "Юбка под Елку из Бархата", "Velvet & Gold Tree Skirt"),
            ("Archa O'yinchoq Ilmoqlari (50 dona)", "Крючки для Игрушек Золотые (50 шт)", "Brass Ornament Hooks Pack"),
            ("Zanjirsimon Oltin Yomg'ir Lenta", "Мишура и Золотая Лента Премиум", "Metallic Champagne Ribbon"),
            ("Archa Saqlash Uchun Mustahkam Sumka", "Чехол для Хранения Елки", "Heavy-Duty Tree Storage Bag"),
            ("O'yinchoqlarni Saqlash Organayzeri", "Органайзер для Елочных Игрушек", "64-Slot Ornament Storage Box"),
            ("Deraza Uchun Qor Trafaretlari", "Трафареты Снежинок на Окна", "Reusable Window Frost Stencils"),
        ],
        "specs": {"Safety": "Eco-Friendly Non-Staining", "Usage": "Indoor Trees & Windows", "Pack": "Retail Sealed"},
    },
    {
        "id": "personalized-gifts",
        "uz": "Shaxsiylashtirilgan Sovg'alar",
        "ru": "Персонализированные Подарки",
        "en": "Personalized Gifts",
        "img_key": "ornaments",
        "price_range": (145000, 2400000),
        "nouns": [
            ("Ismli Oltin Archa O'yinchog'i", "Именной Елочный Шар с Гравировкой", "Custom Engraved Glass Bauble"),
            ("Monogrammali Kashmir Sharf", "Шарф с Именной Вышивкой", "Monogrammed Cashmere Scarf"),
            ("Ismli Charm Sayohat Hamyoni", "Именной Кожаный Тревел-Кейс", "Personalized Leather Folio"),
            ("Shaxsiy O'yilgan Yog'och Quti", "Деревянная Шкатулка с Гравировкой", "Engraved Walnut Keepsake Box"),
            ("Ismli Bayram Krujkasi va Qoshiq", "Именная Новогодняя Кружка", "Custom Gold-Lettered Mug"),
            ("Oilaviy Familiyali Eshik Gulchambari", "Венок с Табличкой Семьи", "Family Crest Door Wreath"),
            ("Shaxsiy Tilakli Kristall Kub", "Хрустальный Куб с 3D Лазером", "3D Laser-Etched Crystal Block"),
            ("Ismli Bolalar Bayram Paypog'i", "Именной Рождественский Носок", "Embroidered Name Stocking"),
        ],
        "specs": {"CustomTime": "24h Artisan Engraving", "MaxChars": "Up to 24 Characters", "GiftWrap": "Complimentary Included"},
    },
]

ADJECTIVES = [
    ("Toshkent", "Ташкент", "Tashkent"),
    ("Shohona", "Королевский", "Royal"),
    ("Kumush", "Серебряный", "Silver"),
    ("Oltin", "Золотой", "Golden"),
    ("Qishki", "Зимний", "Winter"),
    ("Sehrli", "Волшебный", "Enchanted"),
    ("Elita", "Элитный", "Atelier"),
    ("Bayramona", "Праздничный", "Festive"),
]


def generate_catalog(target_count: int = 1024):
    products = []
    idx = 1
    # 16 categories * 64 products = 1,024 realistic products
    per_category = target_count // len(CATEGORIES)

    for cat_idx, cat in enumerate(CATEGORIES):
        imgs = IMAGES[cat["img_key"]]
        min_p, max_p = cat["price_range"]

        for item_idx in range(per_category):
            noun = cat["nouns"][item_idx % len(cat["nouns"])]
            adj = ADJECTIVES[(item_idx // len(cat["nouns"])) % len(ADJECTIVES)]
            edition_num = (item_idx // (len(cat["nouns"]) * len(ADJECTIVES))) + 1
            suffix_uz = f" #{edition_num}" if edition_num > 1 else ""
            suffix_ru = f" #{edition_num}" if edition_num > 1 else ""
            suffix_en = f" #{edition_num}" if edition_num > 1 else ""

            # Round UZS prices cleanly to 5,000 UZS increments
            raw_price = random.randint(min_p // 5000, max_p // 5000) * 5000
            has_discount = (item_idx % 3 == 0) or (cat_idx % 2 == 0 and item_idx % 5 == 0)
            discount_pct = random.choice([10, 15, 20, 25]) if has_discount else 0
            discount_price = (
                int((raw_price * (100 - discount_pct) / 100) // 5000) * 5000
                if has_discount
                else None
            )

            stock = 0 if (item_idx > 3 and item_idx % 29 == 0) else random.randint(8, 85)
            rating = round(random.uniform(4.2, 5.0), 1)
            review_count = random.randint(4, 148)
            sales_count = random.randint(12, 640)

            is_featured = item_idx < 2
            is_bestseller = item_idx in (1, 2, 5)
            is_new_arrival = item_idx in (0, 3, 7)

            # Rotate primary gallery image cleanly so cards have variety
            rotated_imgs = [
                imgs[item_idx % len(imgs)],
                imgs[(item_idx + 1) % len(imgs)],
                imgs[(item_idx + 2) % len(imgs)],
            ]

            pid = f"NY-{cat_idx + 1:02d}-{idx:04d}"
            products.append(
                {
                    "id": pid,
                    "sku": f"QB-{idx:04d}",
                    "categoryId": cat["id"],
                    "categoryName": {"uz": cat["uz"], "ru": cat["ru"], "en": cat["en"]},
                    "name": {
                        "uz": f"{adj[0]} {noun[0]}{suffix_uz}",
                        "ru": f"{adj[1]} {noun[1]}{suffix_ru}",
                        "en": f"{adj[2]} {noun[2]}{suffix_en}",
                    },
                    "description": {
                        "uz": f"2026-2027 Yangi Yil kolleksiyasidan {adj[0].lower()} {noun[0].lower()}. Uyingizga bayramona shukuh, iliqlik va unutilmas muhit bag'ishlash uchun saralangan sifatli mahsulot.",
                        "ru": f"Эксклюзивный товар из новогодней коллекции 2026–2027: {adj[1].lower()} {noun[1].lower()}. Создан для волшебной праздничной атмосферы и теплого семейного уюта.",
                        "en": f"Curated from our 2026-2027 New Year atelier collection: {adj[2]} {noun[2]}. Crafted for lasting seasonal elegance, warmth, and celebratory charm.",
                    },
                    "price": raw_price,
                    "discountPrice": discount_price,
                    "discountPercent": discount_pct,
                    "stock": stock,
                    "rating": rating,
                    "reviewCount": review_count,
                    "salesCount": sales_count,
                    "images": rotated_imgs,
                    "specs": cat["specs"],
                    "featured": is_featured,
                    "bestseller": is_bestseller,
                    "newArrival": is_new_arrival,
                    "giftWrapEligible": True,
                    "active": True,
                }
            )
            idx += 1

    return {"categories": CATEGORIES, "products": products}


if __name__ == "__main__":
    os.makedirs("data", exist_ok=True)
    payload = generate_catalog(1024)
    out_path = os.path.join("data", "catalog.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False)
    print(f"Generated {len(payload['products'])} products across {len(payload['categories'])} categories -> {out_path}")
