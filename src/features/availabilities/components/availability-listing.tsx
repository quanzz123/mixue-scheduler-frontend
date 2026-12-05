import { useState } from 'react';
import type { ShiftPeriod } from '../constants';
import { AvailabilityMatrixCard } from './availability-matrix-card';
import { AvailabilityStaffRow, slotKey, type AvailabilityStaff } from './availability-staff-row';
import { AvailabilityToolbar } from './availability-toolbar';

// TODO: replace the mock data with the API once it is wired up.
const MOCK_STAFF: AvailabilityStaff[] = [
  {
    id: '1',
    fullName: 'Nguyễn Văn A',
    phone: '0912 345 678',
    stores: [
      { id: 's1', name: 'CS1', isPrimary: true },
      { id: 's2', name: 'CS2', isPrimary: false }
    ],
    slots: ['0:MORNING', '0:EVENING', '1:AFTERNOON', '1:EVENING', '2:MORNING']
  },
  {
    id: '2',
    fullName: 'Trần Thị B',
    phone: '0987 111 222',
    stores: [{ id: 's1', name: 'CS1', isPrimary: true }],
    slots: ['0:AFTERNOON', '0:EVENING', '1:AFTERNOON']
  },
  {
    id: '3',
    fullName: 'Lê Hoàng C',
    phone: '0903 777 888',
    stores: [
      { id: 's2', name: 'CS2', isPrimary: true },
      { id: 's3', name: 'CS3', isPrimary: false }
    ],
    slots: []
  }
];

const MOCK_DAY_DATES = ['07/12', '08/12', '09/12', '10/12', '11/12', '12/12', '13/12'];

export default function AvailabilityListing() {
  const [search, setSearch] = useState('');
  const [original, setOriginal] = useState(MOCK_STAFF);
  const [staff, setStaff] = useState(MOCK_STAFF);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const keyword = search.trim().toLowerCase();
  const visible = staff.filter(
    (s) => !keyword || s.fullName.toLowerCase().includes(keyword) || s.phone.includes(keyword)
  );
  const submittedCount = staff.filter((s) => s.slots.length > 0).length;
  const isDirty = staff !== original;

  const toggleSlot = (id: string, dayIndex: number, period: ShiftPeriod) => {
    const key = slotKey(dayIndex, period);
    setStaff((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              slots: s.slots.includes(key) ? s.slots.filter((k) => k !== key) : [...s.slots, key]
            }
          : s
      )
    );
  };

  const toggleSelect = (id: string, checked: boolean) =>
    setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)));

  return (
    <AvailabilityMatrixCard
      toolbar={
        <AvailabilityToolbar
          weekLabel='07/12 - 13/12/2026'
          search={search}
          onSearchChange={setSearch}
          onPrevWeek={() => undefined}
          onNextWeek={() => undefined}
          onBulkImport={() => undefined}
          onCopyLastWeek={() => undefined}
          submittedCount={submittedCount}
          totalCount={staff.length}
        />
      }
      dayDates={MOCK_DAY_DATES}
      isDirty={isDirty}
      onDiscard={() => setStaff(original)}
      onSave={() => setOriginal(staff)}
    >
      {visible.map((s) => (
        <AvailabilityStaffRow
          key={s.id}
          staff={s}
          dayCount={MOCK_DAY_DATES.length}
          selected={selectedIds.includes(s.id)}
          onSelectChange={(checked) => toggleSelect(s.id, checked)}
          onToggleSlot={(day, period) => toggleSlot(s.id, day, period)}
        />
      ))}
    </AvailabilityMatrixCard>
  );
}
