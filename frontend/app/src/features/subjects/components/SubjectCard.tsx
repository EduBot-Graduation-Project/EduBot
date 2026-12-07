import { ArrowRight, BookOpen } from 'lucide-react'

import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card'
import { formatGradeLabel } from '@/shared/utils/grade'
import type { Subject } from '../types/subject.types'
import { TERM_LABELS } from './subject.constants'

interface SubjectCardProps {
  subject: Subject
  onSelect: (subject: Subject) => void
}

export function SubjectCard({ subject, onSelect }: SubjectCardProps) {
  return (
    <Card
      onClick={() => onSelect(subject)}
      className='group flex cursor-pointer flex-col justify-between border-primary/30 border-l-4 transition-all duration-300 hover:border-primary hover:scale-102 hover:bg-muted/10'
    >
      <CardHeader className='space-y-3'>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <Badge className='border-primary/20 bg-primary/10 text-primary'> 
            {formatGradeLabel(subject.gradeLevelEnum)}
          </Badge>
          <Badge variant='secondary'>{TERM_LABELS[subject.termEnum]}</Badge>
        </div>

        <CardTitle className='flex items-center gap-2.5 text-lg'>
          <div className='flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
            <BookOpen className='size-4' />
          </div>
          <span className='line-clamp-1 transition-colors group-hover:text-primary'>
            {subject.name}
          </span>
        </CardTitle>
      </CardHeader>

      <CardContent>
        <CardDescription className='line-clamp-2 min-h-10'>
          {subject.description || 'No description provided for this subject.'}
        </CardDescription>
      </CardContent>

      <CardFooter className='border-t bg-muted/15 pt-3.5'>
        <Button
          type='button'
          variant='ghost'
          className='w-full cursor-pointer justify-between text-primary hover:text-primary! group-hover:text-primary'
        >
          <span>View Lessons</span>
          <ArrowRight className='size-4 transition-transform group-hover:translate-x-1' />
        </Button>
      </CardFooter>
    </Card>
  )
}
