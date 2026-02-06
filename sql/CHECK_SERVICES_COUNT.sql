-- ============================================================================
-- Check Services Count
-- ============================================================================

-- Count total services
SELECT COUNT(*) as total_services FROM services WHERE is_active = true;

-- List all services with category info
SELECT 
  s.id,
  s.name,
  c.name as category,
  s.duration_minutes,
  s.vehicle_type,
  s.is_active
FROM services s
LEFT JOIN categories c ON s.category_id = c.id
WHERE s.is_active = true
ORDER BY c.name, s.name;

-- Count by category
SELECT 
  c.name as category,
  COUNT(s.id) as service_count
FROM services s
LEFT JOIN categories c ON s.category_id = c.id
WHERE s.is_active = true
GROUP BY c.name
ORDER BY service_count DESC;

-- Calculate estimated slots for February 2026 (28 days)
SELECT 
  COUNT(*) as total_services,
  28 as days_in_month,
  24 as slots_per_day,
  (COUNT(*) * 28 * 24) as estimated_total_rows
FROM services 
WHERE is_active = true;
