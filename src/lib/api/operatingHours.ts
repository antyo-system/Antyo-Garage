import { supabase } from '../supabase'

export async function getOperatingHours() {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('operating_hours')
      .select('open_time, close_time')
      .filter('day_of_week', 'is', null)
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching operating hours:', error)
    return { open_time: '08:00', close_time: '22:00' }
  }
}

export async function updateOperatingHours(openTime: string, closeTime: string) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('operating_hours')
      .update({ open_time: openTime, close_time: closeTime })
      .filter('day_of_week', 'is', null)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error updating operating hours:', error)
    return null
  }
}
