import { Pencil, School, Trash2 } from 'lucide-react';

import { EmptyState } from '@/shared/components/common/EmptyState';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { formatGradeLabel } from '@/shared/utils/grade';
import type { Classroom } from '../types/classroom.types';

interface ClassroomsTableProps {
  classrooms: Classroom[];
  isLoading: boolean;
  onEdit: (classroom: Classroom) => void;
  onDelete: (classroom: Classroom) => void;
}

export function ClassroomsTable({
  classrooms,
  isLoading,
  onEdit,
  onDelete,
}: ClassroomsTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (classrooms.length === 0) {
    return (
      <EmptyState
        icon={School}
        title="No classrooms found"
        description="Try changing the grade filter or create a new classroom to get started."
      />
    );
  }

  return (
    <>
      {/* Mobile Card View */}
      <div className="space-y-3 md:hidden">
        {classrooms.map((classroom) => (
          <div
            key={classroom.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-card p-4"
          >
            <div className="min-w-0 space-y-1.5">
              <p className="truncate font-semibold text-foreground">
                {classroom.name}
              </p>
              <Badge variant="secondary">
                {formatGradeLabel(classroom.gradeLevelEnum)}
              </Badge>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onEdit(classroom)}
                aria-label={`Edit ${classroom.name}`}
              >
                <Pencil className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(classroom)}
                aria-label={`Delete ${classroom.name}`}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Classroom Name</TableHead>
              <TableHead>Grade Level</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {classrooms.map((classroom) => (
              <TableRow key={classroom.id}>
                <TableCell className="font-medium text-foreground">
                  {classroom.name}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">
                    {formatGradeLabel(classroom.gradeLevelEnum)}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(classroom)}
                      aria-label={`Edit ${classroom.name}`}
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(classroom)}
                      aria-label={`Delete ${classroom.name}`}
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}