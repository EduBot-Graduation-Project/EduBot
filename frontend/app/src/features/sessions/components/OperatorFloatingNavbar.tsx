import { useLogout } from '@/features/auth/hooks/useLogout';
import { BrandLogo } from '@/shared/components/BrandLogo';
import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { Button } from '@/shared/components/ui/button';
import { getCurrentUser } from '@/shared/lib/auth';
import { LogOut } from 'lucide-react';

export function OperatorFloatingNavbar() {
  const logout = useLogout();
  const currentUser = getCurrentUser();

  return (
    <header className="fixed top-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-4xl -translate-x-1/2">
      <nav className="flex h-14 items-center justify-between gap-3 rounded-full border border-border/70 bg-card/85 px-3 shadow-lg shadow-black/5 backdrop-blur-md transition-all dark:shadow-black/30">
        <div className="flex items-center gap-2.5 pl-1">
          <BrandLogo className="size-9 rounded-full shadow-xs" />
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold tracking-tight text-foreground sm:text-base">
              EduBot
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {currentUser && (
            <div className="hidden items-center gap-2 rounded-full border border-border/60 bg-muted/40 py-1 pr-2.5 pl-1.5 lg:flex">
              <div className="flex size-6 items-center justify-center rounded-full bg-primary/15 text-[10px] font-bold uppercase text-primary">
                {currentUser.email.slice(0, 2)}
              </div>
              <span className="max-w-30 truncate text-xs font-medium text-foreground">
                {currentUser.email.split('@')[0]}
              </span>
            </div>
          )}

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={logout}
            title="Logout"
            aria-label="Logout"
            className="size-9 rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="size-4" />
          </Button>
        </div>
      </nav>
    </header>
  );
}
