// Choose the backend address for local development or the hosted website.
const isLocalLiveServer =
  ['localhost', '127.0.0.1'].includes(window.location.hostname) &&
  window.location.port === '5500';
const API = isLocalLiveServer
  ? `http://${window.location.hostname}:5000`
  : window.location.origin;

// Escape text before placing it inside HTML markup.
function esc(value) {
  const d = document.createElement('div');
  d.textContent = value ?? '';
  return d.innerHTML;
}
