export type UserRole = 'admin' | 'teacher' | 'student'

export interface Profile {
  id: string
  email: string
  full_name: string
  role: UserRole
  phone?: string
  address?: string
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface AcademicYear {
  id: string
  name: string
  start_date: string
  end_date: string
  is_current: boolean
  created_at: string
}

export interface Class {
  id: string
  name: string
  grade_level: number
  section?: string
  academic_year_id: string
  class_teacher_id?: string
  capacity: number
  created_at: string
  // Joined data
  academic_year?: AcademicYear
  class_teacher?: Profile
  student_count?: number
}

export interface Subject {
  id: string
  name: string
  code: string
  description?: string
  credits: number
  created_at: string
}

export interface ClassSubject {
  id: string
  class_id: string
  subject_id: string
  teacher_id?: string
  // Joined data
  class?: Class
  subject?: Subject
  teacher?: Profile
}

export interface Enrollment {
  id: string
  student_id: string
  class_id: string
  enrolled_at: string
  status: 'active' | 'withdrawn' | 'graduated'
  // Joined data
  student?: Profile
  class?: Class
}

export interface TimetableEntry {
  id: string
  class_subject_id: string
  day_of_week: number
  start_time: string
  end_time: string
  room?: string
  // Joined data
  class_subject?: ClassSubject
}

export interface Attendance {
  id: string
  student_id: string
  class_id: string
  date: string
  status: 'present' | 'absent' | 'late' | 'excused'
  remarks?: string
  marked_by: string
  created_at: string
  // Joined data
  student?: Profile
  class?: Class
}

export interface Assessment {
  id: string
  class_subject_id: string
  title: string
  type: 'exam' | 'quiz' | 'assignment' | 'project'
  max_score: number
  weight: number
  due_date?: string
  created_by: string
  created_at: string
  // Joined data
  class_subject?: ClassSubject
}

export interface Grade {
  id: string
  assessment_id: string
  student_id: string
  score?: number
  remarks?: string
  graded_by: string
  graded_at: string
  // Joined data
  assessment?: Assessment
  student?: Profile
}

export interface Announcement {
  id: string
  title: string
  content: string
  type: 'school' | 'class' | 'subject'
  target_class_id?: string
  target_subject_id?: string
  author_id: string
  is_pinned: boolean
  published_at: string
  expires_at?: string
  // Joined data
  author?: Profile
  target_class?: Class
  target_subject?: Subject
}

// Dashboard stats types
export interface DashboardStats {
  totalStudents: number
  totalTeachers: number
  totalClasses: number
  totalSubjects: number
  attendanceRate: number
  averageGrade: number
}

// Day of week helpers
export const DAYS_OF_WEEK = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 7, label: 'Sunday' },
] as const

export function getDayName(day: number): string {
  return DAYS_OF_WEEK.find(d => d.value === day)?.label || ''
}

// Grade helpers
export function calculateGPA(grades: Grade[], assessments: Assessment[]): number {
  if (grades.length === 0) return 0
  
  let totalWeightedScore = 0
  let totalWeight = 0
  
  grades.forEach(grade => {
    if (grade.score !== undefined && grade.score !== null) {
      const assessment = assessments.find(a => a.id === grade.assessment_id)
      if (assessment) {
        const percentage = (grade.score / assessment.max_score) * 100
        totalWeightedScore += percentage * assessment.weight
        totalWeight += assessment.weight
      }
    }
  })
  
  if (totalWeight === 0) return 0
  const percentage = totalWeightedScore / totalWeight
  
  // Convert percentage to 4.0 GPA scale
  if (percentage >= 90) return 4.0
  if (percentage >= 80) return 3.0
  if (percentage >= 70) return 2.0
  if (percentage >= 60) return 1.0
  return 0.0
}

export function getLetterGrade(percentage: number): string {
  if (percentage >= 90) return 'A'
  if (percentage >= 80) return 'B'
  if (percentage >= 70) return 'C'
  if (percentage >= 60) return 'D'
  return 'F'
}
