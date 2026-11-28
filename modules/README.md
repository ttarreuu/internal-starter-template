# Modules (`@webscale/modules`)

Contract and rules: `docs/module-guide.md`. Read a module's README only when working on that module.

| Module | Import | Status | Used by |
|---|---|---|---|
| auth | `@webscale/modules/auth`, `…/auth/supabase` | implemented (Supabase adapter) | web-application, ecommerce |
| rbac | `@webscale/modules/rbac` | implemented | web-application, ecommerce |
| audit-log | `@webscale/modules/audit-log` | implemented | web-application, ecommerce |
| notification | `@webscale/modules/notification` | implemented (in-app, email interface, console) | web-application |

Planned only when a project needs them (don't pre-build): file-upload (Supabase Storage), booking, reporting helpers. Payment and inventory interfaces arrive with the e-commerce starter.

```bash
bun run test        # in modules/
```
