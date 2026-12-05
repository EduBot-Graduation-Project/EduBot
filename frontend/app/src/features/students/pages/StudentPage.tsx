import { Plus, Search } from 'lucide-react';

import { PageHeader } from '@/shared/components/common/PageHeader';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { useQueryFilters } from '@/shared/hooks/useQueryFilters';
import {
  GRADE_LEVELS,
  formatGradeLabel,
  type GradeLevel,
} from '@/shared/utils/grade';
import { DeleteStudentDialog } from '../components/DeleteStudentDialog';
import { StudentFormDialog } from '../components/StudentFormDialog';
import { StudentsTable } from '../components/StudentsTable';
import { useStudents } from '../hooks/useStudent';

type GradeFilter = GradeLevel | 'ALL';
type ModalMode = 'create' | 'edit' | 'delete' | '';
type StudentFilterKey = 'grade' | 'q' | 'modal' | 'id';

export default function StudentsPage() {
  const { getFilter, setFilter, setFilters, resetFilters } =
    useQueryFilters<StudentFilterKey>();

  const gradeFilter = getFilter<GradeFilter>('grade', 'ALL');
  const searchQuery = getFilter('q', '');
  const modalMode = getFilter<ModalMode>('modal', '');
  const targetId = getFilter('id', '');

  const selectedGrade = gradeFilter === 'ALL' ? undefined : gradeFilter;
  const { data: students = [], isLoading } = useStudents(selectedGrade);

  const filteredStudents = students.filter((student) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;

    return (
      student.name.toLowerCase().includes(query) ||
      student.studentCode.toLowerCase().includes(query) ||
      student.classroomName.toLowerCase().includes(query)
    );
  });

  const isCreateOpen = modalMode === 'create';
  const editingStudent =
    modalMode === 'edit' && targetId
      ? (students.find((s) => s.id === targetId) ?? null)
      : null;
  const deletingStudent =
    modalMode === 'delete' && targetId
      ? (students.find((s) => s.id === targetId) ?? null)
      : null;

  const closeModal = () => resetFilters(['modal', 'id']);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Students"
        description="Manage enrolled students, generated student codes, and classroom assignments."
        action={
          <Button onClick={() => setFilters({ modal: 'create', id: null })}>
            <Plus className="mr-2 size-4" />
            Add Student
          </Button>
        }
      />

      <Card>
        <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle>All Students</CardTitle>
            <CardDescription>
              {isLoading
                ? 'Loading students...'
                : `Showing ${filteredStudents.length} of ${students.length} student${students.length === 1 ? '' : 's'}`}
            </CardDescription>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setFilter('q', e.target.value)}
                placeholder="Search name, code, or class..."
                className="pl-9"
              />
            </div>

            <div className="w-full sm:w-48">
              <Select
                value={gradeFilter}
                onValueChange={(value) => setFilter('grade', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter by grade">
                    {gradeFilter === 'ALL'
                      ? 'All Grade Levels'
                      : formatGradeLabel(gradeFilter)}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Grade Levels</SelectItem>
                  {GRADE_LEVELS.map((grade) => (
                    <SelectItem key={grade} value={grade}>
                      {formatGradeLabel(grade)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <StudentsTable
            students={filteredStudents}
            isLoading={isLoading}
            onEdit={(student) =>
              setFilters({ modal: 'edit', id: student.id })
            }
            onDelete={(student) =>
              setFilters({ modal: 'delete', id: student.id })
            }
          />
        </CardContent>
      </Card>

      <StudentFormDialog
        open={isCreateOpen}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
      />

      <StudentFormDialog
        open={Boolean(editingStudent)}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        student={editingStudent}
      />

      <DeleteStudentDialog
        student={deletingStudent}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
      />
    </div>
  );
}