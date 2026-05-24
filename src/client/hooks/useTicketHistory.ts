'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { getTicketHistory } from '@/client/api/ticketApi'
import type { Ticket } from '@/shared/types'

function toMonthStr(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

function buildDotMap(ticketList: Ticket[]): Map<string, Ticket[]> {
  const map = new Map<string, Ticket[]>()
  for (const t of ticketList) {
    if (!t.completedAt) continue
    const dateStr = new Date(t.completedAt).toISOString().split('T')[0]
    const existing = map.get(dateStr) ?? []
    map.set(dateStr, [...existing, t])
  }
  return map
}

export function useTicketHistory() {
  const [currentMonth, setCurrentMonth] = useState<Date>(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [dotMap, setDotMap] = useState<Map<string, Ticket[]>>(new Map())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const cacheRef = useRef<Map<string, Ticket[]>>(new Map())

  const monthStr = toMonthStr(currentMonth)

  const fetchMonth = useCallback(async (month: string) => {
    if (cacheRef.current.has(month)) {
      const cached = cacheRef.current.get(month)!
      setDotMap(buildDotMap(cached))
      return
    }
    setIsLoading(true)
    try {
      const { tickets } = await getTicketHistory(month)
      cacheRef.current.set(month, tickets)
      setDotMap(buildDotMap(tickets))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchMonth(monthStr)
  }, [monthStr, fetchMonth])

  function goToPrevMonth() {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
    setSelectedDate(null)
  }

  function goToNextMonth() {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
    setSelectedDate(null)
  }

  function goToToday() {
    const now = new Date()
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1))
    setSelectedDate(new Date().toISOString().split('T')[0])
  }

  const selectedTickets = selectedDate ? (dotMap.get(selectedDate) ?? []) : []

  return {
    currentMonth,
    monthStr,
    dotMap,
    selectedDate,
    setSelectedDate,
    selectedTickets,
    isLoading,
    goToPrevMonth,
    goToNextMonth,
    goToToday,
  }
}
