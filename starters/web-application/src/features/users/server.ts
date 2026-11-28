import { audit } from '@/lib/audit';
import { db } from '@/lib/db';
import { notifier } from '@/lib/notifications';
import { createUserService, prismaUserRepository } from './service';

export const userService = createUserService({ repo: prismaUserRepository(db), audit, notifier });
