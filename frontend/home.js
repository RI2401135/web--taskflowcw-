const welcomeText = document.getElementById('welcomeText');
const profileText = document.getElementById('profileText');
const pageMessage = document.getElementById('pageMessage');
const logoutBtn = document.getElementById('logoutBtn');

async function loadProfile() {
  try {
    const response = await fetch(`${API}/profile`, {
      method: 'GET',
      credentials: 'include',
    });

    if (response.status === 401) {
      window.location.href = 'login.html';
      return;
    }

    const data = await response.json();

    if (!response.ok) {
      pageMessage.textContent = data.message || 'Could not load your profile.';
      return;
    }

    welcomeText.textContent = `Welcome, ${data.data.USERNAME}`;
    profileText.textContent = `${data.data.EMAIL} (${data.data.ROLE})`;
  } catch (error) {
    pageMessage.textContent = 'Could not connect to the TaskFlow server.';
  }
}

logoutBtn.addEventListener('click', async () => {
  try {
    await fetch(`${API}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });

    window.location.href = 'login.html';
  } catch (error) {
    pageMessage.textContent = 'Could not log out. Check the server connection.';
  }
});

loadProfile();
