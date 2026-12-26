import { supabase } from './supabaseClient'

// ==================== ATLET (CRUD) ====================
export const getAthletes = async () => {
  const { data, error } = await supabase
    .from('athletes')
    .select('*')
    .order('name', { ascending: true })
  if (error) throw error
  return data
}

export const createAthlete = async (athlete) => {
  const { data, error } = await supabase
    .from('athletes')
    .insert([athlete])
    .select()
  if (error) throw error
  return data[0]
}

export const updateAthlete = async (id, updates) => {
  const { data, error } = await supabase
    .from('athletes')
    .update(updates)
    .eq('id', id)
    .select()
  if (error) throw error
  return data[0]
}

export const deleteAthlete = async (id) => {
  const { error } = await supabase
    .from('athletes')
    .delete()
    .eq('id', id)
  if (error) throw error
}

// ==================== VOLUME LATIHAN (CRUD) ====================
export const getTrainingLogs = async (athleteId = null) => {
  let query = supabase
    .from('training_logs')
    .select('*, athletes(name, classification)')
    .order('log_date', { ascending: false })

  if (athleteId) query = query.eq('athlete_id', athleteId)

  const { data, error } = await query
  if (error) throw error
  return data
}

export const createTrainingLog = async (log) => {
  const { data, error } = await supabase
    .from('training_logs')
    .insert([log])
    .select()
  if (error) throw error
  return data[0]
}

export const updateTrainingLog = async (id, updates) => {
  const { data, error } = await supabase
    .from('training_logs')
    .update(updates)
    .eq('id', id)
    .select()
  if (error) throw error
  return data[0]
}

export const deleteTrainingLog = async (id) => {
  const { error } = await supabase
    .from('training_logs')
    .delete()
    .eq('id', id)
  if (error) throw error
}

// ==================== HASIL TES / TIME TRIAL (CRUD) ====================
export const getTestResults = async (athleteId = null) => {
  let query = supabase
    .from('test_results')
    .select('*, athletes(name, classification)')
    .order('created_at', { ascending: true })

  if (athleteId) query = query.eq('athlete_id', athleteId)

  const { data, error } = await query
  if (error) throw error
  return data
}

export const createTestResult = async (result) => {
  const { data, error } = await supabase
    .from('test_results')
    .insert([result])
    .select()
  if (error) throw error
  return data[0]
}

export const updateTestResult = async (id, updates) => {
  const { data, error } = await supabase
    .from('test_results')
    .update(updates)
    .eq('id', id)
    .select()
  if (error) throw error
  return data[0]
}

export const deleteTestResult = async (id) => {
  const { error } = await supabase
    .from('test_results')
    .delete()
    .eq('id', id)
  if (error) throw error
}

// ==================== NOMOR TES & GAYA RENANG (CRUD) ====================
export const getTestEvents = async () => {
  const { data, error } = await supabase
    .from('test_events')
    .select('*')
    .order('category', { ascending: false })
    .order('name', { ascending: true })
  if (error) throw error
  return data
}

export const createTestEvent = async (payload) => {
  const { data, error } = await supabase
    .from('test_events')
    .insert([payload])
    .select()
  if (error) throw error
  return data[0]
}

export const updateTestEvent = async (id, updates) => {
  const { data, error } = await supabase
    .from('test_events')
    .update(updates)
    .eq('id', id)
    .select()
  if (error) throw error
  return data[0]
}

export const deleteTestEvent = async (id) => {
  const { error } = await supabase
    .from('test_events')
    .delete()
    .eq('id', id)
  if (error) throw error
}