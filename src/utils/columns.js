export const COLUMNS = [
  { key: 'id', label: 'ID', type: 'readonly', width: 70, align: 'right' },
  { key: 'name', label: 'Name', type: 'text', width: 180 },
  { key: 'email', label: 'Email', type: 'text', width: 240 },
  { key: 'department', label: 'Department', type: 'text', width: 150 },
  { key: 'salary', label: 'Salary', type: 'numeric', width: 130, align: 'right' },
  { key: 'quantity', label: 'Qty', type: 'numeric', width: 90, align: 'right' },
  { key: 'joinDate', label: 'Joined Date', type: 'readonly', width: 120 },
];

export const EDITABLE_KEYS = COLUMNS.filter((c) => c.type !== 'readonly').map(
  (c) => c.key
);

export const ROW_HEIGHT = 44;
export const HEADER_HEIGHT = 46;
