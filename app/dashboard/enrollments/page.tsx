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
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, UserPlus } from 'lucide-react'
import type { Class, Profile } from '@/lib/types'
import { EnrollmentActions } from './enrollment-actions'
import { AddEnrollmentDialog } from './add-enrollment-dialog'

export default async function EnrollmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ class?: string }>
}) {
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

  const params = await searchParams
  const classFilter = params.class

  // Get all classes for filter
  const { data: classes } = await supabase
    .from('classes')
    .select('id, name, grade_level')
    .order('grade_level')
    .order('name')

  // Get enrollments with filters
  let query = supabase
    .from('enrollments')
    .select(`
      *,
      student:profiles!enrollments_student_id_fkey(id, full_name, email),
      class:classes(id, name, grade_level)
    `)
    .order('enrolled_at', { ascending: false })

  if (classFilter) {
    query = query.eq('class_id', classFilter)
  }

  const { data: enrollments } = await query

  // Get available students (not enrolled in selected class)
  const { data: students } = await supabase
    .from('profiles')
    .select('id, full_name, email')
    .eq('role', 'student')
    .order('full_name')

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'active':
        return 'default'
      case 'withdrawn':
        return 'secondary'
      case 'graduated':
        return 'outline'
      default:
        return 'outline'
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Enrollments</h1>
          <p className="text-muted-foreground">
            Manage student enrollments in classes
          </p>
        </div>
        <AddEnrollmentDialog 
          classes={classes as Class[] || []} 
          students={students as Profile[] || []}
          preselectedClassId={classFilter}
        />
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>All Enrollments</CardTitle>
              <CardDescription>
                View and manage student class enrollments
              </CardDescription>
            </div>
            <form className="w-full sm:w-64">
              <Select 
                name="class" 
                defaultValue={classFilter || 'all'}
                onValueChange={(value) => {
                  const url = new URL(window.location.href)
                  if (value === 'all') {
                    url.searchParams.delete('class')
                  } else {
                    url.searchParams.set('class', value)
                  }
                  window.location.href = url.toString()
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter by class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Classes</SelectItem>
                  {classes?.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>
                      {cls.name} (Grade {cls.grade_level})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </form>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Enrolled On</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enrollments && enrollments.length > 0 ? (
                  enrollments.map((enrollment) => (
                    <TableRow key={enrollment.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarFallback>
                              {getInitials(enrollment.student?.full_name || 'U')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">
                              {enrollment.student?.full_name}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {enrollment.student?.email}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {enrollment.class?.name}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(enrollment.status)} className="capitalize">
                          {enrollment.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {new Date(enrollment.enrolled_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <EnrollmentActions enrollmentId={enrollment.id} currentStatus={enrollment.status} />
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      No enrollments found.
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
