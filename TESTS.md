# Tests

Run all tests:

```bash
npm test
```

Watch mode:

```bash
npm run test:watch
```

## Automated tests

| File | Covers | How to run |
|------|--------|------------|
| `src/lib/audit/engine.test.ts` | Cursor Business→Pro for 2-person teams | `npm test` |
| `src/lib/audit/engine.test.ts` | Cursor + Copilot overlap consolidation | `npm test` |
| `src/lib/audit/engine.test.ts` | Claude Team→Pro right-sizing | `npm test` |
| `src/lib/audit/engine.test.ts` | Optimal tier when already right-sized | `npm test` |
| `src/lib/audit/engine.test.ts` | High-tier API spend savings (≥$500/mo) | `npm test` |
| `src/lib/audit/engine.test.ts` | Gemini Ultra downgrade for writing use case | `npm test` |

All six tests live in one file but map to **six distinct audit-engine behaviors** (spec minimum: 5). CI runs `npm run lint`, `npm test`, and `npm run build` on every push to `main`.
