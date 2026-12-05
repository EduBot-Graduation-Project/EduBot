import { GraduationCap, Pencil, Trash2 } from 'lucide-react';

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
import type { Student } from '../types/student.types';

interface StudentsTableProps {
  students: Student[];
  isLoading: boolean;
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
}

export function StudentsTable({
  students,
  isLoading,
  onEdit,
  onDelete,
}: StudentsTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <EmptyState
        icon={GraduationCap}
        title="No students found"
        description="Try adjusting your search or grade filter, or enroll a new student."
      />
    );
  }

  return (
    <>
      {/* Mobile Card View */}
      <div className="space-y-3 md:hidden">
        {students.map((student) => (
          <div
            key={student.id}
            className="flex items-start justify-between gap-3 rounded-xl border border-border/70 bg-card p-4"
          >
            <div className="min-w-0 space-y-2">
              <p className="truncate font-semibold text-foreground">
                {student.name}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="font-mono text-xs">
                  {student.studentCode}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {student.classroomName}
                </Badge>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onEdit(student)}
                aria-label={`Edit ${student.name}`}
              >
                <Pencil className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(student)}
                aria-label={`Delete ${student.name}`}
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
              <TableHead>Student Code</TableHead>
              <TableHead>Student Name</TableHead>
              <TableHead>Classroom</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.id}>
                <TableCell>
                  <Badge variant="outline" className="font-mono">
                    {student.studentCode}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium text-foreground">
                  {student.name}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{student.classroomName}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(student)}
                      aria-label={`Edit ${student.name}`}
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(student)}
                      aria-label={`Delete ${student.name}`}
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