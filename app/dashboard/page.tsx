import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  Users, 
  School, 
  BookOpen, 
  ClipboardCheck,
  TrendingUp,
  Calendar,
  Bell,
  GraduationCap
} from 'lucide-react'
import type { Profile, Announcement } from '@/lib/types'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

async function getDashboardStats(supabase: Awaited<ReturnType<typeof createClient>>, userRole: string) {
  const [
    { count: studentsCount },
    { count: teachersCount },
    { count: classesCount },
    { count: subjectsCount },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student'),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'teacher'),
    supabase.from('classes').select('*', { count: 'exact', head: true }),
    supabase.from('subjects').select('*', { count: 'exact', head: true }),
  ])

  return {
    totalStudents: studentsCount || 0,
    totalTeachers: teachersCount || 0,
    totalClasses: classesCount || 0,
    totalSubjects: subjectsCount || 0,
  }
}

async function getRecentAnnouncements(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data } = await supabase
    .from('announcements')
    .select(`
      *,
      author:profiles!announcements_author_id_fkey(full_name)
    `)
    .order('published_at', { ascending: false })
    .limit(5)

  return data || []
}

async function getTodaySchedule(supabase: Awaited<ReturnType<typeof createClient>>, userId: string, userRole: string) {
  const today = new Date().getDay() || 7 // Convert Sunday (0) to 7
  
  let query = supabase
    .from('timetable')
    .select(`
      *,
      class_subject:class_subjects(
        subject:subjects(name),
        class:classes(name),
        teacher:profiles(full_name)
      )
    `)
    .eq('day_of_week', today)
    .order('start_time')

  const { data } = await query.limit(5)
  return data || []
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user!.id)
    .single()

  const userProfile = profile as Profile
  const stats = await getDashboardStats(supabase, userProfile.role)
  const announcements = await getRecentAnnouncements(supabase)
  const todaySchedule = await getTodaySchedule(supabase, user!.id, userProfile.role)

  const statCards = [
    { 
      title: 'Total Students', 
      value: stats.totalStudents, 
      icon: Users, 
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30',
      show: userProfile.role === 'admin' || userProfile.role === 'teacher'
    },
    { 
      title: 'Total Teachers', 
      value: stats.totalTeachers, 
      icon: GraduationCap, 
      color: 'text-green-600',
      bgColor: 'bg-green-100 dark:bg-green-900/30',
      show: userProfile.role === 'admin'
    },
    { 
      title: 'Total Classes', 
      value: stats.totalClasses, 
      icon: School, 
      color: 'text-orange-600',
      bgColor: 'bg-orange-100 dark:bg-orange-900/30',
      show: userProfile.role === 'admin'
    },
    { 
      title: 'Total Subjects', 
      value: stats.totalSubjects, 
      icon: BookOpen, 
      color: 'text-purple-600',
      bgColor: 'bg-purple-100 dark:bg-purple-900/30',
      show: userProfile.role === 'admin'
    },
  ].filter(card => card.show)

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back, {userProfile.full_name.split(' ')[0]}!
        </h1>
        <p className="text-muted-foreground">
          {"Here's what's happening at your school today."}
        </p>
      </div>

      {/* Stats Grid */}
      {statCards.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`rounded-lg p-2 ${stat.bgColor}`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's Schedule */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                {"Today's Schedule"}
              </CardTitle>
              <CardDescription>
                Your classes for {new Date().toLocaleDateString('en-US', { weekday: 'long' })}
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/timetable">View All</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {todaySchedule.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Calendar className="h-12 w-12 text-muted-foreground/50 mb-3" />
                <p className="text-sm text-muted-foreground">No classes scheduled for today</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todaySchedule.map((entry: {
                  id: string
                  start_time: string
                  end_time: string
                  room?: string
                  class_subject?: {
                    subject?: { name: string }
                    class?: { name: string }
                    teacher?: { full_name: string }
                  }
                }) => (
                  <div
                    key={entry.id}
                    className="flex items-center gap-4 rounded-lg border p-3"
                  >
                    <div className="flex flex-col items-center justify-center rounded-md bg-muted px-3 py-1.5 text-center">
                      <span className="text-xs text-muted-foreground">
                        {entry.start_time?.slice(0, 5)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {entry.end_time?.slice(0, 5)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">
                        {entry.class_subject?.subject?.name || 'Unknown Subject'}
                      </p>
                      <p className="text-sm text-muted-foreground truncate">
                        {entry.class_subject?.class?.name} 
                        {entry.room && ` • Room ${entry.room}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Announcements */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Recent Announcements
              </CardTitle>
              <CardDescription>Latest updates from your school</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/announcements">View All</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {announcements.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Bell className="h-12 w-12 text-muted-foreground/50 mb-3" />
                <p className="text-sm text-muted-foreground">No announcements yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {announcements.map((announcement: Announcement & { author?: { full_name: string } }) => (
                  <div
                    key={announcement.id}
                    className="flex flex-col gap-1 rounded-lg border p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium line-clamp-1">{announcement.title}</p>
                      {announcement.is_pinned && (
                        <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                          Pinned
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {announcement.content}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                      <span>{announcement.author?.full_name}</span>
                      <span>•</span>
                      <span>
                        {new Date(announcement.published_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions for Admin */}
      {userProfile.role === 'admin' && (
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common administrative tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link href="/dashboard/users">
                  <Users className="h-5 w-5" />
                  <span>Manage Users</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link href="/dashboard/classes">
                  <School className="h-5 w-5" />
                  <span>Manage Classes</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link href="/dashboard/timetable">
                  <Calendar className="h-5 w-5" />
                  <span>Edit Timetable</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link href="/dashboard/announcements">
                  <Bell className="h-5 w-5" />
                  <span>Post Announcement</span>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions for Teacher */}
      {userProfile.role === 'teacher' && (
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common teaching tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link href="/dashboard/attendance">
                  <ClipboardCheck className="h-5 w-5" />
                  <span>Mark Attendance</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link href="/dashboard/grades">
                  <TrendingUp className="h-5 w-5" />
                  <span>Enter Grades</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link href="/dashboard/announcements">
                  <Bell className="h-5 w-5" />
                  <span>Post Announcement</span>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
