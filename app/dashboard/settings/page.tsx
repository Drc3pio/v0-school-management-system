import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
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
import { Settings, Calendar, Plus, BookOpen } from 'lucide-react'
import { AddAcademicYearDialog } from './add-academic-year-dialog'
import { AcademicYearActions } from './academic-year-actions'
import { AddClassSubjectDialog } from './add-class-subject-dialog'

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user!.id)
    .single()

  if (profile?.role !== 'admin') {
    redirect('/dashboard')
  }

  // Get academic years
  const { data: academicYears } = await supabase
    .from('academic_years')
    .select('*')
    .order('start_date', { ascending: false })

  // Get class subjects
  const { data: classSubjects } = await supabase
    .from('class_subjects')
    .select(`
      id,
      class:classes(id, name),
      subject:subjects(id, name),
      teacher:profiles(id, full_name)
    `)
    .order('class_id')

  // Get data for creating class-subject assignments
  const [{ data: classes }, { data: subjects }, { data: teachers }] = await Promise.all([
    supabase.from('classes').select('id, name').order('name'),
    supabase.from('subjects').select('id, name').order('name'),
    supabase.from('profiles').select('id, full_name').eq('role', 'teacher').order('full_name'),
  ])

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage academic years and system configuration
        </p>
      </div>

      {/* Academic Years */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Academic Years
            </CardTitle>
            <CardDescription>
              Manage school academic years
            </CardDescription>
          </div>
          <AddAcademicYearDialog />
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Year</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>End Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {academicYears && academicYears.length > 0 ? (
                  academicYears.map((year) => (
                    <TableRow key={year.id}>
                      <TableCell className="font-medium">{year.name}</TableCell>
                      <TableCell>
                        {new Date(year.start_date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {new Date(year.end_date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {year.is_current ? (
                          <Badge>Current</Badge>
                        ) : (
                          <Badge variant="outline">Inactive</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <AcademicYearActions 
                          yearId={year.id} 
                          isCurrent={year.is_current} 
                        />
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      No academic years configured. Add your first academic year.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Class-Subject Assignments */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Class-Subject Assignments
            </CardTitle>
            <CardDescription>
              Assign subjects and teachers to classes
            </CardDescription>
          </div>
          <AddClassSubjectDialog 
            classes={classes || []} 
            subjects={subjects || []} 
            teachers={teachers || []} 
          />
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Class</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Teacher</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {classSubjects && classSubjects.length > 0 ? (
                  classSubjects.map((cs) => (
                    <TableRow key={cs.id}>
                      <TableCell className="font-medium">
                        {cs.class?.name}
                      </TableCell>
                      <TableCell>{cs.subject?.name}</TableCell>
                      <TableCell>
                        {cs.teacher?.full_name || (
                          <span className="text-muted-foreground">Not assigned</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <ClassSubjectActions classSubjectId={cs.id} />
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      No class-subject assignments. Assign subjects to classes.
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

// Simple delete action for class subjects
function ClassSubjectActions({ classSubjectId }: { classSubjectId: string }) {
  return (
    <form action={async () => {
      'use server'
      const supabase = await createClient()
      await supabase.from('class_subjects').delete().eq('id', classSubjectId)
    }}>
      <Button type="submit" variant="ghost" size="sm" className="text-destructive">
        Delete
      </Button>
    </form>
  )
}
