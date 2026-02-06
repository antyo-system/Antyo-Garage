import { supabase } from '../supabase'
import { getOperatingHours } from './operatingHours'

interface TimeSlot {
  id: string
  booking_date: string
  time_start: string
  time_end: string
  service_id: string
  is_available: boolean
  max_concurrent_bookings: number
  current_bookings: number
  booked_count?: number
}

function isDateInCurrentMonth(dateString: string): boolean {
  const date = new Date(`${dateString}T00:00:00`)
  if (Number.isNaN(date.getTime())) return false

  const now = new Date()
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth()
}

export async function getAvailableTimeSlots(bookingDate: string, serviceId?: string): Promise<TimeSlot[]> {
  try {
    if (!isDateInCurrentMonth(bookingDate)) return []
    if (!supabase) throw new Error('Supabase client not initialized')

    if (serviceId) {
      const { data: slots, error: slotsError } = await supabase
        .from('time_slots')
        .select('*')
        .eq('service_id', serviceId)
        .eq('booking_date', bookingDate)
        .order('time_start', { ascending: true })

      if (slotsError) throw slotsError

      let ensuredSlots = slots || []

      if (ensuredSlots.length === 0) return []

      if (!supabase) throw new Error('Supabase client not initialized')
      const slotIds = ensuredSlots.map(slot => slot.id)

      const { data: bookings, error: bookingsError } = await supabase
        .from('bookings')
        .select('time_slot_id')
        .in('time_slot_id', slotIds)
        .neq('booking_status', 'cancelled')

      if (bookingsError) throw bookingsError

      const bookingCounts = new Map<string, number>()
      bookings?.forEach(booking => {
        bookingCounts.set(
          booking.time_slot_id,
          (bookingCounts.get(booking.time_slot_id) || 0) + 1
        )
      })

      return ensuredSlots.map(slot => {
        const bookedCount = bookingCounts.get(slot.id) || 0
        const maxBookings = slot.max_concurrent_bookings || 1
        return {
          ...slot,
          is_available: slot.is_available && bookedCount < maxBookings
        }
      })
    }

    if (!supabase) throw new Error('Supabase client not initialized')
    const { data } = await supabase
      .from('time_slots')
      .select('*')
      .eq('booking_date', bookingDate)
      .order('time_start', { ascending: true })

    return data || []
  } catch (error) {
    console.error('Error fetching time slots:', error)
    return []
  }
}

/**
 * @deprecated Use adminGenerateMonthTimeSlots() instead
 * Admin-only: Generate time slots for a specific date and service
 */
export async function adminGenerateTimeSlots(bookingDate: string, serviceId: string): Promise<TimeSlot[] | null> {
  try {
    if (!isDateInCurrentMonth(bookingDate)) {
      throw new Error('Tanggal harus di bulan berjalan')
    }
    if (!supabase) throw new Error('Supabase client not initialized')

    const { data: existingSlots } = await supabase
      .from('time_slots')
      .select('*')
      .eq('booking_date', bookingDate)
      .eq('service_id', serviceId)
      .order('time_start', { ascending: true })

    if (existingSlots && existingSlots.length > 0) return existingSlots

    // Get operating hours
    const opHours = await getOperatingHours()
    const openTime = opHours?.open_time || '08:00'
    const closeTime = opHours?.close_time || '22:00'

    // Get service duration - hardcoded for now (should fetch from services)
    const durations: Record<string, number> = {
      'default': 30
    }
    const duration = 30 // Default

    // Generate slots
    const slots: Partial<TimeSlot>[] = []
    let currentTime = new Date(`2024-01-01 ${openTime}`)
    const endTime = new Date(`2024-01-01 ${closeTime}`)

    // Helper to format time as HH:MM:SS
    const formatTime = (date: Date): string => {
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      const seconds = String(date.getSeconds()).padStart(2, '0')
      return `${hours}:${minutes}:${seconds}`
    }

    while (currentTime < endTime) {
      const slotStart = formatTime(currentTime)

      currentTime.setMinutes(currentTime.getMinutes() + duration)
      if (currentTime > endTime) break

      const slotEnd = formatTime(currentTime)

      slots.push({
        booking_date: bookingDate,
        time_start: slotStart,
        time_end: slotEnd,
        service_id: serviceId,
        is_available: true,
        max_concurrent_bookings: 1,
        current_bookings: 0
      })

      currentTime.setMinutes(currentTime.getMinutes() + 5)
    }

    if (slots.length === 0) return null

    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('time_slots')
      .insert(slots)
      .select()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error generating time slots:', error)
    return null
  }
}

export async function adminGetTimeSlots(bookingDate: string, serviceId: string): Promise<TimeSlot[]> {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data: slots, error: slotsError } = await supabase
      .from('time_slots')
      .select('*')
      .eq('booking_date', bookingDate)
      .eq('service_id', serviceId)
      .order('time_start', { ascending: true })

    if (slotsError) throw slotsError

    if (!slots || slots.length === 0) return []

    const slotIds = slots.map(slot => slot.id)
    const { data: bookings, error: bookingsError } = await supabase
      .from('bookings')
      .select('time_slot_id')
      .in('time_slot_id', slotIds)
      .neq('booking_status', 'cancelled')

    if (bookingsError) throw bookingsError

    const bookingCounts = new Map<string, number>()
    bookings?.forEach(booking => {
      bookingCounts.set(
        booking.time_slot_id,
        (bookingCounts.get(booking.time_slot_id) || 0) + 1
      )
    })

    return slots.map(slot => ({
      ...slot,
      booked_count: bookingCounts.get(slot.id) || 0
    }))
  } catch (error) {
    console.error('Error fetching time slots:', error)
    return []
  }
}

export async function adminUpdateTimeSlot(timeSlotId: string, updates: Partial<TimeSlot>) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('time_slots')
      .update(updates)
      .eq('id', timeSlotId)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error updating time slot:', error)
    return null
  }
}

export async function adminGenerateMonthTimeSlots() {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)

    const { data: services } = await supabase
      .from('services')
      .select('id, name, duration_minutes')

    if (!services || services.length === 0) {
      throw new Error('Tidak ada layanan yang ditemukan')
    }

    const opHours = await getOperatingHours()
    const openTime = opHours?.open_time || '08:00'
    const closeTime = opHours?.close_time || '22:00'

    // Helper to format time as HH:MM:SS
    const formatTime = (date: Date): string => {
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      const seconds = String(date.getSeconds()).padStart(2, '0')
      return `${hours}:${minutes}:${seconds}`
    }

    let totalGenerated = 0
    const results = []

    const currentDate = new Date(monthStart)
    while (currentDate <= monthEnd) {
      const dateStr = currentDate.toISOString().split('T')[0]

      for (const service of services) {
        const { data: existing } = await supabase
          .from('time_slots')
          .select('id')
          .eq('booking_date', dateStr)
          .eq('service_id', service.id)
          .limit(1)

        if (existing && existing.length > 0) continue

        const slots = []
        let currentTime = new Date(`2024-01-01 ${openTime}`)
        const endTime = new Date(`2024-01-01 ${closeTime}`)

        while (currentTime < endTime) {
          const slotStart = formatTime(currentTime)

          currentTime.setMinutes(currentTime.getMinutes() + service.duration_minutes)
          if (currentTime > endTime) break

          const slotEnd = formatTime(currentTime)

          slots.push({
            booking_date: dateStr,
            time_start: slotStart,
            time_end: slotEnd,
            service_id: service.id,
            is_available: true,
            max_concurrent_bookings: 1,
            current_bookings: 0
          })

          currentTime.setMinutes(currentTime.getMinutes() + 5)
        }

        if (slots.length > 0) {
          const { data, error } = await supabase
            .from('time_slots')
            .insert(slots)
            .select()

          if (error) {
            results.push({ date: dateStr, service: service.name, categoryId: service.category_id, durationMinutes: service.duration_minutes, status: 'error', message: error.message })
          } else {
            totalGenerated += slots.length
            results.push({ date: dateStr, service: service.name, categoryId: service.category_id, durationMinutes: service.duration_minutes, status: 'success', slotsCreated: slots.length })
          }
        }
      }

      currentDate.setDate(currentDate.getDate() + 1)
    }

    return { success: true, totalGenerated, results }
  } catch (error) {
    console.error('Error generating month time slots:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}
