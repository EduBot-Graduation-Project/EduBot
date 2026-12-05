import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, FileText } from 'lucide-react';

import { EmptyState } from '@/shared/components/common/EmptyState';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { SubjectHeroCard } from '../components/SubjectHeroCard';
import { SubjectLessonsSection } from '../components/SubjectLessonsSection';
import { useSubjectDetails } from '../hooks/useSubjects';

export function SubjectDetailsPage() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const { data: subject, isLoading } = useSubjectDetails(subjectId ?? null);

  return (
    <div className="space-y-6">
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/admin/subjects')}
          className="-ml-2 text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="mr-2 size-4" />
          Back to Subjects
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : !subject ? (
        <EmptyState
          icon={FileText}
          title="Subject not found"
          description="The subject you are looking for does not exist or was removed."
          action={
            <Button onClick={() => navigate('/admin/subjects')}>
              Return to Subjects
            </Button>
          }
        />
      ) : (
        <>
          <SubjectHeroCard subject={subject} />
          <SubjectLessonsSection lessons={subject.lessons ?? []} />
        </>
      )}
    </div>
  );
}