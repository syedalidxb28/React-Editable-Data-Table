const API_BASE = '/api';

export async function fetchRows() {
  const res = await fetch(`${API_BASE}/rows`);
  if (!res.ok) {
    throw new Error(`Failed to load rows (${res.status})`);
  }
  return res.json();
}

export async function updateRow(id, changes) {
  const res = await fetch(`${API_BASE}/rows/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Failed to save row (${res.status})`);
  }

  return res.json();
}
