# Salary Calculator — Latvia

Client-side salary (bruto ↔ neto) calculator for Latvia, supporting 2025, 2026 and 2027 tax rules. Three-language UI (LV/EN/RU), no backend, all state is in the URL so results are shareable.

Built with Vite + React 19 + TypeScript + Tailwind, deployed on Vercel.

## Develop

```sh
npm install        # Node ≥ 20.19
npm run dev        # start Vite dev server
npm run lint       # type-aware ESLint
npm run build      # tsc -b && vite build
npm run preview    # serve the production build locally
```

## Project layout

```
src/
  App.tsx                      # orchestrator: state, URL sync, layout
  main.tsx                     # React root
  index.css                    # Tailwind entry, Inter font, slider styles
  lib/tax/
    config.ts                  # TAX_CONFIG (edit here to add a new year)
    calculator.ts              # pure calculateTaxFromGross / calculateGrossFromNet
    round.ts, types.ts
  lib/url-state.ts             # DEFAULTS, getInitialState, buildUrlSearch
  lib/format.ts                # money, percent and amount-field formatting
  lib/clipboard.ts, use-copy.ts, use-on-screen.ts
  i18n/translations.ts         # LV / EN / RU strings
  components/
    AmountField.tsx            # amount, period switch, slider, quick amounts
    ResultCard.tsx             # the main number and the summary sentence
    Breakdown.tsx              # where the salary goes, reliefs, employer costs
    SpecialConditions.tsx      # pension, disability and status tiles
    YearBlock.tsx              # year switch and the figures of that year
    FormOptions.tsx, Segmented.tsx, CopyButton.tsx, AnimatedCounter.tsx
```

Colours, the `wide` breakpoint (900px) and the font are set in `tailwind.config.js`. Design prototypes are kept in `docs/redesign/prototype`.

## Adding or updating a tax year

Edit `src/lib/tax/config.ts`: add a new entry keyed by year and update `SUPPORTED_YEARS` (the year selector reads it). Then move `DEFAULTS.year` in `src/lib/url-state.ts` to the new year and set `LEGACY_DEFAULT_YEAR` to the year that was the default before, so links shared earlier without a `year` parameter keep their meaning. Update the years in the `index.html` meta description. Each year also carries `avgWage` and `avgWagePeriod` (average gross wage from the Central Statistical Bureau, stat.gov.lv); when the bureau publishes a newer figure, update them and add the period's caption to `avg_period` in `src/i18n/translations.ts`.

## Deploy

Vercel picks up the repo automatically. `vercel.json` at the repo root configures the SPA rewrite, immutable caching on `/assets/*`, and security headers (CSP, Referrer-Policy, Permissions-Policy, X-Content-Type-Options, X-Frame-Options).
