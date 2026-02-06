# Time Slots Management - Admin-Driven Approach

## Architecture

**No Auto-Generate**: Time slots are NOT automatically generated for users. Instead:

1. **Admin generates slots** for a period (e.g., monthly)
2. **Users browse available slots** from pre-generated inventory
3. **System prevents double-booking** via RLS and validation

---

## For Admin: Generate Time Slots

### Option 1: Generate All Slots for Current Month
```typescript
import { adminGenerateMonthTimeSlots } from '@/lib/api/timeSlots'

// Call from admin dashboard
const result = await adminGenerateMonthTimeSlots()
// Returns: { success: true, totalGenerated: 240, results: [...] }
```

### Option 2: Generate Slots for Specific Date + Service
```typescript
import { adminGenerateTimeSlots } from '@/lib/api/timeSlots'

// Call for a specific date and service
const slots = await adminGenerateTimeSlots('2026-02-10', 'service-uuid')
// Returns: TimeSlot[] or null
```

---

## For Users: Browse Slots

User can only see **existing slots** that admin has generated:

```typescript
import { getAvailableTimeSlots } from '@/lib/api/timeSlots'

// Get slots for a date and service
const slots = await getAvailableTimeSlots('2026-02-10', 'service-uuid')

// If empty → Show "No slots available for this date"
// No auto-generation happens
```

---

## Database Cleanup

When needing to reset time slots (e.g., start fresh):

```sql
-- Delete all slots
DELETE FROM time_slots;

-- Delete slots for specific date range
DELETE FROM time_slots 
WHERE booking_date BETWEEN '2026-02-01' AND '2026-02-28';

-- Delete slots for specific service
DELETE FROM time_slots 
WHERE service_id = 'uuid-here';
```

---

## Advantages of Admin-Driven Approach

✅ **Full Control**: Admin knows exactly how many slots exist  
✅ **Simpler Logic**: No auto-generate complexity or race conditions  
✅ **Predictable**: Users see what's available, nothing surprise-generates  
✅ **Easier Maintenance**: Straightforward debugging and monitoring  
✅ **Business-Aligned**: Matches real-world carwash scheduling (daily/weekly planning)

---

## Implementation Notes

- `getAvailableTimeSlots()` - Simply queries existing slots (no generation)
- `adminGenerateTimeSlots()` - Deprecated but available for single slot generation
- `adminGenerateMonthTimeSlots()` - **Recommended** for batch generation
- Environment variable `VITE_AUTO_GENERATE_SLOTS` - **Removed** (not needed anymore)

---

## Admin Dashboard TODO

- [ ] Create "Generate Slots" button in admin panel
- [ ] Wire up `adminGenerateMonthTimeSlots()` to the button
- [ ] Show generation status/results to admin
- [ ] Add "Delete Slots" cleanup option
