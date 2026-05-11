'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Plus, Loader2 } from 'lucide-react'

interface AddAnnouncementDialogProps {
  classes: { id: string; name: string }[]
  subjects: { id: string; name: string }[]
}

export function AddAnnouncementDialog({ classes, subjects }: AddAnnouncementDialogProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [type, setType] = useState('school')
  const [targetClassId, setTargetClassId] = useState('')
  const [targetSubjectId, setTargetSubjectId] = useState('')
  const [isPinned, setIsPinned] = useState(false)
  
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { error } = await supabase
      .from('announcements')
      .insert({
        title,
        content,
        type,
        target_class_id: type === 'class' ? targetClassId : null,
        target_subject_id: type === 'subject' ? targetSubjectId : null,
        is_pinned: isPinned,
        author_id: user!.id,
      })

    if (error) {
      setError(error.message)
      setIsLoading(false)
    } else {
      setTitle('')
      setContent('')
      setType('school')
      setTargetClassId('')
      setTargetSubjectId('')
      setIsPinned(false)
      setOpen(false)
      router.refresh()
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Announcement
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Announcement</DialogTitle>
          <DialogDescription>
            Share an update with the school community
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Announcement title"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Content</Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your announcement..."
                rows={5}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Audience</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="school">Entire School</SelectItem>
                  <SelectItem value="class">Specific Class</SelectItem>
                  <SelectItem value="subject">Specific Subject</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {type === 'class' && (
              <div className="space-y-2">
                <Label htmlFor="targetClass">Select Class</Label>
                <Select value={targetClassId} onValueChange={setTargetClassId} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((cls) => (
                      <SelectItem key={cls.id} value={cls.id}>
                        {cls.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {type === 'subject' && (
              <div className="space-y-2">
                <Label htmlFor="targetSubject">Select Subject</Label>
                <Select value={targetSubjectId} onValueChange={setTargetSubjectId} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((subject) => (
                      <SelectItem key={subject.id} value={subject.id}>
                        {subject.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="flex items-center space-x-2">
              <Checkbox 
                id="pinned" 
                checked={isPinned} 
                onCheckedChange={(checked) => setIsPinned(checked as boolean)} 
              />
              <Label htmlFor="pinned" className="text-sm font-normal cursor-pointer">
                Pin this announcement to the top
              </Label>
            </div>

            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Publishing...
                </>
              ) : (
                'Publish'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
