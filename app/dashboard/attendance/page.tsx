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
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ClipboardCheck, Calendar, Users, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react'
import type { Profile, Class } from '@/lib/types'
import { AttendanceForm } from './attendance-form'

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ class?: string; date?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user!.id)
    .single()

  const isTeacherOrAdmin = profile?.role === 'admin' || profile?.role === 'teacher'
  const params = await searchParams
  const classFilter = params.class
  const dateFilter = params.date || new Date().toISOString().split('T')[0]

  // Get classes
  const { data: classes } = await supabase
    .from('classes')
    .select('id, name, grade_level')
    .order('grade_level')
    .order('name')

  // Get attendance stats for the selected date
  const { data: attendanceStats } = await supabase
    .from('attendance')
    .select('status')
    .eq('date', dateFilter)

  const stats = {
    present: attendanceStats?.filter(a => a.status === 'present').length || 0,
    absent: attendanceStats?.filter(a => a.status === 'absent').length || 0,
    late: attendanceStats?.filter(a => a.status === 'late').length || 0,
    excused: attendanceStats?.filter(a => a.status === 'excused').length || 0,
  }

  // Get enrolled students for selected class
  let students: Profile[] = []
  let existingAttendance: Record<string, { status: string; remarks: string }> = {}

  if (classFilter) {
    const { data: enrollments } = await supabase
      .from('enrollments')
      .select(`
        student:profiles!enrollments_student_id_fkey(id, full_name, email)
      `)
      .eq('class_id', classFilter)
      .eq('status', 'active')

    students = enrollments?.map(e => e.student as Profile).filter(Boolean) || []

    // Get existing attendance for this date
    const { data: attendance } = await supabase
      .from('attendance')
      .select('student_id, status, remarks')
      .eq('class_id', classFilter)
      .eq('date', dateFilter)

    attendance?.forEach(a => {
      existingAttendance[a.student_id] = { status: a.status, remarks: a.remarks || '' }
    })
  }

  const getInitials = (name: string) => {
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Attendance</h1>
          <p className="text-muted-foreground">
            {isTeacherOrAdmin ? 'Mark and manage student attendance' : 'View your attendance records'}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Present</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.present}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Absent</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.absent}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Late</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.late}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Excused</CardTitle>
            <AlertCircle className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.excused}</div>
          </CardContent>
        </Card>
      </div>

      {/* Attendance Form */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5" />
                Mark Attendance
              </CardTitle>
              <CardDescription>
                Select a class and date to mark attendance
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <form className="flex gap-2">
                <input 
                  type="date" 
                  name="date" 
                  defaultValue={dateFilter}
                  className="rounded-md border px-3 py-2 text-sm"
                />
                <Select name="class" defaultValue={classFilter || ''}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes?.map((cls) => (
                      <SelectItem key={cls.id} value={cls.id}>
                        {cls.name} (Grade {cls.grade_level})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button type="submit">Load</Button>
              </form>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {!classFilter ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Users className="h-12 w-12 text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">Select a class to mark attendance</p>
            </div>
          ) : students.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Users className="h-12 w-12 text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">No students enrolled in this class</p>
            </div>
          ) : (
            <AttendanceForm
              students={students}
              classId={classFilter}
              date={dateFilter}
              existingAttendance={existingAttendance}
              canEdit={isTeacherOrAdmin}
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
