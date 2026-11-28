# rbac

**Purpose:** role → permission checks with ownership support. No storage; roles come from your user record.

**Dependencies:** `@webscale/core` (AppError).

**Public API:** `createRbac<Role, Permission>({ roles })` →

| Method | Behavior |
|---|---|
| `can(role, perm)` | boolean |
| `assert(role, perm)` | throws `AppError.forbidden()` |
| `assertOwnOrAny(subject, ownerId, { own, any })` | passes with `any`, or with `own` when `subject.id === ownerId` |
| `permissionsOf(role)` | grants list or `'*'` |

**Config:** permission strings `resource:action[:scope]`; `'*'` grants all.

```ts
export const rbac = createRbac<Role, Permission>({
  roles: { ADMIN: '*', MEMBER: ['project:read', 'project:update:own'] },
});
rbac.assertOwnOrAny(actor, project.ownerId, { own: 'project:update:own', any: 'project:update:any' });
```

**Integration:** one matrix per app (`src/lib/rbac.ts`); check inside services, not only in UI.

**Testing:** `rbac.test.ts`. App-level permission rules are tested through service tests (e.g. `starters/web-application/src/features/projects/service.test.ts`).
