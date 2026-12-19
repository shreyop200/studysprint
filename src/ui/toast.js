export function showToast(message) {
  const host = document.getElementById('toast-host');
  if (!host) return;
  const item = document.createElement('div');
  item.className = 'toast';
  item.textContent = message;
  host.append(item);
  setTimeout(() => item.remove(), 2800);
}
