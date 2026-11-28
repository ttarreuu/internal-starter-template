'use client';

import { useTransition } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { ActionState } from '@/lib/action';
import { changeRoleAction, setActiveAction } from '../actions';

function report(result: ActionState) {
  if (result?.ok) toast.success(result.message);
  else toast.error(result?.message ?? 'Gagal menyimpan');
}

export function UserRoleSelect({
  userId,
  role,
  roles,
  disabled,
}: {
  userId: string;
  role: string;
  roles: { value: string; label: string }[];
  disabled?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <Select
      defaultValue={role}
      disabled={disabled || pending}
      onValueChange={(value) =>
        startTransition(async () => report(await changeRoleAction(userId, value)))
      }
    >
      <SelectTrigger size="sm" className="w-32" aria-label="Peran">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {roles.map((r) => (
          <SelectItem key={r.value} value={r.value}>
            {r.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function UserActiveToggle({
  userId,
  isActive,
  disabled,
}: {
  userId: string;
  isActive: boolean;
  disabled?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant={isActive ? 'outline' : 'default'}
      size="sm"
      disabled={disabled || pending}
      onClick={() => startTransition(async () => report(await setActiveAction(userId, !isActive)))}
    >
      {isActive ? 'Nonaktifkan' : 'Aktifkan'}
    </Button>
  );
}
