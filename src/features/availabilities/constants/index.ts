export type ShiftPeriod = 'MORNING' | 'AFTERNOON' | 'EVENING';

export const SHIFT_PERIODS: { value: ShiftPeriod; label: string; title: string }[] = [
  { value: 'MORNING', label: 'S', title: 'Sáng' },
  { value: 'AFTERNOON', label: 'C', title: 'Chiều' },
  { value: 'EVENING', label: 'T', title: 'Tối' }
];

export const WEEKDAY_LABELS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];
