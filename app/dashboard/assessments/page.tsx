import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Plus, FileText, BookOpen } from 'lucide-react'
import Link from 'next/link'
import { AddAssessmentDialog } from './add-assessment-dialog'
import { AssessmentActions } from './assessment-actions'

export default async function AssessmentsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user!.id)
    .single()

  const isTeacherOrAdmin = profile?.role === 'admin' || profile?.role === 'teacher'

  // Get assessments with related data
  const { data: assessments } = await supabase
    .from('assessments')
    .select(`
      *,
      class_subject:class_subjects(
        subject:subjects(name),
        class:classes(name),
        teacher:profiles(full_name)
      ),
      created_by_profile:profiles!assessments_created_by_fkey(full_name)
    `)
    .order('created_at', { ascending: false })

  // Get class subjects for creating assessments
  const { data: classSubjects } = await supabase
    .from('class_subjects')
    .select(`
      id,
      subject:subjects(id, name),
      class:classes(id, name),
      teacher:profiles(id, full_name)
    `)

  const getTypeBadgeVariant = (type: string) => {
    switch (type) {
      case 'exam':
        return 'destructive'
      case 'quiz':
        return 'default'
      case 'assignment':
        return 'secondary'
      case 'project':
        return 'outline'
      default:
        return 'outline'
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Assessments</h1>
          <p className="text-muted-foreground">
            Manage exams, quizzes, and assignments
          </p>
        </div>
        {isTeacherOrAdmin && (
          <AddAssessmentDialog classSubjects={classSubjects || []} />
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            All Assessments
          </CardTitle>
          <CardDescription>
            List of all assessments across classes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Assessment</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="hidden md:table-cell">Class & Subject</TableHead>
                  <TableHead className="hidden lg:table-cell">Max Score</TableHead>
                  <TableHead className="hidden lg:table-cell">Due Date</TableHead>
                  {isTeacherOrAdmin && <TableHead className="w-[50px]"></TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {assessments && assessments.length > 0 ? (
                  assessments.map((assessment) => (
                    <TableRow key={assessment.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                            <BookOpen className="h-4 w-4 text-primary" />
                          </div>
                          <div>
                            <div className="font-medium">{assessment.title}</div>
                            <div className="text-sm text-muted-foreground">
                              Weight: {assessment.weight}x
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getTypeBadgeVariant(assessment.type)} className="capitalize">
                          {assessment.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div>
                          <div className="font-medium">
                            {assessment.class_subject?.class?.name}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {assessment.class_subject?.subject?.name}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        {assessment.max_score} pts
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        {assessment.due_date
                          ? new Date(assessment.due_date).toLocaleDateString()
                          : '-'}
                      </TableCell>
                      {isTeacherOrAdmin && (
                        <TableCell>
                          <AssessmentActions assessmentId={assessment.id} />
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={isTeacherOrAdmin ? 6 : 5} className="h-24 text-center">
                      No assessments found. Create your first assessment.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
