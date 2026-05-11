'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Loader2, Save, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react'
import type { Profile } from '@/lib/types'

interface AttendanceFormProps {
  students: Profile[]
  classId: string
  date: string
  existingAttendance: Record<string, { status: string; remarks: string }>
  canEdit: boolean
}

type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused'

export function AttendanceForm({
  students,
  classId,
  date,
  existingAttendance,
  canEdit,
}: AttendanceFormProps) {
  const [attendance, setAttendance] = useState<Record<string, { status: AttendanceStatus; remarks: string }>>(
    Object.fromEntries(
      students.map((s) => [
        s.id,
        existingAttendance[s.id] || { status: 'present', remarks: '' },
      ])
    )
  )
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const router = useRouter()

  const updateAttendance = (studentId: string, field: 'status' | 'remarks', value: string) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: value,
      },
    }))
    setSaved(false)
  }

  const markAllAs = (status: AttendanceStatus) => {
    const updated: typeof attendance = {}
    students.forEach((s) => {
      updated[s.id] = { ...attendance[s.id], status }
    })
    setAttendance(updated)
    setSaved(false)
  }

  const handleSave = async () => {
    setIsSaving(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // Prepare records
    const records = students.map((student) => ({
      student_id: student.id,
      class_id: classId,
      date,
      status: attendance[student.id].status,
      remarks: attendance[student.id].remarks || null,
      marked_by: user!.id,
    }))

    // Delete existing and insert new (upsert)
    await supabase
      .from('attendance')
      .delete()
      .eq('class_id', classId)
      .eq('date', date)

    await supabase.from('attendance').insert(records)

    setIsSaving(false)
    setSaved(true)
    router.refresh()
  }

  const getInitials = (name: string) => {
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'absent':
        return <XCircle className="h-4 w-4 text-red-600" />
      case 'late':
        return <Clock className="h-4 w-4 text-yellow-600" />
      case 'excused':
        return <AlertCircle className="h-4 w-4 text-blue-600" />
      default:
        return null
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'present':
        return 'default'
      case 'absent':
        return 'destructive'
      case 'late':
        return 'secondary'
      case 'excused':
        return 'outline'
      default:
        return 'outline'
    }
  }

  return (
    <div className="space-y-4">
      {canEdit && (
        <div className="flex flex-wrap gap-2 pb-4 border-b">
          <span className="text-sm text-muted-foreground mr-2">Quick actions:</span>
          <Button variant="outline" size="sm" onClick={() => markAllAs('present')}>
            <CheckCircle className="mr-1 h-3 w-3 text-green-600" />
            All Present
          </Button>
          <Button variant="outline" size="sm" onClick={() => markAllAs('absent')}>
            <XCircle className="mr-1 h-3 w-3 text-red-600" />
            All Absent
          </Button>
        </div>
      )}

      <div className="space-y-2">
        {students.map((student) => (
          <div
            key={student.id}
            className="flex items-center gap-4 rounded-lg border p-4"
          >
            <Avatar className="h-10 w-10">
              <AvatarFallback>{getInitials(student.full_name)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="font-medium">{student.full_name}</div>
              <div className="text-sm text-muted-foreground truncate">{student.email}</div>
            </div>
            {canEdit ? (
              <>
                <Select
                  value={attendance[student.id]?.status || 'present'}
                  onValueChange={(v) => updateAttendance(student.id, 'status', v)}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="present">
                      <span className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-600" />
                        Present
                      </span>
                    </SelectItem>
                    <SelectItem value="absent">
                      <span className="flex items-center gap-2">
                        <XCircle className="h-3 w-3 text-red-600" />
                        Absent
                      </span>
                    </SelectItem>
                    <SelectItem value="late">
                      <span className="flex items-center gap-2">
                        <Clock className="h-3 w-3 text-yellow-600" />
                        Late
                      </span>
                    </SelectItem>
                    <SelectItem value="excused">
                      <span className="flex items-center gap-2">
                        <AlertCircle className="h-3 w-3 text-blue-600" />
                        Excused
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Remarks"
                  value={attendance[student.id]?.remarks || ''}
                  onChange={(e) => updateAttendance(student.id, 'remarks', e.target.value)}
                  className="w-48 hidden sm:block"
                />
              </>
            ) : (
              <Badge variant={getStatusBadgeVariant(attendance[student.id]?.status)} className="capitalize">
                {getStatusIcon(attendance[student.id]?.status)}
                <span className="ml-1">{attendance[student.id]?.status}</span>
              </Badge>
            )}
          </div>
        ))}
      </div>

      {canEdit && (
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="text-sm text-muted-foreground">
            {students.length} student{students.length !== 1 ? 's' : ''} total
          </div>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : saved ? (
              <>
                <CheckCircle className="mr-2 h-4 w-4" />
                Saved
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Attendance
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  )
}
