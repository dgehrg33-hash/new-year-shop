# QorBobo — Yangi Yil Do'koni (New Year E-Commerce Platform)

Full-stack seasonal e-commerce platform with 1,024 localized products across 16 categories, Uzbek (default), Russian, and English localization, UZS pricing, backend-verified cart/checkout/coupons, interactive Christmas Tree Rewards Game, Customer Account, and Administrator Console.

## Running Locally (No Docker Required)

1. Install Node.js dependencies:
   ```bash
   npm install
   ```
2. Generate the 1,024-product catalog via Python seed script:
   ```bash
   python3 scripts/seed_products.py
   ```
3. Configure environment variables in `.env` (see `.env.example`), optionally setting `ADMIN_PASSCODE`. If omitted, the `/admin` console provides an inline first-run passcode claim flow.
4. Start the full-stack server (Express API + Vite frontend on port `3000`):
   ```bash
   npm run dev
   ```
5. Run automated unit tests:
   ```bash
   npx --yes tsx --test src/utils/commerce.test.ts src/utils/treeGame.test.ts
   ```
6. Build for production:
   ```bash
   npm run build
   npm start
   ```
