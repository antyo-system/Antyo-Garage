import { supabase } from '../supabase'

export async function getServices() {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error fetching services:', error)
    return []
  }
}

export async function getServiceById(serviceId: string) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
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

export async function getServicesByCategory(categoryId: string) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('category_id', categoryId)
      .order('display_order', { ascending: true })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error fetching services by category:', error)
    return []
  }
}

export async function getServicesByVehicleType(vehicleType: 'mobil' | 'motor') {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('vehicle_type', vehicleType)
      .order('display_order', { ascending: true })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error fetching services by vehicle type:', error)
    return []
  }
}

export async function updateService(serviceId: string, updates: Record<string, any>) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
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

export async function adminGetAllServices() {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('services')
      .select('*, categories(*)')
      .order('display_order', { ascending: true })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error fetching services:', error)
    return []
  }
}

export async function adminCreateService(serviceData: Record<string, any>) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('services')
      .insert(serviceData)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error creating service:', error)
    return null
  }
}

export async function adminUpdateService(serviceId: string, updates: Partial<any>) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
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

export async function adminDeleteService(serviceId: string) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { error } = await supabase
      .from('services')
      .delete()
      .eq('id', serviceId)

    if (error) throw error
    return true
  } catch (error) {
    console.error('Error deleting service:', error)
    return false
  }
}
