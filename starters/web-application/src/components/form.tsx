'use client';

/**
 * Form helpers for server actions + useActionState.
 *
 *   const [state, action] = useActionState(createThingAction, null);
 *   <form action={action}>
 *     <FormField name="name" label="Nama" state={state}><Input name="name" /></FormField>
 *     <FormMessage state={state} />
 *     <SubmitButton>Simpan</SubmitButton>
 *   </form>
 */
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import type { ActionState } from '@/lib/action';

export function FormField({
  name,
  label,
  description,
  state,
  children,
}: {
  name: string;
  label: string;
  description?: string;
  state: ActionState;
  children: React.ReactNode;
}) {
  const errors = state?.fieldErrors?.[name]?.map((message) => ({ message }));
  return (
    <Field data-invalid={errors?.length ? true : undefined}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      {children}
      {description && <FieldDescription>{description}</FieldDescription>}
      <FieldError errors={errors} />
    </Field>
  );
}

/** Form-level message (non-field errors and success messages). */
export function FormMessage({ state }: { state: ActionState }) {
  if (!state?.message) return null;
  const hasFieldErrors = Boolean(state.fieldErrors && Object.keys(state.fieldErrors).length);
  if (!state.ok && hasFieldErrors) return null; // shown next to the fields instead
  return (
    <p
      role={state.ok ? 'status' : 'alert'}
      className={state.ok ? 'text-sm text-primary' : 'text-sm text-destructive'}
    >
      {state.message}
    </p>
  );
}

export function SubmitButton({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className={className}>
      {pending ? 'Memproses…' : children}
    </Button>
  );
}
