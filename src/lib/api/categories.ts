import { supabase } from '../supabase'

export async function getCategories() {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error fetching categories:', error)
    return []
  }
}

export async function adminGetAllCategories() {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error fetching categories:', error)
    return []
  }
}

export async function adminCreateCategory(name: string, description: string = '', displayOrder: number = 0) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('categories')
      .insert({ name, description, display_order: displayOrder })
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error creating category:', error)
    return null
  }
}

export async function adminUpdateCategory(categoryId: string, updates: Record<string, any>) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { data, error } = await supabase
      .from('categories')
      .update(updates)
      .eq('id', categoryId)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error updating category:', error)
    return null
  }
}

export async function adminDeleteCategory(categoryId: string) {
  try {
    if (!supabase) throw new Error('Supabase client not initialized')
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', categoryId)

    if (error) throw error
    return true
  } catch (error) {
    console.error('Error deleting category:', error)
    return false
  }
}
