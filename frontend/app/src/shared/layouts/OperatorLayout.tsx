import { OperatorFloatingNavbar } from '@/features/sessions/components/OperatorFloatingNavbar';
import { Outlet} from 'react-router';

export default function OperatorLayout() {
 
  return (
    <div className="min-h-screen bg-muted/30">
      <OperatorFloatingNavbar/>

      <main className="mx-auto max-w-7xl px-4 pt-24 pb-10 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}