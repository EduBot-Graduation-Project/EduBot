import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { BookOpen, Plus, Search } from 'lucide-react';

import { formatGradeLabel } from '@/features/classrooms/components/ClassroomFormDialog';
import {
  GRADE_LEVELS,
  type GradeLevel,
} from '@/features/classrooms/types/classroom.types';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useQueryFilters } from '@/shared/hooks/useQueryFilters';
import { CreateSubjectDialog } from '../components/CreateSubjectDialog';
import { SubjectCard } from '../components/SubjectCard';
import { TERM_LABELS } from '../components/subject.constants';
import { useSubjects } from '../hooks/useSubjects';
import { TERM_VALUES, type TermEnum } from '../types/subject.types';

type TermFilter = TermEnum | 'ALL';
type GradeFilter = GradeLevel | 'ALL';
type SubjectFilterKey = 'term' | 'grade' | 'q';

export function SubjectsPage() {
  const navigate = useNavigate();
  const { getFilter, setFilter } = useQueryFilters<SubjectFilterKey>();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const selectedTerm = getFilter<TermFilter>('term', 'ALL');
  const selectedGrade = getFilter<GradeFilter>('grade', 'ALL');
  const searchQuery = getFilter('q', '');

  const { data: subjects = [], isLoading } = useSubjects({
    termEnum: selectedTerm === 'ALL' ? undefined : selectedTerm,
    gradeLevelEnum: selectedGrade === 'ALL' ? undefined : selectedGrade,
  });

  const filteredSubjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return subjects;

    return subjects.filter(
      (subject) =>
        subject.name.toLowerCase().includes(query) ||
        subject.description?.toLowerCase().includes(query),
    );
  }, [subjects, searchQuery]);

  const hasActiveFilters =
    selectedTerm !== 'ALL' ||
    selectedGrade !== 'ALL' ||
    searchQuery.trim().length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Subjects & Curriculum
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage academic subjects, organize terms, and inspect uploaded PDF
            lessons.
          </p>
        </div>

        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="mr-2 size-4" />
          Add Subject
        </Button>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          value={selectedTerm}
          onValueChange={(value: string) => setFilter('term', value)}
        >
          <TabsList>
            <TabsTrigger value="ALL">All Terms</TabsTrigger>
            {TERM_VALUES.map((term) => (
              <TabsTrigger key={term} value={term}>
                {TERM_LABELS[term]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setFilter('q', e.target.value)}
              placeholder="Search subjects..."
              className="pl-9"
            />
          </div>

          <Select
            value={selectedGrade}
            onValueChange={(value) => setFilter('grade', value)}
          >
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="All Grades">
                {selectedGrade === 'ALL'
                  ? 'All Grades'
                  : formatGradeLabel(selectedGrade)}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Grades</SelectItem>
              {GRADE_LEVELS.map((grade) => (
                <SelectItem key={grade} value={grade}>
                  {formatGradeLabel(grade)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-52 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredSubjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
          <BookOpen className="size-10 text-muted-foreground" />
          <h3 className="mt-3 text-base font-semibold text-foreground">
            {hasActiveFilters
              ? 'No matching subjects found'
              : 'No subjects created yet'}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {hasActiveFilters
              ? 'Try adjusting your search query, grade level, or term filter.'
              : 'Get started by adding your first subject and uploading its PDF lessons.'}
          </p>
          {!hasActiveFilters && (
            <Button className="mt-4" onClick={() => setIsCreateOpen(true)}>
              <Plus className="mr-2 size-4" />
              Add First Subject
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredSubjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              onSelect={(item) => navigate(`/admin/subjects/${item.id}`)}
            />
          ))}
        </div>
      )}

      <CreateSubjectDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
      />
    </div>
  );
}