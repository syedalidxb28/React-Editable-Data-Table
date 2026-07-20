const FIRST_NAMES = [
  'Aditi', 'Ravi', 'Priya', 'Arjun', 'Ananya', 'Vikram', 'Kavya', 'Rohan',
  'Ishaan', 'Meera', 'Aryan', 'Diya', 'Karthik', 'Pooja', 'Siddharth',
  'Neha', 'Rahul', 'Shreya', 'Aarav', 'Divya', 'Nikhil', 'Sneha', 'Varun',
  'Anjali', 'Sanjay', 'Kavita', 'Manoj', 'Ritu', 'Deepak', 'Swati',
];

const LAST_NAMES = [
  'Sharma', 'Patel', 'Nair', 'Reddy', 'Iyer', 'Menon', 'Gupta', 'Rao',
  'Verma', 'Krishnan', 'Pillai', 'Chatterjee', 'Mukherjee', 'Desai',
  'Bose', 'Joshi', 'Kapoor', 'Malhotra', 'Bhatt', 'Chauhan', 'Agarwal',
  'Iyengar', 'Subramaniam', 'Banerjee', 'Kulkarni', 'Chopra',
];

const DEPARTMENTS = [
  'Engineering', 'Sales', 'Marketing', 'Finance', 'HR', 'Support',
  'Product', 'Design', 'Operations', 'Legal',
];

export function generateRows(count = 10000) {
  const rows = [];

  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
    const last = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
    const dept = DEPARTMENTS[Math.floor(Math.random() * DEPARTMENTS.length)];
    const salary = Math.round(38000 + Math.random() * 142000);
    const quantity = Math.round(Math.random() * 500);
    const year = 2016 + Math.floor(Math.random() * 9);
    const month = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0');
    const day = String(1 + Math.floor(Math.random() * 28)).padStart(2, '0');

    rows.push({
      id: i + 1,
      name: `${first} ${last}`,
      email: `${first}.${last}`.toLowerCase().replace(/\s+/g, '') + '@gmail.com',
      department: dept,
      salary,
      quantity,
      joinDate: `${day}/${month}/${year}`,
    });
  }

  return rows;
}
