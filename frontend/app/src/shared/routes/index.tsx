import { createBrowserRouter, Navigate } from 'react-router';

import LoginPage from '@/features/auth/pages/LoginPage';
import OverviewPage from '@/features/overview/pages/OverviewPage';
import ClassroomsPage from '@/features/classrooms/pages/ClassroomsPage';
import {
  adminNavigationItems,
  studentNavigationItems,
} from '@/shared/config/navigation';
import DashboardLayout from '@/shared/layouts/AdminLayout';
import NotFoundPage from '@/shared/pages/NotFoundPage';
import { getCurrentUser, getDefaultRouteByRole } from '@/shared/lib/auth';
import { GuestGuard } from '@/shared/routes/GuestGuard';
import { RoleGuard } from '@/shared/routes/RoleGuard';
import StudentsPage from '@/features/students/pages/StudentPage';
import { SubjectsPage } from '@/features/subjects/pages/SubjectsPage';
import { SubjectDetailsPage } from '@/features/subjects/pages/SubjectDetailsPage';
import { LiveSessionsPage } from '@/features/sessions/pages/LiveSessionsPage';
import { SessionDetailsPage } from '@/features/sessions/pages/SessionDetailsPage';
import OperatorLayout from '../layouts/OperatorLayout';

// eslint-disable-next-line react-refresh/only-export-components
function RootRedirect() {
  const user = getCurrentUser();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getDefaultRouteByRole(user.role)} replace />;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootRedirect />,
    errorElement: <NotFoundPage />,
  },
  {
    element: <GuestGuard />,
    children: [{ path: '/login', element: <LoginPage /> }],
  },
  {
    element: <RoleGuard allowedRoles={['Admin']} />,
    children: [
      {
        path: '/admin',
        element: (
          <DashboardLayout items={adminNavigationItems} roleLabel="Admin Portal" />
        ),
        children: [
          { index: true, element: <Navigate to="overview" replace /> },
          { path: 'overview', element: <OverviewPage /> },
          { path: 'classrooms', element: <ClassroomsPage /> },
          { path: 'students', element: <StudentsPage /> },
          { path: 'subjects', element: <SubjectsPage /> },
          { path: 'subjects/:subjectId', element: <SubjectDetailsPage /> },
        ],
      },
    ],
  },
  {
    element: <RoleGuard allowedRoles={['Operator']} />,
    children: [
      {
        path: '/operator',
        element: <OperatorLayout />,
        children: [
          { index: true, element: <Navigate to="sessions" replace /> },
          { path: 'sessions', element: <LiveSessionsPage /> },
          { path: 'sessions/:sessionId', element: <SessionDetailsPage /> },
        ],
      },
    ],
  },
  {
    element: <RoleGuard allowedRoles={['Student']} />,
    children: [
      {
        path: '/student',
        element: (
          <DashboardLayout
            items={studentNavigationItems}
            roleLabel="Student Portal"
          />
        ),
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },
          { path: 'dashboard', element: <div>Student Dashboard</div> },
          { path: 'subjects', element: <div>My Subjects</div> },
          { path: 'notes', element: <div>Lecture Notes</div> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);