'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { FormField, FormMessage, SubmitButton } from '@/components/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { ActionState } from '@/lib/action';
import { PROJECT_STATUS_LABELS } from '../schema';

export interface ProjectFormValues {
  name: string;
  description: string | null;
  status: string;
  budget: number | null;
  dueDate: Date | null;
}

export function ProjectForm({
  action,
  defaultValues,
  submitLabel = 'Simpan',
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  defaultValues?: ProjectFormValues;
  submitLabel?: string;
}) {
  const [state, formAction] = useActionState(action, null);

  return (
    <form action={formAction} className="grid max-w-2xl gap-5">
      <FormField name="name" label="Nama project" state={state}>
        <Input id="name" name="name" defaultValue={defaultValues?.name} required maxLength={120} />
      </FormField>

      <FormField name="description" label="Deskripsi" state={state}>
        <Textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={defaultValues?.description ?? ''}
        />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-3">
        <FormField name="status" label="Status" state={state}>
          <Select name="status" defaultValue={defaultValues?.status ?? 'PLANNED'}>
            <SelectTrigger id="status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(PROJECT_STATUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <FormField name="budget" label="Anggaran (Rp)" state={state}>
          <Input
            id="budget"
            name="budget"
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            defaultValue={defaultValues?.budget ?? ''}
          />
        </FormField>

        <FormField name="dueDate" label="Tenggat" state={state}>
          <Input
            id="dueDate"
            name="dueDate"
            type="date"
            defaultValue={defaultValues?.dueDate?.toISOString().slice(0, 10) ?? ''}
          />
        </FormField>
      </div>

      <FormMessage state={state} />
      <div className="flex gap-2">
        <SubmitButton>{submitLabel}</SubmitButton>
        <Button variant="outline" asChild>
          <Link href="/projects">Batal</Link>
        </Button>
      </div>
    </form>
  );
}
