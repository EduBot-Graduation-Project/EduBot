import { Plus } from 'lucide-react';

import { PageHeader } from '@/shared/components/common/PageHeader';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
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
import { ClassroomFormDialog } from '../components/ClassroomFormDialog';
import { ClassroomsTable } from '../components/ClassroomsTable';
import { DeleteClassroomDialog } from '../components/DeleteClassroomDialog';
import { useClassrooms } from '../hooks/useClassroom';

type GradeFilter = GradeLevel | 'ALL';
type ModalMode = 'create' | 'edit' | 'delete' | '';
type ClassroomFilterKey = 'grade' | 'modal' | 'id';

export default function ClassroomsPage() {
  const { getFilter, setFilter, setFilters, resetFilters } =
    useQueryFilters<ClassroomFilterKey>();

  const gradeFilter = getFilter<GradeFilter>('grade', 'ALL');
  const modalMode = getFilter<ModalMode>('modal', '');
  const targetId = getFilter('id', '');

  const selectedGrade = gradeFilter === 'ALL' ? undefined : gradeFilter;
  const { data: classrooms = [], isLoading } = useClassrooms(selectedGrade);

  const isCreateOpen = modalMode === 'create';
  const editingClassroom =
    modalMode === 'edit' && targetId
      ? (classrooms.find((c) => c.id === targetId) ?? null)
      : null;
  const deletingClassroom =
    modalMode === 'delete' && targetId
      ? (classrooms.find((c) => c.id === targetId) ?? null)
      : null;

  const closeModal = () => resetFilters(['modal', 'id']);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Classrooms"
        description="Manage school classrooms and organize them by grade level."
        action={
          <Button onClick={() => setFilters({ modal: 'create', id: null })}>
            <Plus className="mr-2 size-4" />
            Add Classroom
          </Button>
        }
      />

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>All Classrooms</CardTitle>
            <CardDescription>
              {isLoading
                ? 'Loading classrooms...'
                : `Showing ${classrooms.length} classroom${classrooms.length === 1 ? '' : 's'}`}
            </CardDescription>
          </div>

          <div className="w-full sm:w-52">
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
        </CardHeader>

        <CardContent>
          <ClassroomsTable
            classrooms={classrooms}
            isLoading={isLoading}
            onEdit={(classroom) =>
              setFilters({ modal: 'edit', id: classroom.id })
            }
            onDelete={(classroom) =>
              setFilters({ modal: 'delete', id: classroom.id })
            }
          />
        </CardContent>
      </Card>

      <ClassroomFormDialog
        open={isCreateOpen}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
      />

      <ClassroomFormDialog
        open={Boolean(editingClassroom)}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
        classroom={editingClassroom}
      />

      <DeleteClassroomDialog
        classroom={deletingClassroom}
        onOpenChange={(open) => {
          if (!open) closeModal();
        }}
      />
    </div>
  );
}