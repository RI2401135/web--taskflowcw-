// Live Server uses the backend's local port. Hosted pages use their own origin.
const isLocalLiveServer =
  ['localhost', '127.0.0.1'].includes(window.location.hostname) &&
  window.location.port === '5500';
const API = isLocalLiveServer
  ? `http://${window.location.hostname}:5000`
  : window.location.origin;

// Escape text before putting it in innerHTML (prevents XSS)
function esc(value) {
  const d = document.createElement('div');
  d.textContent = value ?? '';
  return d.innerHTML;
}
