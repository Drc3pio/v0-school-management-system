'use client'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, UserX, GraduationCap, UserCheck, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface EnrollmentActionsProps {
  enrollmentId: string
  currentStatus: string
}

export function EnrollmentActions({ enrollmentId, currentStatus }: EnrollmentActionsProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const updateStatus = async (status: string) => {
    setIsLoading(true)
    const supabase = createClient()
    
    await supabase
      .from('enrollments')
      .update({ status })
      .eq('id', enrollmentId)
    
    router.refresh()
    setIsLoading(false)
  }

  const handleDelete = async () => {
    setIsLoading(true)
    const supabase = createClient()
    
    await supabase.from('enrollments').delete().eq('id', enrollmentId)
    
    router.refresh()
    setIsLoading(false)
    setShowDeleteDialog(false)
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8" disabled={isLoading}>
            <MoreHorizontal className="h-4 w-4" />
            <span className="sr-only">Open menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {currentStatus !== 'active' && (
            <DropdownMenuItem onClick={() => updateStatus('active')}>
              <UserCheck className="mr-2 h-4 w-4" />
              Set Active
            </DropdownMenuItem>
          )}
          {currentStatus !== 'withdrawn' && (
            <DropdownMenuItem onClick={() => updateStatus('withdrawn')}>
              <UserX className="mr-2 h-4 w-4" />
              Mark Withdrawn
            </DropdownMenuItem>
          )}
          {currentStatus !== 'graduated' && (
            <DropdownMenuItem onClick={() => updateStatus('graduated')}>
              <GraduationCap className="mr-2 h-4 w-4" />
              Mark Graduated
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => setShowDeleteDialog(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Enrollment?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the student from this class.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isLoading ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
