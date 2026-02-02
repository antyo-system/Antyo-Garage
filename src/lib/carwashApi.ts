/**
 * Carwash Services API
 * Semua fungsi untuk fetch/mutate data dari Supabase
 */

import { supabase as _supabase } from './supabase'

// Non-null assertion - in practice, supabase should always be initialized
const supabase = _supabase!

// Helper to validate supabase client
function checkSupabase() {
  if (!supabase) {
    throw new Error('Supabase not initialized. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env')
  }
  return supabase
}

// ============================================================================
// MIDTRANS PAYMENT INTEGRATION
// ============================================================================

const MIDTRANS_SERVER_KEY = (import.meta as any).env.VITE_MIDTRANS_SERVER_KEY
const MIDTRANS_ENV = (import.meta as any).env.VITE_MIDTRANS_ENV || 'sandbox'
const MIDTRANS_API_URL = MIDTRANS_ENV === 'sandbox' 
  ? 'https://app.sandbox.midtrans.com/api/v1'
  : 'https://app.midtrans.com/api/v1'

export async function createPaymentLink(
  bookingId: string,
  bookingCode: string,
  customerName: string,
  customerEmail: string,
  customerPhone: string,
  amount: number,
  serviceDetails: string
) {
  try {
    // Encode server key untuk Basic Auth
    const encodedKey = btoa(`${MIDTRANS_SERVER_KEY}:`)
    
    const orderId = `${bookingCode}-${Date.now()}`
    
    // Create payment link via Midtrans API
    const response = await fetch(`${MIDTRANS_API_URL}/payment-links`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${encodedKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        transaction_details: {
          order_id: orderId,
          gross_amount: amount,
        },
        customer_details: {
          first_name: customerName,
          email: customerEmail,
          phone: customerPhone,
        },
        item_details: [
          {
            id: bookingId,
            price: amount,
            quantity: 1,
            name: serviceDetails,
          }
        ],
        expiry: {
          unit: 'hours',
          duration: 24 // Payment link berlaku 24 jam
        }
      })
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Midtrans API error: ${error.message}`)
    }

    const data = await response.json()
    
    // Simpan transaction record di database
    const sb = checkSupabase()
    const { error: dbError } = await sb
      .from('transactions')
      .insert({
        booking_id: bookingId,
        payment_gateway: 'midtrans',
        transaction_id: data.transaction_id,
        order_id: orderId,
        amount: amount,
        status: 'pending',
        payment_url: data.payment_link,
        payment_method: null,
        expired_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        created_at: new Date().toISOString()
      })

    if (dbError) {
      console.error('Error saving transaction:', dbError)
      // Return payment link even if DB save fails
    }

    return {
      success: true,
      payment_url: data.payment_link,
      transaction_id: data.transaction_id,
      order_id: orderId,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    }
  } catch (error) {
    console.error('Error creating payment link:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create payment link'
    }
  }
}

export async function getPaymentStatus(transactionId: string) {
  try {
    const encodedKey = btoa(`${MIDTRANS_SERVER_KEY}:`)
    
    const response = await fetch(
      `${MIDTRANS_API_URL}/transactions/${transactionId}/status`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${encodedKey}`,
          'Content-Type': 'application/json',
        }
      }
    )

    if (!response.ok) {
      throw new Error(`Failed to fetch payment status`)
    }

    const data = await response.json()
    
    // Map Midtrans status to our status
    let status = 'pending'
    if (data.transaction_status === 'settlement') {
      status = 'success'
    } else if (data.transaction_status === 'pending') {
      status = 'pending'
    } else if (['cancel', 'deny', 'expire'].includes(data.transaction_status)) {
      status = 'failed'
    }

    return {
      success: true,
      status: status,
      transaction_status: data.transaction_status,
      payment_method: data.payment_type,
      paid_at: data.settlement_time
    }
  } catch (error) {
    console.error('Error fetching payment status:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch payment status'
    }
  }
}

export async function updatePaymentStatus(transactionId: string, status: string) {
  try {
    const sb = checkSupabase()
    const { error } = await sb
      .from('transactions')
      .update({ status: status })
      .eq('transaction_id', transactionId)

    if (error) throw error
    return { success: true }
  } catch (error) {
    console.error('Error updating payment status:', error)
    return { success: false, error }
  }
}

export async function getTransactionByOrderId(orderId: string) {
  try {
    const sb = checkSupabase()
    const { data, error } = await sb
      .from('transactions')
      .select('*')
      .eq('order_id', orderId)
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching transaction:', error)
    return null
  }
}

// ============================================================================
// CATEGORIES
// ============================================================================

export async function getCategories() {
  try {
    const sb = checkSupabase()
    const { data, error } = await sb
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true })

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching categories:', error)
    return []
  }
}

// ============================================================================
// SERVICES
// ============================================================================

export async function getServices() {
  try {
    const sb = checkSupabase()
    const { data, error } = await sb
      .from('services')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true })

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching services:', error)
    return []
  }
}

export async function getServicesByCategory(categoryId: string) {
  try {
    const sb = checkSupabase()
    const { data, error } = await sb
      .from('services')
      .select('*')
      .eq('category_id', categoryId)
      .eq('is_active', true)
      .order('display_order', { ascending: true })

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching services by category:', error)
    return []
  }
}

export async function getServicesByVehicleType(vehicleType: 'mobil' | 'motor') {
  try {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('vehicle_type', vehicleType)
      .eq('is_active', true)
      .order('display_order', { ascending: true })

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching services by vehicle type:', error)
    return []
  }
}

export async function getServiceById(serviceId: string) {
  try {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('id', serviceId)
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching service:', error)
    return null
  }
}

export async function updateService(serviceId: string, updates: Record<string, any>) {
  try {
    const { data, error } = await supabase
      .from('services')
      .update(updates)
      .eq('id', serviceId)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error updating service:', error)
    return null
  }
}

// ============================================================================
// TIME SLOTS
// ============================================================================

export async function getAvailableTimeSlots(bookingDate: string, serviceId?: string) {
  try {
    let query = supabase
      .from('time_slots')
      .select('*')
      .eq('booking_date', bookingDate)
      .eq('is_available', true)
      .order('time_start', { ascending: true })

    if (serviceId) {
      query = query.eq('service_id', serviceId)
    }

    const { data, error } = await query

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching time slots:', error)
    return []
  }
}

export async function generateTimeSlots(bookingDate: string, serviceId: string) {
  try {
    // Get operating hours
    const { data: opHours } = await supabase
      .from('operating_hours')
      .select('open_time, close_time')
      .eq('day_of_week', null)
      .single()

    // Get service duration
    const service = await getServiceById(serviceId)
    if (!service) throw new Error('Service not found')

    const openTime = opHours?.open_time || '08:00'
    const closeTime = opHours?.close_time || '22:00'
    const duration = service.duration_minutes

    // Generate slots
    const slots = []
    let currentTime = new Date(`2024-01-01 ${openTime}`)
    const endTime = new Date(`2024-01-01 ${closeTime}`)

    while (currentTime < endTime) {
      const slotStart = currentTime.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      })

      currentTime.setMinutes(currentTime.getMinutes() + duration)
      if (currentTime > endTime) break

      const slotEnd = currentTime.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      })

      slots.push({
        booking_date: bookingDate,
        time_start: slotStart,
        time_end: slotEnd,
        service_id: serviceId,
        is_available: true,
        max_concurrent_bookings: 1,
        current_bookings: 0
      })

      currentTime.setMinutes(currentTime.getMinutes() + 5) // 5 min gap between slots
    }

    // Insert slots to database
    const { data, error } = await supabase
      .from('time_slots')
      .insert(slots)
      .select()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error generating time slots:', error)
    return []
  }
}

export async function updateTimeSlotAvailability(timeSlotId: string, isAvailable: boolean) {
  try {
    const { data, error } = await supabase
      .from('time_slots')
      .update({ is_available: isAvailable })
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

// ============================================================================
// BOOKINGS
// ============================================================================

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
    // Generate unique booking code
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
    return await updateBooking(bookingId, {
      booking_status: 'cancelled'
    })
  } catch (error) {
    console.error('Error cancelling booking:', error)
    return null
  }
}

// ============================================================================
// OPERATING HOURS
// ============================================================================

export async function getOperatingHours() {
  try {
    const { data, error } = await supabase
      .from('operating_hours')
      .select('*')
      .eq('day_of_week', null)
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching operating hours:', error)
    return null
  }
}

export async function updateOperatingHours(hours: {
  open_time: string
  close_time: string
}) {
  try {
    const { data, error } = await supabase
      .from('operating_hours')
      .update(hours)
      .eq('day_of_week', null)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error updating operating hours:', error)
    return null
  }
}

// ============================================================================
// PROMOS
// ============================================================================

export async function getActivePromos() {
  try {
    const { data, error } = await supabase
      .from('promos')
      .select('*')
      .eq('is_active', true)

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching promos:', error)
    return []
  }
}

// ============================================================================
// LOYALTY CARDS
// ============================================================================

export async function getLoyaltyCard(phoneNumber: string) {
  try {
    const { data, error } = await supabase
      .from('loyalty_cards')
      .select('*')
      .eq('customer_phone', phoneNumber)
      .single()

    if (error && error.code !== 'PGRST116') throw error // PGRST116 = no rows
    return data || null
  } catch (error) {
    console.error('Error fetching loyalty card:', error)
    return null
  }
}

export async function createOrUpdateLoyaltyCard(customerPhone: string, customerName: string) {
  try {
    const existing = await getLoyaltyCard(customerPhone)

    if (existing) {
      // Update visits count
      const { data, error } = await supabase
        .from('loyalty_cards')
        .update({
          total_visits: existing.total_visits + 1,
          updated_at: new Date().toISOString()
        })
        .eq('customer_phone', customerPhone)
        .select()
        .single()

      if (error) throw error
      return data
    } else {
      // Create new card
      const { data, error } = await supabase
        .from('loyalty_cards')
        .insert({
          customer_phone: customerPhone,
          customer_name: customerName,
          total_visits: 1,
          free_washes_earned: 0,
          free_washes_used: 0
        })
        .select()
        .single()

      if (error) throw error
      return data
    }
  } catch (error) {
    console.error('Error updating loyalty card:', error)
    return null
  }
}

export default {
  getCategories,
  getServices,
  getServicesByCategory,
  getServicesByVehicleType,
  getServiceById,
  updateService,
  getAvailableTimeSlots,
  generateTimeSlots,
  createBooking,
  getBookingByCode,
  getBookingsByPhone,
  updateBooking,
  cancelBooking,
  getOperatingHours,
  updateOperatingHours,
  getActivePromos,
  getLoyaltyCard,
  createOrUpdateLoyaltyCard,
  // Payment functions
  createPaymentLink,
  getPaymentStatus,
  updatePaymentStatus,
  getTransactionByOrderId
}
