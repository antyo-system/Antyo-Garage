-- ============================================================================
-- IA Garage Carwash - Cleanup Operating Hours Data
-- Remove duplicate operating hours records, keep only NULL day_of_week
-- ============================================================================

-- First, check what we have
-- SELECT id, day_of_week, open_time, close_time FROM operating_hours ORDER BY day_of_week;

-- Keep only the record with day_of_week = NULL (the default operating hours)
-- Delete all records with specific day_of_week values if they exist

DELETE FROM operating_hours 
WHERE day_of_week IS NOT NULL;

-- If there are multiple records with day_of_week = NULL, keep only the first one
DELETE FROM operating_hours 
WHERE day_of_week IS NULL 
AND id NOT IN (
  SELECT id FROM operating_hours 
  WHERE day_of_week IS NULL 
  ORDER BY created_at ASC 
  LIMIT 1
);

-- Verify: should have exactly 1 row
-- SELECT COUNT(*), COUNT(CASE WHEN day_of_week IS NULL THEN 1 END) FROM operating_hours;
