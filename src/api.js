import { supabase } from './supabaseClient'

// ==================== ATLET (CRUD & FOTO) ====================
export const uploadAthletePhoto = async (file) => {
  const fileExt = file.name.split('.').pop()
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`
  const filePath = `profiles/${fileName}`

  const { error: uploadError } = await supabase.storage
    .from('athlete-photos')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    })

  if (uploadError) throw uploadError

  const { data } = supabase.storage
    .from('athlete-photos')
    .getPublicUrl(filePath)

  return data.publicUrl
}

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

export const bulkCreateAthletes = async (rows) => {
  if (!Array.isArray(rows) || rows.length === 0) return []
  const { data, error } = await supabase
    .from('athletes')
    .insert(rows)
    .select()
  if (error) throw error
  return data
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

export const deleteAllAthletes = async () => {
  const { error } = await supabase
    .from('athletes')
    .delete()
    .not('id', 'is', null)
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

// ==================== HASIL TES / TIME TRIAL (CRUD & BULK IMPORT) ====================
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

export const bulkCreateTestResults = async (rows) => {
  if (!Array.isArray(rows) || rows.length === 0) return []
  const { data, error } = await supabase
    .from('test_results')
    .insert(rows)
    .select()
  if (error) throw error
  return data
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

// ==================== KATEGORI TES (CRUD) ====================
export const getTestCategories = async () => {
  const { data, error } = await supabase
    .from('test_categories')
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export const createTestCategory = async (payload) => {
  const { data, error } = await supabase
    .from('test_categories')
    .insert([payload])
    .select()
  if (error) throw error
  return data[0]
}

export const updateTestCategory = async (id, updates) => {
  const { data, error } = await supabase
    .from('test_categories')
    .update(updates)
    .eq('id', id)
    .select()
  if (error) throw error
  return data[0]
}

export const deleteTestCategory = async (id) => {
  const { error } = await supabase
    .from('test_categories')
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

// ==================== KLASIFIKASI (CRUD) ====================
export const getClassifications = async () => {
  const { data, error } = await supabase
    .from('classifications')
    .select('*')
    .order('code', { ascending: true })
  if (error) throw error
  return data
}

export const createClassification = async (payload) => {
  const { data, error } = await supabase
    .from('classifications')
    .insert([payload])
    .select()
  if (error) throw error
  return data[0]
}

export const updateClassification = async (id, updates) => {
  const { data, error } = await supabase
    .from('classifications')
    .update(updates)
    .eq('id', id)
    .select()
  if (error) throw error
  return data[0]
}

export const deleteClassification = async (id) => {
  const { error } = await supabase
    .from('classifications')
    .delete()
    .eq('id', id)
  if (error) throw error
}

// ==================== KOMPER / PROBABILITY (CRUD) ====================
export const getComparisons = async () => {
  const { data, error } = await supabase
    .from('comparisons')
    .select('*')
    .order('time_seconds', { ascending: true })
  if (error) throw error
  return data
}

export const createComparison = async (payload) => {
  const { data, error } = await supabase
    .from('comparisons')
    .insert([payload])
    .select()
  if (error) throw error
  return data[0]
}

export const updateComparison = async (id, updates) => {
  const { data, error } = await supabase
    .from('comparisons')
    .update(updates)
    .eq('id', id)
    .select()
  if (error) throw error
  return data[0]
}

export const deleteComparison = async (id) => {
  const { error } = await supabase
    .from('comparisons')
    .delete()
    .eq('id', id)
  if (error) throw error
}

// ==================== PROBABILITY TAHUNAN (CRUD & BULK IMPORT) ====================
export const getAnnualProbabilities = async (year = null) => {
  let query = supabase
    .from('annual_probabilities')
    .select('*')
    .order('year', { ascending: false })
    .order('time_seconds', { ascending: true })

  if (year) query = query.eq('year', Number(year))

  const { data, error } = await query
  if (error) throw error
  return data
}

export const createAnnualProbability = async (payload) => {
  const { data, error } = await supabase
    .from('annual_probabilities')
    .insert([payload])
    .select()
  if (error) throw error
  return data[0]
}

export const bulkCreateAnnualProbabilities = async (rows) => {
  if (!Array.isArray(rows) || rows.length === 0) return []
  const { data, error } = await supabase
    .from('annual_probabilities')
    .insert(rows)
    .select()
  if (error) throw error
  return data
}

export const updateAnnualProbability = async (id, updates) => {
  const { data, error } = await supabase
    .from('annual_probabilities')
    .update(updates)
    .eq('id', id)
    .select()
  if (error) throw error
  return data[0]
}

export const deleteAnnualProbability = async (id) => {
  const { error } = await supabase
    .from('annual_probabilities')
    .delete()
    .eq('id', id)
  if (error) throw error
}

export const deleteAnnualProbabilitiesByYear = async (year) => {
  const { error } = await supabase
    .from('annual_probabilities')
    .delete()
    .eq('year', Number(year))
  if (error) throw error
}