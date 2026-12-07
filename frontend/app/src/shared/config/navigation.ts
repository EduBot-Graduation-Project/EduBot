import { BookOpen, FileText, LayoutDashboard, Presentation, School , GraduationCap} from 'lucide-react';
import type { NavItem } from '@/shared/components/AppSidebar';

export const adminNavigationItems: NavItem[] = [
  { title: 'Overview', url: '/admin/overview', icon: LayoutDashboard },
  { title: 'Classrooms', url: '/admin/classrooms', icon: School },
  { title: 'Students', url: '/admin/students', icon: GraduationCap },
  { title: 'Subjects', url: '/admin/subjects', icon: BookOpen },
  // { title: 'Operators', url: '/admin/operators', icon: BookOpen },
];

export const operatorNavigationItems: NavItem[] = [
  // { title: 'Overview', url: '/operator/overview', icon: LayoutDashboard },
  // { title: 'My Courses', url: '/operator/courses', icon: BookOpen },
  { title: 'Live Sessions', url: '/operator/sessions', icon: Presentation },
];

export const studentNavigationItems: NavItem[] = [
  { title: 'Overview', url: '/student/overview', icon: LayoutDashboard },
  { title: 'My Subjects', url: '/student/subjects', icon: BookOpen },
  { title: 'Sessions Summary', url: '/student/sessions-summary', icon: FileText },
  { title: 'Quizzes', url: '/student/quizzes', icon: FileText },
  { title: 'Assignments', url: '/student/assignments', icon: FileText },
];
