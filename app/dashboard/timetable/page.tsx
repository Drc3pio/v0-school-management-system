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
import { Plus, Calendar } from 'lucide-react'
import { DAYS_OF_WEEK, getDayName } from '@/lib/types'
import type { Profile } from '@/lib/types'
import { AddTimetableDialog } from './add-timetable-dialog'
import { TimetableActions } from './timetable-actions'

export default async function TimetablePage({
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

  const isAdmin = profile?.role === 'admin'
  const params = await searchParams
  const classFilter = params.class

  // Get all classes
  const { data: classes } = await supabase
    .from('classes')
    .select('id, name, grade_level')
    .order('grade_level')
    .order('name')

  // Get class subjects for adding to timetable
  const { data: classSubjects } = await supabase
    .from('class_subjects')
    .select(`
      id,
      class_id,
      subject:subjects(id, name),
      teacher:profiles(id, full_name),
      class:classes(id, name)
    `)

  // Get timetable entries
  let timetableQuery = supabase
    .from('timetable')
    .select(`
      *,
      class_subject:class_subjects(
        id,
        subject:subjects(name),
        teacher:profiles(full_name),
        class:classes(id, name)
      )
    `)
    .order('day_of_week')
    .order('start_time')

  if (classFilter) {
    // Filter by class - need to join through class_subjects
    const { data: filteredClassSubjects } = await supabase
      .from('class_subjects')
      .select('id')
      .eq('class_id', classFilter)

    const classSubjectIds = filteredClassSubjects?.map(cs => cs.id) || []
    if (classSubjectIds.length > 0) {
      timetableQuery = timetableQuery.in('class_subject_id', classSubjectIds)
    }
  }

  const { data: timetable } = await timetableQuery

  // Group timetable by day
  const timetableByDay: Record<number, typeof timetable> = {}
  DAYS_OF_WEEK.forEach(day => {
    timetableByDay[day.value] = timetable?.filter(t => t.day_of_week === day.value) || []
  })

  // Only show weekdays (Mon-Fri) by default
  const weekdays = DAYS_OF_WEEK.slice(0, 5)

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Timetable</h1>
          <p className="text-muted-foreground">
            View and manage class schedules
          </p>
        </div>
        {isAdmin && (
          <AddTimetableDialog classSubjects={classSubjects || []} />
        )}
      </div>

      {/* Class Filter */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Weekly Schedule
              </CardTitle>
              <CardDescription>
                Class schedule for the week
              </CardDescription>
            </div>
            <form className="w-full sm:w-64">
              <Select 
                name="class" 
                defaultValue={classFilter || 'all'}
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
          <div className="grid gap-4 lg:grid-cols-5">
            {weekdays.map((day) => (
              <div key={day.value} className="rounded-lg border">
                <div className="bg-muted px-4 py-2 font-medium text-center border-b">
                  {day.label}
                </div>
                <div className="p-2 space-y-2 min-h-[200px]">
                  {timetableByDay[day.value]?.length > 0 ? (
                    timetableByDay[day.value]?.map((entry) => (
                      <div
                        key={entry.id}
                        className="group relative rounded-md border bg-card p-3 text-sm transition-colors hover:bg-muted/50"
                      >
                        <div className="font-medium truncate">
                          {entry.class_subject?.subject?.name || 'Unknown'}
                        </div>
                        <div className="text-muted-foreground text-xs mt-1">
                          {entry.start_time?.slice(0, 5)} - {entry.end_time?.slice(0, 5)}
                        </div>
                        {entry.class_subject?.class?.name && (
                          <div className="text-muted-foreground text-xs">
                            {entry.class_subject.class.name}
                          </div>
                        )}
                        {entry.room && (
                          <div className="text-muted-foreground text-xs">
                            Room {entry.room}
                          </div>
                        )}
                        {isAdmin && (
                          <div className="absolute right-1 top-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <TimetableActions entryId={entry.id} />
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                      No classes
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
