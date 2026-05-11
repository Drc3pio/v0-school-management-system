'use client'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Check, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'

interface AcademicYearActionsProps {
  yearId: string
  isCurrent: boolean
}

export function AcademicYearActions({ yearId, isCurrent }: AcademicYearActionsProps) {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const setAsCurrent = async () => {
    setIsLoading(true)
    const supabase = createClient()
    
    // Unset all current
    await supabase
      .from('academic_years')
      .update({ is_current: false })
      .eq('is_current', true)
    
    // Set this one as current
    await supabase
      .from('academic_years')
      .update({ is_current: true })
      .eq('id', yearId)
    
    router.refresh()
    setIsLoading(false)
  }

  const handleDelete = async () => {
    setIsLoading(true)
    const supabase = createClient()
    await supabase.from('academic_years').delete().eq('id', yearId)
    router.refresh()
    setIsLoading(false)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8" disabled={isLoading}>
          <MoreHorizontal className="h-4 w-4" />
          <span className="sr-only">Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {!isCurrent && (
          <DropdownMenuItem onClick={setAsCurrent}>
            <Check className="mr-2 h-4 w-4" />
            Set as Current
          </DropdownMenuItem>
        )}
        {!isCurrent && <DropdownMenuSeparator />}
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onClick={handleDelete}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
