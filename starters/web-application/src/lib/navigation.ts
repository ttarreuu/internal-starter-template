/** Sidebar navigation. Items with `permission` are hidden from users who lack it. */
import {
  FolderKanban,
  LayoutDashboard,
  ScrollText,
  Bell,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { Permission } from '@/lib/rbac';

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  permission?: Permission;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const navigation: NavGroup[] = [
  {
    label: 'Menu',
    items: [
      {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
        permission: 'dashboard:view',
      },
      { title: 'Projects', href: '/projects', icon: FolderKanban, permission: 'project:read' },
      { title: 'Notifikasi', href: '/notifications', icon: Bell },
    ],
  },
  {
    label: 'Admin',
    items: [
      { title: 'Pengguna', href: '/users', icon: Users, permission: 'user:manage' },
      { title: 'Audit Log', href: '/audit-log', icon: ScrollText, permission: 'audit:read' },
    ],
  },
];
