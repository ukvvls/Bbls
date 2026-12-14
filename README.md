# VAULT v1 — Personal & Family Finance

A first runnable PWA foundation for personal and family budgeting.

## Included in this first build
- Responsive Arabic RTL dashboard with Liquid Glass-inspired styling.
- Local transaction entry, income/expense totals, basic budget threshold, categories and simple analytics.
- Multi-currency transaction records (EGP, USD, EUR, SAR, AED, GBP).
- Initial family workspace UI.
- PWA manifest and service worker shell caching.
- Supabase PostgreSQL schema with household-oriented tables and Row Level Security policies.
- AI assistant placeholder that uses local calculated totals only; no fabricated AI integration.

## Run locally
1. Install Node.js 20 or newer.
2. Extract this ZIP and run:
   ```bash
   npm install
   npm run dev
   ```
3. For a production build:
   ```bash
   npm run build
   ```

## Enable cloud accounts and sync
1. Create a Supabase project.
2. Run `supabase/schema.sql` in its SQL Editor.
3. Copy `.env.example` to `.env` and set:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Important: this UI starter does not yet connect its transaction state to Supabase. Cloud authentication, household invitations, and sync are Phase 1.1 work. Do not treat localStorage as cloud backup.

## AI security
Do not put provider secrets in frontend variables. Implement AI requests through a Supabase Edge Function or another server-side endpoint, authenticate the caller, verify household membership, and send only the minimum necessary financial context.

## Important limitations
- Totals are calculated only for the currently selected currency. They are not converted into a unified base-currency total yet.
- The chart is a simple illustrative trend based on current total, not a daily historical aggregation.
- The current budget is a single manually entered limit, not category-specific or persisted.
- The family member label is descriptive only; real invitations and role permissions need cloud auth integration.
- Offline support currently caches the app shell; queued transaction sync is not implemented.
- Currency exchange rates are not fetched in this version.
- No bank account connection or automatic bank transaction import is implemented.

This is a development starter, not a financial institution or a production-ready financial system. Test calculations and security policies before using real financial records.
