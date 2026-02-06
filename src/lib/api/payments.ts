import { supabase } from '../supabase'

const MIDTRANS_SERVER_KEY = (import.meta as any).env.VITE_MIDTRANS_SERVER_KEY
const MIDTRANS_ENV = (import.meta as any).env.VITE_MIDTRANS_ENV || 'sandbox'
const MIDTRANS_API_URL =
  MIDTRANS_ENV === 'sandbox' ? 'https://app.sandbox.midtrans.com/api/v1' : 'https://app.midtrans.com/api/v1'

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
    const encodedKey = btoa(`${MIDTRANS_SERVER_KEY}:`)
    const orderId = `${bookingCode}-${Date.now()}`

    const response = await fetch(`${MIDTRANS_API_URL}/payment-links`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${encodedKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        transaction_details: { order_id: orderId, gross_amount: amount },
        customer_details: { first_name: customerName, email: customerEmail, phone: customerPhone },
        item_details: [{ id: bookingId, price: amount, quantity: 1, name: serviceDetails }],
        expiry: { unit: 'hours', duration: 24 }
      })
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(`Midtrans API error: ${error.message}`)
    }

    const data = await response.json()

    if (!supabase) throw new Error('Supabase client not initialized')
    const { error: dbError } = await supabase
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
    }

    return { success: true, url: data.payment_link, orderId }
  } catch (error) {
    console.error('Error creating payment link:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function getPaymentStatus(transactionId: string) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('transaction_id', transactionId)
      .single()

    if (error) throw error

    const encodedKey = btoa(`${MIDTRANS_SERVER_KEY}:`)
    const response = await fetch(`${MIDTRANS_API_URL}/transactions/${data.order_id}/status`, {
      method: 'GET',
      headers: { 'Authorization': `Basic ${encodedKey}` }
    })

    if (!response.ok) throw new Error(`Midtrans status check failed: ${response.status}`)

    const statusData = await response.json()
    return {
      success: true,
      status: statusData.transaction_status || 'unknown',
      transactionId: transactionId
    }
  } catch (error) {
    console.error('Error checking payment status:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function updatePaymentStatus(transactionId: string, status: string, paymentMethod?: string) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const updateData: any = { status, updated_at: new Date().toISOString() }
    if (paymentMethod) updateData.payment_method = paymentMethod

    const { data, error } = await supabase
      .from('transactions')
      .update(updateData)
      .eq('transaction_id', transactionId)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error updating payment status:', error)
    return null
  }
}

export async function getTransactionByOrderId(orderId: string) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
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

export async function adminGetAllTransactions(limit = 50, offset = 0) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error, count } = await supabase
      .from('transactions')
      .select('*, bookings(*)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) throw error
    return { transactions: data, total: count || 0 }
  } catch (error) {
    console.error('Error fetching transactions:', error)
    return { transactions: [], total: 0 }
  }
}

export async function adminUpdatePaymentStatus(
  transactionId: string,
  status: 'pending' | 'success' | 'failed' | 'expired',
  paymentMethod?: string
) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const updateData: any = { status, updated_at: new Date().toISOString() }
    if (paymentMethod) updateData.payment_method = paymentMethod

    const { data, error } = await supabase
      .from('transactions')
      .update(updateData)
      .eq('transaction_id', transactionId)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error updating payment status:', error)
    return null
  }
}
