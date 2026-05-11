import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, FileText, Users } from 'lucide-react'
import type { Profile } from '@/lib/types'
import { GradesForm } from './grades-form'

export default async function GradesPage({
  searchParams,
}: {
  searchParams: Promise<{ assessment?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user!.id)
    .single()

  const isTeacherOrAdmin = profile?.role === 'admin' || profile?.role === 'teacher'
  const isStudent = profile?.role === 'student'
  const params = await searchParams
  const assessmentFilter = params.assessment

  // Get assessments for dropdown
  const { data: assessments } = await supabase
    .from('assessments')
    .select(`
      id,
      title,
      type,
      max_score,
      class_subject:class_subjects(
        class:classes(id, name),
        subject:subjects(name)
      )
    `)
    .order('created_at', { ascending: false })

  // If student, show their grades
  if (isStudent) {
    const { data: studentGrades } = await supabase
      .from('grades')
      .select(`
        *,
        assessment:assessments(
          title,
          type,
          max_score,
          class_subject:class_subjects(
            subject:subjects(name),
            class:classes(name)
          )
        )
      `)
      .eq('student_id', user!.id)
      .order('graded_at', { ascending: false })

    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Grades</h1>
          <p className="text-muted-foreground">View your academic performance</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Grade Report
            </CardTitle>
            <CardDescription>All your grades across subjects</CardDescription>
          </CardHeader>
          <CardContent>
            {studentGrades && studentGrades.length > 0 ? (
              <div className="space-y-3">
                {studentGrades.map((grade) => (
                  <div key={grade.id} className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                      <div className="font-medium">{grade.assessment?.title}</div>
                      <div className="text-sm text-muted-foreground">
                        {grade.assessment?.class_subject?.class?.name} - {grade.assessment?.class_subject?.subject?.name}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">
                        {grade.score !== null ? grade.score : '-'} / {grade.assessment?.max_score}
                      </div>
                      {grade.score !== null && grade.assessment?.max_score && (
                        <div className="text-sm text-muted-foreground">
                          {Math.round((grade.score / grade.assessment.max_score) * 100)}%
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <TrendingUp className="h-12 w-12 text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">No grades available yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  // For teachers/admins, show grade entry
  let students: Profile[] = []
  let existingGrades: Record<string, { score: number | null; remarks: string }> = {}
  let selectedAssessment: { id: string; title: string; max_score: number; class_subject?: { class?: { id: string } } } | null = null

  if (assessmentFilter) {
    // Get assessment details
    const { data: assessment } = await supabase
      .from('assessments')
      .select(`
        id,
        title,
        max_score,
        class_subject:class_subjects(
          class:classes(id)
        )
      `)
      .eq('id', assessmentFilter)
      .single()

    selectedAssessment = assessment

    if (assessment?.class_subject?.class?.id) {
      // Get enrolled students
      const { data: enrollments } = await supabase
        .from('enrollments')
        .select(`
          student:profiles!enrollments_student_id_fkey(id, full_name, email)
        `)
        .eq('class_id', assessment.class_subject.class.id)
        .eq('status', 'active')

      students = enrollments?.map(e => e.student as Profile).filter(Boolean) || []

      // Get existing grades
      const { data: grades } = await supabase
        .from('grades')
        .select('student_id, score, remarks')
        .eq('assessment_id', assessmentFilter)

      grades?.forEach(g => {
        existingGrades[g.student_id] = { score: g.score, remarks: g.remarks || '' }
      })
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Grade Entry</h1>
        <p className="text-muted-foreground">Enter and manage student grades</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Enter Grades
              </CardTitle>
              <CardDescription>Select an assessment to enter grades</CardDescription>
            </div>
            <form className="w-full sm:w-80">
              <Select name="assessment" defaultValue={assessmentFilter || ''}>
                <SelectTrigger>
                  <SelectValue placeholder="Select assessment" />
                </SelectTrigger>
                <SelectContent>
                  {assessments?.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.title} - {a.class_subject?.class?.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </form>
          </div>
        </CardHeader>
        <CardContent>
          {!assessmentFilter ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">Select an assessment to enter grades</p>
            </div>
          ) : students.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Users className="h-12 w-12 text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">No students enrolled in this class</p>
            </div>
          ) : (
            <GradesForm
              students={students}
              assessmentId={assessmentFilter}
              maxScore={selectedAssessment?.max_score || 100}
              existingGrades={existingGrades}
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
