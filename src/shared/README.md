# Shared

Code used by two or more features.

```
components/   reusable UI
hooks/        reusable hooks
lib/          ai, db, security, validation
types/        shared types
```

- Move code here only when a second feature actually uses it.
- Shared code never imports from `@/features`.
- Import it as `@/shared/...`.
