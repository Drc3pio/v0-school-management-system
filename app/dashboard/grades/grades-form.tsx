'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Loader2, Save, CheckCircle } from 'lucide-react'
import type { Profile } from '@/lib/types'

interface GradesFormProps {
  students: Profile[]
  assessmentId: string
  maxScore: number
  existingGrades: Record<string, { score: number | null; remarks: string }>
}

export function GradesForm({
  students,
  assessmentId,
  maxScore,
  existingGrades,
}: GradesFormProps) {
  const [grades, setGrades] = useState<Record<string, { score: string; remarks: string }>>(
    Object.fromEntries(
      students.map((s) => [
        s.id,
        {
          score: existingGrades[s.id]?.score?.toString() || '',
          remarks: existingGrades[s.id]?.remarks || '',
        },
      ])
    )
  )
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const router = useRouter()

  const updateGrade = (studentId: string, field: 'score' | 'remarks', value: string) => {
    setGrades((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: value,
      },
    }))
    setSaved(false)
  }

  const handleSave = async () => {
    setIsSaving(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // Delete existing grades for this assessment
    await supabase
      .from('grades')
      .delete()
      .eq('assessment_id', assessmentId)

    // Insert new grades
    const records = students
      .filter((s) => grades[s.id]?.score !== '')
      .map((student) => ({
        assessment_id: assessmentId,
        student_id: student.id,
        score: parseFloat(grades[student.id].score),
        remarks: grades[student.id].remarks || null,
        graded_by: user!.id,
      }))

    if (records.length > 0) {
      await supabase.from('grades').insert(records)
    }

    setIsSaving(false)
    setSaved(true)
    router.refresh()
  }

  const getInitials = (name: string) => {
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
  }

  const getScoreColor = (score: string) => {
    if (!score) return ''
    const percentage = (parseFloat(score) / maxScore) * 100
    if (percentage >= 80) return 'text-green-600'
    if (percentage >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-4 border-b">
        <span className="text-sm text-muted-foreground">
          Max score: <span className="font-medium">{maxScore}</span>
        </span>
      </div>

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
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min="0"
                max={maxScore}
                step="0.5"
                placeholder="Score"
                value={grades[student.id]?.score || ''}
                onChange={(e) => updateGrade(student.id, 'score', e.target.value)}
                className={`w-24 text-right font-medium ${getScoreColor(grades[student.id]?.score)}`}
              />
              <span className="text-muted-foreground">/ {maxScore}</span>
            </div>
            <Input
              placeholder="Remarks"
              value={grades[student.id]?.remarks || ''}
              onChange={(e) => updateGrade(student.id, 'remarks', e.target.value)}
              className="w-48 hidden sm:block"
            />
          </div>
        ))}
      </div>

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
              Save Grades
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
