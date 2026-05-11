import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Bell, Pin, Plus, Megaphone, School, BookOpen } from 'lucide-react'
import type { Announcement } from '@/lib/types'
import { AddAnnouncementDialog } from './add-announcement-dialog'
import { AnnouncementActions } from './announcement-actions'

export default async function AnnouncementsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user!.id)
    .single()

  const isTeacherOrAdmin = profile?.role === 'admin' || profile?.role === 'teacher'

  // Get announcements with author info
  const { data: announcements } = await supabase
    .from('announcements')
    .select(`
      *,
      author:profiles!announcements_author_id_fkey(id, full_name),
      target_class:classes(name),
      target_subject:subjects(name)
    `)
    .order('is_pinned', { ascending: false })
    .order('published_at', { ascending: false })

  // Get classes and subjects for creating announcements
  const [{ data: classes }, { data: subjects }] = await Promise.all([
    supabase.from('classes').select('id, name').order('name'),
    supabase.from('subjects').select('id, name').order('name'),
  ])

  const getInitials = (name: string) => {
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'school':
        return <Megaphone className="h-4 w-4" />
      case 'class':
        return <School className="h-4 w-4" />
      case 'subject':
        return <BookOpen className="h-4 w-4" />
      default:
        return <Bell className="h-4 w-4" />
    }
  }

  const getTypeBadgeVariant = (type: string) => {
    switch (type) {
      case 'school':
        return 'default'
      case 'class':
        return 'secondary'
      case 'subject':
        return 'outline'
      default:
        return 'outline'
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Announcements</h1>
          <p className="text-muted-foreground">
            {isTeacherOrAdmin ? 'Create and manage announcements' : 'View school announcements'}
          </p>
        </div>
        {isTeacherOrAdmin && (
          <AddAnnouncementDialog 
            classes={classes || []} 
            subjects={subjects || []} 
          />
        )}
      </div>

      <div className="grid gap-4">
        {announcements && announcements.length > 0 ? (
          announcements.map((announcement: Announcement & { 
            author?: { id: string; full_name: string }
            target_class?: { name: string }
            target_subject?: { name: string }
          }) => (
            <Card key={announcement.id} className={announcement.is_pinned ? 'border-primary/50 bg-primary/5' : ''}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-10 w-10 mt-0.5">
                      <AvatarFallback>
                        {getInitials(announcement.author?.full_name || 'A')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <CardTitle className="text-lg">{announcement.title}</CardTitle>
                        {announcement.is_pinned && (
                          <Badge variant="default" className="gap-1">
                            <Pin className="h-3 w-3" />
                            Pinned
                          </Badge>
                        )}
                        <Badge variant={getTypeBadgeVariant(announcement.type)} className="gap-1 capitalize">
                          {getTypeIcon(announcement.type)}
                          {announcement.type}
                        </Badge>
                      </div>
                      <CardDescription className="flex items-center gap-2 flex-wrap">
                        <span>{announcement.author?.full_name}</span>
                        <span>•</span>
                        <span>{new Date(announcement.published_at).toLocaleDateString()}</span>
                        {announcement.target_class && (
                          <>
                            <span>•</span>
                            <span>{announcement.target_class.name}</span>
                          </>
                        )}
                        {announcement.target_subject && (
                          <>
                            <span>•</span>
                            <span>{announcement.target_subject.name}</span>
                          </>
                        )}
                      </CardDescription>
                    </div>
                  </div>
                  {isTeacherOrAdmin && announcement.author?.id === user?.id && (
                    <AnnouncementActions 
                      announcementId={announcement.id} 
                      isPinned={announcement.is_pinned}
                    />
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{announcement.content}</p>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Bell className="h-12 w-12 text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">No announcements yet</p>
              {isTeacherOrAdmin && (
                <p className="text-sm text-muted-foreground mt-1">
                  Create your first announcement to share with everyone
                </p>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
