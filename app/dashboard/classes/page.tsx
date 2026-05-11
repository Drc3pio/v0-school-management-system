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
import { Plus, School, Users } from 'lucide-react'
import Link from 'next/link'
import type { Profile } from '@/lib/types'
import { ClassActionsDropdown } from './class-actions'

export default async function ClassesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user!.id)
    .single()

  const isAdmin = profile?.role === 'admin'

  // Get classes with teacher info and student count
  const { data: classes } = await supabase
    .from('classes')
    .select(`
      *,
      class_teacher:profiles!classes_class_teacher_id_fkey(id, full_name),
      academic_year:academic_years(name)
    `)
    .order('grade_level')
    .order('name')

  // Get enrollment counts for each class
  const classIds = classes?.map(c => c.id) || []
  const { data: enrollmentCounts } = await supabase
    .from('enrollments')
    .select('class_id')
    .in('class_id', classIds)
    .eq('status', 'active')

  const countByClass: Record<string, number> = {}
  enrollmentCounts?.forEach(e => {
    countByClass[e.class_id] = (countByClass[e.class_id] || 0) + 1
  })

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Classes</h1>
          <p className="text-muted-foreground">
            {isAdmin ? 'Manage classes and assign teachers' : 'View your assigned classes'}
          </p>
        </div>
        {isAdmin && (
          <Button asChild>
            <Link href="/dashboard/classes/new">
              <Plus className="mr-2 h-4 w-4" />
              Add Class
            </Link>
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Classes</CardTitle>
          <CardDescription>
            Overview of all classes in the school
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Class</TableHead>
                  <TableHead>Grade Level</TableHead>
                  <TableHead className="hidden md:table-cell">Class Teacher</TableHead>
                  <TableHead className="hidden lg:table-cell">Academic Year</TableHead>
                  <TableHead>Students</TableHead>
                  {isAdmin && <TableHead className="w-[50px]"></TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {classes && classes.length > 0 ? (
                  classes.map((cls) => (
                    <TableRow key={cls.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                            <School className="h-4 w-4 text-primary" />
                          </div>
                          <div>
                            <div className="font-medium">{cls.name}</div>
                            {cls.section && (
                              <div className="text-sm text-muted-foreground">
                                Section {cls.section}
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">Grade {cls.grade_level}</Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {cls.class_teacher?.full_name || (
                          <span className="text-muted-foreground">Not assigned</span>
                        )}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        {cls.academic_year?.name || '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span>{countByClass[cls.id] || 0}</span>
                          <span className="text-muted-foreground">/ {cls.capacity}</span>
                        </div>
                      </TableCell>
                      {isAdmin && (
                        <TableCell>
                          <ClassActionsDropdown classId={cls.id} />
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={isAdmin ? 6 : 5} className="h-24 text-center">
                      No classes found.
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
