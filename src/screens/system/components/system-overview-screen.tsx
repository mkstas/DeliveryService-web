'use client';

import { useCategories } from '@/screens/categories';
import { ScreenHeader } from '@/screens/dashboard';
import { useDishes } from '@/screens/dishes';
import { useOrders } from '@/screens/orders';
import { useRestaurants } from '@/screens/restaurants';
import { useRoles } from '@/screens/roles';
import { useSpecifications } from '@/screens/specifications';
import { useUsers } from '@/screens/users';
import { ROUTES } from '@/shared/config';
import { Card, CardContent, CardHeader, CardTitle, Skeleton } from '@/shared/ui';
import { type FC } from 'react';
import {
  ClipboardListIcon,
  MonitorCogIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  SoupIcon,
  StoreIcon,
  TagsIcon,
  UsersIcon,
} from 'lucide-react';
import Link from 'next/link';

type StatProps = {
  icon: typeof SoupIcon;
  label: string;
  value: number;
  href: string;
};

const Stat: FC<StatProps> = ({ icon: Icon, label, value, href }) => (
  <Link
    href={href}
    className='flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'
  >
    <div className='flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary'>
      <Icon className='size-4' />
    </div>
    <div className='flex min-w-0 flex-1 flex-col'>
      <span className='text-lg leading-tight font-semibold tabular-nums'>{value}</span>
      <span className='truncate text-xs text-muted-foreground'>{label}</span>
    </div>
  </Link>
);

const StatsSkeleton: FC = () => (
  <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
    {Array.from({ length: 7 }, (_, index) => (
      <Skeleton key={index} className='h-16 w-full rounded-lg' />
    ))}
  </div>
);

export const SystemOverviewScreen: FC = () => {
  const { data: users, isLoading: isUsersLoading } = useUsers();
  const { data: roles, isLoading: isRolesLoading } = useRoles();
  const { data: restaurants, isLoading: isRestaurantsLoading } = useRestaurants();
  const { data: dishes, isLoading: isDishesLoading } = useDishes();
  const { data: categories, isLoading: isCategoriesLoading } = useCategories();
  const { data: specifications, isLoading: isSpecificationsLoading } = useSpecifications();
  const { data: orders, isLoading: isOrdersLoading } = useOrders();

  const isLoading =
    isUsersLoading ||
    isRolesLoading ||
    isRestaurantsLoading ||
    isDishesLoading ||
    isCategoriesLoading ||
    isSpecificationsLoading ||
    isOrdersLoading;

  return (
    <>
      <ScreenHeader title='Панель управления' icon={MonitorCogIcon} />

      <Card>
        <CardHeader className='border-b'>
          <CardTitle>Сводка системы</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <StatsSkeleton />
          ) : (
            <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
              <Stat icon={UsersIcon} label='Пользователи' value={users?.length ?? 0} href={ROUTES.SYSTEM_USERS} />
              <Stat icon={ShieldCheckIcon} label='Роли' value={roles?.length ?? 0} href={ROUTES.SYSTEM_ROLES} />
              <Stat
                icon={StoreIcon}
                label='Рестораны'
                value={restaurants?.length ?? 0}
                href={ROUTES.SYSTEM_RESTAURANTS}
              />
              <Stat icon={SoupIcon} label='Блюда' value={dishes?.length ?? 0} href={ROUTES.SYSTEM_DISHES} />
              <Stat icon={TagsIcon} label='Категории' value={categories?.length ?? 0} href={ROUTES.SYSTEM_CATEGORIES} />
              <Stat
                icon={SlidersHorizontalIcon}
                label='Характеристики'
                value={specifications?.length ?? 0}
                href={ROUTES.SYSTEM_SPECIFICATIONS}
              />
              <Stat icon={ClipboardListIcon} label='Заказы' value={orders?.length ?? 0} href={ROUTES.SYSTEM_ORDERS} />
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
};
