import AppSidebar, { type NavItem } from '@/shared/components/AppSidebar';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/shared/components/ui/sidebar';
import { Outlet, useLocation } from 'react-router';

interface DashboardLayoutProps {
  items: NavItem[];
  roleLabel: string;
}

export default function DashboardLayout({ items, roleLabel }: DashboardLayoutProps) {
  const location = useLocation();
  const currentNav = items.find((item) => location.pathname.startsWith(item.url));

  return (
    <SidebarProvider>
      <AppSidebar items={items} roleLabel={roleLabel} />

      <SidebarInset className="min-w-0">
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b bg-sidebar px-6">
          <div className="flex items-center gap-3">
            <SidebarTrigger className="-ml-1" />
            <h1 className="text-base font-semibold tracking-tight text-foreground">
              {currentNav?.title ?? 'Dashboard'}
            </h1>
          </div>

          <ThemeToggle />
        </header>

        <main className="flex-1 bg-muted/30 p-6">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}