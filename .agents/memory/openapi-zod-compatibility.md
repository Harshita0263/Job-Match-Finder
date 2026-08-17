---
name: OpenAPI and Zod compatibility
description: A workspace-specific constraint for generated API validation schemas.
---

The current generated validation setup uses a Zod 3 runtime while the installed Orval version can emit Zod 4-only helpers for OpenAPI `integer` and `uri` formats.

**Why:** Codegen succeeds but the chained library typecheck fails when generated schemas reference `zod.int()` or `zod.url()`.

**How to apply:** Before upgrading the validation dependency, prefer OpenAPI `number` for numeric API fields and plain `string` for URLs in contracts that must pass the current workspace codegen/typecheck.