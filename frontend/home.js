// Keep references to page elements so the code can read and update the dashboard.
const welcomeText = document.getElementById('welcomeText');
const profileText = document.getElementById('profileText');
const editProfileButton = document.getElementById('editProfileButton');
const profileForm = document.getElementById('profileForm');
const profileUsername = document.getElementById('profileUsername');
const profileEmail = document.getElementById('profileEmail');
const cancelProfileEdit = document.getElementById('cancelProfileEdit');
const pageMessage = document.getElementById('pageMessage');
const logoutBtn = document.getElementById('logoutBtn');
const adminLink = document.getElementById('adminLink');
const projectsList = document.getElementById('projectsList');
const projectForm = document.getElementById('projectForm');
const taskProject = document.getElementById('taskProject');
const tasksList = document.getElementById('tasksList');
const taskForm = document.getElementById('taskForm');
const focusDate = document.getElementById('focusDate');
const focusForm = document.getElementById('focusForm');
const focusTask = document.getElementById('focusTask');
const focusList = document.getElementById('focusList');
const focusLimitMessage = document.getElementById('focusLimitMessage');
const focusAddButton = focusForm.querySelector('button[type="submit"]');
const overdueWarning = document.getElementById('overdueWarning');
const MAX_FOCUS_TASKS = 3;
let currentProfile = null;
focusAddButton.disabled = true;

// Format today's date for the date input and API.
function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Convert a date value to YYYY-MM-DD without changing its local calendar day.
function getLocalDateString(dateValue) {
  const date = new Date(dateValue);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Add a labeled text/date input to a dynamically built edit form.
function addEditInput(form, labelText, id, type, value, required = false) {
  const label = document.createElement('label');
  label.htmlFor = id;
  label.textContent = labelText;

  const input = document.createElement('input');
  input.id = id;
  input.type = type;
  input.value = value;
  input.required = required;
  form.appendChild(label);
  form.appendChild(input);
  return input;
}

// Add a labeled dropdown to a dynamically built edit form.
function addEditSelect(form, labelText, id, options, value) {
  const label = document.createElement('label');
  label.htmlFor = id;
  label.textContent = labelText;

  const select = document.createElement('select');
  select.id = id;
  options.forEach((optionValue) => {
    const option = document.createElement('option');
    option.value = optionValue;
    option.textContent = optionValue.replace('_', ' ');
    select.appendChild(option);
  });
  select.value = value;
  form.appendChild(label);
  form.appendChild(select);
  return select;
}

// Build the hidden form used to edit one task and save its changes.
function createTaskEditForm(task) {
  const form = document.createElement('form');
  form.hidden = true;

  const titleInput = addEditInput(
    form, 'Task title', `task-title-${task.ID}`, 'text', task.TITLE, true,
  );
  titleInput.maxLength = 200;

  const descriptionInput = addEditInput(
    form, 'Description', `task-description-${task.ID}`, 'text', task.DESCRIPTION || '',
  );
  const statusSelect = addEditSelect(
    form,
    'Status',
    `task-status-${task.ID}`,
    ['not_started', 'in_progress', 'completed'],
    task.STATUS,
  );
  const prioritySelect = addEditSelect(
    form,
    'Priority',
    `task-priority-${task.ID}`,
    ['low', 'medium', 'high'],
    task.PRIORITY,
  );
  const dueDateInput = addEditInput(
    form,
    'Due date',
    `task-due-date-${task.ID}`,
    'date',
    task.DUE_DATE ? getLocalDateString(task.DUE_DATE) : '',
  );

  const saveButton = document.createElement('button');
  saveButton.type = 'submit';
  saveButton.textContent = 'Save Changes';

  const cancelButton = document.createElement('button');
  cancelButton.type = 'button';
  cancelButton.textContent = 'Cancel';
  cancelButton.addEventListener('click', () => {
    form.hidden = true;
  });

  form.appendChild(saveButton);
  form.appendChild(cancelButton);
  // Send edited task fields to the backend and refresh the affected lists.
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    try {
      const response = await fetch(`${API}/tasks/${task.ID}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: titleInput.value.trim(),
          description: descriptionInput.value.trim(),
          status: statusSelect.value,
          priority: prioritySelect.value,
          dueDate: dueDateInput.value || null,
        }),
      });
      const data = await response.json();

      if (response.status === 401) {
        window.location.href = 'login.html';
        return;
      }

      if (!response.ok) {
        pageMessage.textContent = data.message || 'Could not update the task.';
        return;
      }

      pageMessage.textContent = data.message;
      await loadTasks();
      await loadFocusTasks();
    } catch (error) {
      pageMessage.textContent = 'Could not connect to update the task.';
    }
  });

  return form;
}

// Find unfinished tasks whose due dates have passed and show a warning.
function showOverdueTasks(tasks) {
  const today = getTodayDate();
  const overdueTasks = tasks.filter((task) => (
    task.DUE_DATE
    && task.STATUS !== 'completed'
    && getLocalDateString(task.DUE_DATE) < today
  ));

  overdueWarning.textContent = '';

  if (overdueTasks.length === 0) {
    overdueWarning.hidden = true;
    return;
  }

  overdueWarning.hidden = false;

  const heading = document.createElement('strong');
  heading.textContent = overdueTasks.length === 1
    ? 'You have 1 overdue task:'
    : `You have ${overdueTasks.length} overdue tasks:`;
  overdueWarning.appendChild(heading);

  const taskNames = document.createElement('ul');
  overdueTasks.forEach((task) => {
    const item = document.createElement('li');
    item.textContent = task.TITLE;
    taskNames.appendChild(item);
  });
  overdueWarning.appendChild(taskNames);
}

// Load the signed-in user's profile and show admin access when appropriate.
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
    adminLink.hidden = data.data.ROLE !== 'admin';
    currentProfile = {
      username: data.data.USERNAME,
      email: data.data.EMAIL,
    };
    editProfileButton.disabled = false;
  } catch (error) {
    pageMessage.textContent = 'Could not connect to the TaskFlow server.';
  }
}

// Open the profile form with the current saved values.
editProfileButton.addEventListener('click', () => {
  if (!currentProfile) {
    return;
  }

  profileUsername.value = currentProfile.username;
  profileEmail.value = currentProfile.email;
  profileForm.hidden = false;
  profileUsername.focus();
});

// Hide profile editing and restore the saved values if editing is cancelled.
cancelProfileEdit.addEventListener('click', () => {
  profileForm.hidden = true;
  profileUsername.value = currentProfile.username;
  profileEmail.value = currentProfile.email;
});

// Validate and save profile changes, then reload the displayed profile.
profileForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const username = profileUsername.value.trim();
  const email = profileEmail.value.trim();

  if (username === currentProfile.username && email === currentProfile.email) {
    pageMessage.textContent = 'No profile changes to save.';
    return;
  }

  try {
    const response = await fetch(`${API}/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, email }),
    });
    const data = await response.json();

    if (response.status === 401) {
      window.location.href = 'login.html';
      return;
    }

    if (!response.ok) {
      pageMessage.textContent = data.message || 'Could not update your profile.';
      return;
    }

    pageMessage.textContent = data.message;
    profileForm.hidden = true;
    await loadProfile();
  } catch (error) {
    pageMessage.textContent = 'Could not connect to update your profile.';
  }
});

// Load the user's projects and create the project cards and task dropdown options.
async function loadProjects() {
  try {
    const response = await fetch(`${API}/projects`, {
      method: 'GET',
      credentials: 'include',
    });

    if (response.status === 401) {
      window.location.href = 'login.html';
      return;
    }

    const data = await response.json();

    if (!response.ok) {
      projectsList.textContent = data.message || 'Could not load projects.';
      return;
    }

    projectsList.textContent = '';
    taskProject.textContent = '';

    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Choose a project';
    taskProject.appendChild(defaultOption);

    // Add every project to the dropdown used when creating a task.
    data.data.forEach((project) => {
      const option = document.createElement('option');
      option.value = project.ID;
      option.textContent = project.NAME;
      taskProject.appendChild(option);
    });

    if (data.data.length === 0) {
      projectsList.textContent = 'No projects yet. Add your first project above.';
      return;
    }

    // Build one card with edit and delete controls for each project.
    data.data.forEach((project) => {
      const projectCard = document.createElement('div');
      projectCard.className = 'project-card';

      const projectName = document.createElement('h3');
      projectName.textContent = project.NAME;

      const projectDescription = document.createElement('p');
      projectDescription.textContent = project.DESCRIPTION || 'No description';

      const editButton = document.createElement('button');
      editButton.type = 'button';
      editButton.textContent = 'Edit Project';

      const editForm = document.createElement('form');
      editForm.hidden = true;

      const nameLabel = document.createElement('label');
      nameLabel.textContent = 'Project name';
      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.maxLength = 150;
      nameInput.required = true;
      nameInput.value = project.NAME;
      nameLabel.appendChild(nameInput);

      const descriptionLabel = document.createElement('label');
      descriptionLabel.textContent = 'Description';
      const descriptionInput = document.createElement('input');
      descriptionInput.type = 'text';
      descriptionInput.value = project.DESCRIPTION || '';
      descriptionLabel.appendChild(descriptionInput);

      const saveButton = document.createElement('button');
      saveButton.type = 'submit';
      saveButton.textContent = 'Save Changes';

      const cancelButton = document.createElement('button');
      cancelButton.type = 'button';
      cancelButton.textContent = 'Cancel';
      cancelButton.addEventListener('click', () => {
        editForm.hidden = true;
      });

      editForm.appendChild(nameLabel);
      editForm.appendChild(descriptionLabel);
      editForm.appendChild(saveButton);
      editForm.appendChild(cancelButton);

      // Show or hide the edit form and refill it with the saved project details.
      editButton.addEventListener('click', () => {
        editForm.hidden = !editForm.hidden;
        nameInput.value = project.NAME;
        descriptionInput.value = project.DESCRIPTION || '';
      });

      // Send changed project details to the backend.
      editForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        try {
          const updateResponse = await fetch(`${API}/projects/${project.ID}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
              name: nameInput.value.trim(),
              description: descriptionInput.value.trim(),
            }),
          });
          const updateData = await updateResponse.json();

          if (updateResponse.status === 401) {
            window.location.href = 'login.html';
            return;
          }

          if (!updateResponse.ok) {
            pageMessage.textContent = updateData.message || 'Could not update the project.';
            return;
          }

          pageMessage.textContent = updateData.message;
          loadProjects();
          loadFocusTasks();
        } catch (error) {
          pageMessage.textContent = 'Could not connect to update the project.';
        }
      });

      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.textContent = 'Delete Project';
      // Ask for confirmation before deleting the project and its related data.
      deleteButton.addEventListener('click', async () => {
        const shouldDelete = window.confirm(
          'Delete this project and all of its tasks? This cannot be undone.',
        );

        if (!shouldDelete) {
          return;
        }

        try {
          const deleteResponse = await fetch(`${API}/projects/${project.ID}`, {
            method: 'DELETE',
            credentials: 'include',
          });
          const deleteData = await deleteResponse.json();

          if (deleteResponse.status === 401) {
            window.location.href = 'login.html';
            return;
          }

          if (!deleteResponse.ok) {
            pageMessage.textContent = deleteData.message || 'Could not delete the project.';
            return;
          }

          pageMessage.textContent = deleteData.message;
          loadProjects();
          loadTasks();
          loadFocusTasks();
        } catch (error) {
          pageMessage.textContent = 'Could not connect to delete the project.';
        }
      });

      projectCard.appendChild(projectName);
      projectCard.appendChild(projectDescription);
      projectCard.appendChild(editButton);
      projectCard.appendChild(editForm);
      projectCard.appendChild(deleteButton);
      projectsList.appendChild(projectCard);
    });
  } catch (error) {
    projectsList.textContent = 'Could not connect to load projects.';
  }
}

// Load the user's tasks, update overdue warnings, and build task cards.
async function loadTasks() {
  try {
    const response = await fetch(`${API}/tasks`, {
      method: 'GET',
      credentials: 'include',
    });

    if (response.status === 401) {
      window.location.href = 'login.html';
      return;
    }

    const data = await response.json();

    if (!response.ok) {
      tasksList.textContent = data.message || 'Could not load tasks.';
      return;
    }

    showOverdueTasks(data.data);
    tasksList.textContent = '';
    focusTask.textContent = '';

    const defaultFocusOption = document.createElement('option');
    defaultFocusOption.value = '';
    defaultFocusOption.textContent = 'Choose a task';
    focusTask.appendChild(defaultFocusOption);

    if (data.data.length === 0) {
      tasksList.textContent = 'No tasks yet. Add your first task above.';
      focusList.textContent = 'Add a task before choosing Today’s Focus.';
      return;
    }

    // Add each task to the focus dropdown and build its dashboard card.
    data.data.forEach((task) => {
      const focusOption = document.createElement('option');
      focusOption.value = task.ID;
      focusOption.textContent = task.TITLE;
      focusTask.appendChild(focusOption);

      const taskCard = document.createElement('div');
      taskCard.className = 'task-card';

      const taskTitle = document.createElement('h3');
      taskTitle.textContent = task.TITLE;

      const taskDescription = document.createElement('p');
      taskDescription.textContent = task.DESCRIPTION || 'No description';

      const taskDetails = document.createElement('p');
      taskDetails.textContent = `Status: ${task.STATUS} | Priority: ${task.PRIORITY}`;

      const taskDueDate = document.createElement('p');
      taskDueDate.textContent = task.DUE_DATE
        ? `Due: ${new Date(task.DUE_DATE).toLocaleDateString()}`
        : 'No due date';

      const editButton = document.createElement('button');
      editButton.type = 'button';
      editButton.textContent = 'Edit Task';

      const editForm = createTaskEditForm(task);
      editButton.addEventListener('click', () => {
        editForm.hidden = !editForm.hidden;
      });

      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.textContent = 'Delete Task';
      // Delete this task and refresh both task and focus displays.
      deleteButton.addEventListener('click', async () => {
        try {
          const deleteResponse = await fetch(`${API}/tasks/${task.ID}`, {
            method: 'DELETE',
            credentials: 'include',
          });

          const deleteData = await deleteResponse.json();

          if (deleteResponse.status === 401) {
            window.location.href = 'login.html';
            return;
          }

          if (!deleteResponse.ok) {
            pageMessage.textContent = deleteData.message || 'Could not delete the task.';
            return;
          }

          pageMessage.textContent = deleteData.message;
          await loadTasks();
          await loadFocusTasks();
        } catch (error) {
          pageMessage.textContent = 'Could not connect to delete the task.';
        }
      });

      taskCard.appendChild(taskTitle);
      taskCard.appendChild(taskDescription);
      taskCard.appendChild(taskDetails);
      taskCard.appendChild(taskDueDate);
      taskCard.appendChild(editButton);
      taskCard.appendChild(editForm);
      taskCard.appendChild(deleteButton);
      tasksList.appendChild(taskCard);
    });
  } catch (error) {
    tasksList.textContent = 'Could not connect to load tasks.';
  }
}

// Load and display the selected day's focus tasks and remaining slots.
async function loadFocusTasks() {
  const selectedDate = focusDate.value;

  if (!selectedDate) {
    focusList.textContent = 'Choose a date to see focus tasks.';
    focusLimitMessage.textContent = 'Choose a date to see how many focus tasks are selected.';
    focusAddButton.disabled = true;
    return;
  }

  try {
    const response = await fetch(`${API}/focus?date=${encodeURIComponent(selectedDate)}`, {
      method: 'GET',
      credentials: 'include',
    });

    if (response.status === 401) {
      window.location.href = 'login.html';
      return;
    }

    const data = await response.json();

    if (!response.ok) {
      focusList.textContent = data.message || 'Could not load focus tasks.';
      return;
    }

    const focusCount = data.data.length;
    const focusLimitReached = focusCount >= MAX_FOCUS_TASKS;
    focusTask.disabled = focusLimitReached;
    focusAddButton.disabled = focusLimitReached;
    focusLimitMessage.textContent = focusLimitReached
      ? 'This date already has 3 focus tasks. Remove one before adding another.'
      : `${focusCount} of ${MAX_FOCUS_TASKS} focus tasks selected for this date.`;

    focusList.textContent = '';

    if (data.data.length === 0) {
      focusList.textContent = 'No focus tasks for this date yet.';
      return;
    }

    data.data.forEach((task) => {
      const focusCard = document.createElement('div');
      focusCard.className = 'task-card';

      const title = document.createElement('h3');
      title.textContent = task.TITLE;

      const details = document.createElement('p');
      details.textContent = `${task.PROJECT_NAME} | Status: ${task.STATUS} | Priority: ${task.PRIORITY}`;

      const removeButton = document.createElement('button');
      removeButton.type = 'button';
      removeButton.textContent = 'Remove from Focus';
      // Remove this task from focus for the selected date.
      removeButton.addEventListener('click', async () => {
        try {
          const removeResponse = await fetch(
            `${API}/focus/${task.ID}?date=${encodeURIComponent(selectedDate)}`,
            { method: 'DELETE', credentials: 'include' },
          );
          const removeData = await removeResponse.json();

          if (removeResponse.status === 401) {
            window.location.href = 'login.html';
            return;
          }

          if (!removeResponse.ok) {
            pageMessage.textContent = removeData.message || 'Could not remove the focus task.';
            return;
          }

          pageMessage.textContent = removeData.message;
          loadFocusTasks();
        } catch (error) {
          pageMessage.textContent = 'Could not connect to remove the focus task.';
        }
      });

      focusCard.appendChild(title);
      focusCard.appendChild(details);
      focusCard.appendChild(removeButton);
      focusList.appendChild(focusCard);
    });
  } catch (error) {
    focusList.textContent = 'Could not connect to load focus tasks.';
  }
}

// Reload focus tasks whenever the selected date changes.
focusDate.addEventListener('change', loadFocusTasks);

// Add the chosen task to focus for the selected date.
focusForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!focusDate.value) {
    pageMessage.textContent = 'Choose a date before adding a task to Today’s Focus.';
    return;
  }

  try {
    const response = await fetch(`${API}/focus`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ taskId: focusTask.value, focusDate: focusDate.value }),
    });
    const data = await response.json();

    if (response.status === 401) {
      window.location.href = 'login.html';
      return;
    }

    if (!response.ok) {
      pageMessage.textContent = data.message || 'Could not add the task to focus.';
      await loadFocusTasks();
      return;
    }

    pageMessage.textContent = data.message;
    focusForm.reset();
    loadFocusTasks();
  } catch (error) {
    pageMessage.textContent = 'Could not connect to add the task to focus.';
  }
});

// Read the task form and ask the backend to create the task.
taskForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const projectId = document.getElementById('taskProject').value;
  const title = document.getElementById('taskTitle').value.trim();
  const description = document.getElementById('taskDescription').value.trim();
  const priority = document.getElementById('taskPriority').value;
  const dueDate = document.getElementById('taskDueDate').value || null;

  try {
    const response = await fetch(`${API}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ projectId, title, description, priority, dueDate }),
    });

    const data = await response.json();

    if (response.status === 401) {
      window.location.href = 'login.html';
      return;
    }

    if (!response.ok) {
      pageMessage.textContent = data.message || 'Could not create the task.';
      return;
    }

    pageMessage.textContent = data.message;
    taskForm.reset();
    loadTasks();
  } catch (error) {
    pageMessage.textContent = 'Could not connect to create the task.';
  }
});

// Read the project form and ask the backend to create the project.
projectForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const name = document.getElementById('projectName').value.trim();
  const description = document.getElementById('projectDescription').value.trim();

  try {
    const response = await fetch(`${API}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ name, description }),
    });

    const data = await response.json();

    if (response.status === 401) {
      window.location.href = 'login.html';
      return;
    }

    if (!response.ok) {
      pageMessage.textContent = data.message || 'Could not create the project.';
      return;
    }

    pageMessage.textContent = data.message;
    projectForm.reset();
    loadProjects();
  } catch (error) {
    pageMessage.textContent = 'Could not connect to create the project.';
  }
});

// Sign out through the backend, then return to the login page.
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

// Load the dashboard's saved data when the page opens.
loadProfile();
loadProjects();
loadTasks();
focusDate.value = getTodayDate();
loadFocusTasks();
