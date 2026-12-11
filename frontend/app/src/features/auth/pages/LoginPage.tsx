import { ThemeToggle } from '@/shared/components/ThemeToggle';
import { LoginForm } from '../components/LoginForm';

export default function LoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-4 selection:bg-primary selection:text-primary-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 size-96 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"
      />

      <div className="fixed top-4 right-4 z-50 rounded-full border border-border/70 bg-card/80 p-1 shadow-sm backdrop-blur-md">
        <ThemeToggle />
      </div>

      <LoginForm className="animate-in fade-in slide-in-from-bottom-3 relative z-10 rounded-2xl border border-border/70 bg-card/85 shadow-2xl shadow-black/10 backdrop-blur-xl duration-300 dark:shadow-black/40" />
    </div>
  );
}