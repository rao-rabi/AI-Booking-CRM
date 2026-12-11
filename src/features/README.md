# Features

One folder per feature: bookings, availability, customers, inbox, messages, command-bar, demo.
Create a feature's folder when its first code arrives.

```
<feature>/
  data/         repository (DB queries), Zod schemas, types
  api/          thin server actions: auth, validation, then a use case
  use-cases/    one file per business operation
  components/   UI used only by this feature
  hooks/        hooks used only by this feature
  index.ts      the only public entry point
```

- From outside, import a feature as `@/features/<feature>`. Deep imports fail lint.
- Inside a feature, use relative imports.
- Use cases hold the business rules and reach the database only through `data/`.
- Unit tests sit next to the file they test.
