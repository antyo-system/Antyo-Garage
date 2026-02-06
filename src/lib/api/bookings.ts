import { supabase } from '../supabase'

export interface BookingData {
  service_id: string
  time_slot_id: string
  customer_name: string
  customer_phone: string
  customer_email: string
  vehicle_type?: string
  vehicle_plate?: string
  vehicle_color?: string
  notes?: string
  payment_method: string
  total_price: number
}

export async function createBooking(booking: BookingData) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const bookingCode = `BK${Date.now().toString().slice(-8)}`

    const { data, error } = await supabase
      .from('bookings')
      .insert({
        ...booking,
        booking_code: bookingCode,
        payment_status: 'pending',
        booking_status: 'confirmed'
      })
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error creating booking:', error)
    return null
  }
}

export async function getBookingByCode(bookingCode: string) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('booking_code', bookingCode)
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching booking:', error)
    return null
  }
}

export async function getBookingsByPhone(phoneNumber: string) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('customer_phone', phoneNumber)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching bookings:', error)
    return []
  }
}

export async function updateBooking(bookingId: string, updates: Record<string, any>) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('bookings')
      .update(updates)
      .eq('id', bookingId)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error updating booking:', error)
    return null
  }
}

export async function cancelBooking(bookingId: string) {
  try {
    return await updateBooking(bookingId, { booking_status: 'cancelled' })
  } catch (error) {
    console.error('Error cancelling booking:', error)
    return null
  }
}

export async function adminGetAllBookings(limit = 50, offset = 0) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error, count } = await supabase
      .from('bookings')
      .select('*, time_slots(booking_date, time_start, time_end)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) throw error
    return { bookings: data, total: count || 0 }
  } catch (error) {
    console.error('Error fetching bookings:', error)
    return { bookings: [], total: 0 }
  }
}

export async function adminUpdateBookingStatus(
  bookingId: string,
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('bookings')
      .update({ booking_status: status, updated_at: new Date().toISOString() })
      .eq('id', bookingId)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error updating booking status:', error)
    return null
  }
}

export async function adminCreateWalkInBooking(
  booking: BookingData & {
    payment_method?: string
    payment_status?: string
    booking_status?: string
  }
) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const bookingCode = `BK${Date.now().toString().slice(-8)}`
    const payload = {
      ...booking,
      booking_code: bookingCode,
      payment_method: booking.payment_method || 'cash',
      payment_status: booking.payment_status || 'paid',
      booking_status: booking.booking_status || 'confirmed'
    }

    const { data, error } = await supabase
      .from('bookings')
      .insert(payload)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error creating walk-in booking:', error)
    return null
  }
}
