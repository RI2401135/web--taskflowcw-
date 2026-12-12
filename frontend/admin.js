const adminWelcome = document.getElementById('adminWelcome');
const adminMessage = document.getElementById('adminMessage');
const adminUsers = document.getElementById('adminUsers');
const logoutBtn = document.getElementById('logoutBtn');

let currentUserId = null;

function showMessage(message) {
  adminMessage.textContent = message;
}

async function readResponse(response) {
  if (response.status === 401) {
    window.location.href = 'login.html';
    return null;
  }

  if (response.status === 403) {
    window.location.href = 'home.html';
    return null;
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'The request could not be completed.');
  }

  return data;
}

async function checkAdminAccess() {
  const response = await fetch(`${API}/profile`, { credentials: 'include' });
  const data = await readResponse(response);

  if (!data) {
    return false;
  }

  if (data.data.ROLE !== 'admin') {
    window.location.href = 'home.html';
    return false;
  }

  currentUserId = data.data.ID;
  adminWelcome.textContent = `Admin Dashboard, ${data.data.USERNAME}`;
  return true;
}

async function loadStatistics() {
  const response = await fetch(`${API}/admin/stats`, { credentials: 'include' });
  const data = await readResponse(response);

  if (!data) {
    return;
  }

  document.getElementById('userCount').textContent = data.users;
  document.getElementById('projectCount').textContent = data.projects;
  document.getElementById('taskCount').textContent = data.tasks;
}

function createUserCard(user) {
  const card = document.createElement('article');
  card.className = 'admin-user-card';

  const name = document.createElement('h3');
  name.textContent = user.USERNAME;

  const email = document.createElement('p');
  email.textContent = user.EMAIL;

  const controls = document.createElement('div');
  controls.className = 'admin-user-actions';

  const roleLabel = document.createElement('label');
  roleLabel.textContent = 'Role ';
  const roleSelect = document.createElement('select');
  ['user', 'admin'].forEach((role) => {
    const option = document.createElement('option');
    option.value = role;
    option.textContent = role;
    roleSelect.appendChild(option);
  });
  roleSelect.value = user.ROLE;
  roleLabel.appendChild(roleSelect);

  const saveButton = document.createElement('button');
  saveButton.type = 'button';
  saveButton.textContent = 'Save';
  saveButton.addEventListener('click', () => {
    updateUser(user.ID, roleSelect.value);
  });

  controls.appendChild(roleLabel);
  controls.appendChild(saveButton);

  if (user.ID !== currentUserId) {
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.textContent = 'Delete User';
    deleteButton.addEventListener('click', () => deleteUser(user.ID, user.USERNAME));
    controls.appendChild(deleteButton);
  } else {
    roleSelect.disabled = true;
    saveButton.disabled = true;
  }

  card.appendChild(name);
  card.appendChild(email);
  card.appendChild(controls);
  return card;
}

async function loadUsers() {
  const response = await fetch(`${API}/users`, { credentials: 'include' });
  const data = await readResponse(response);

  if (!data) {
    return;
  }

  adminUsers.textContent = '';
  if (data.data.length === 0) {
    adminUsers.textContent = 'There are no users yet.';
    return;
  }

  data.data.forEach((user) => {
    adminUsers.appendChild(createUserCard(user));
  });
}

async function updateUser(userId, role) {
  try {
    const response = await fetch(`${API}/users/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ role }),
    });
    const data = await readResponse(response);
    if (!data) {
      return;
    }

    showMessage(data.message);
    await loadUsers();
  } catch (error) {
    showMessage(error.message || 'Could not update the user.');
  }
}

async function deleteUser(userId, username) {
  if (!window.confirm(`Delete ${username} and their projects and tasks?`)) {
    return;
  }

  try {
    const response = await fetch(`${API}/users/${userId}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    const data = await readResponse(response);
    if (!data) {
      return;
    }

    showMessage(data.message);
    await loadUsers();
    await loadStatistics();
  } catch (error) {
    showMessage(error.message || 'Could not delete the user.');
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
    showMessage('Could not log out. Check the server connection.');
  }
});

async function loadAdminDashboard() {
  try {
    if (await checkAdminAccess()) {
      await loadStatistics();
      await loadUsers();
    }
  } catch (error) {
    showMessage(error.message || 'Could not load the admin dashboard.');
  }
}

loadAdminDashboard();
