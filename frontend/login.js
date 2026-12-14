document.getElementById("loginForm").addEventListener("submit", async (e) => {
  // Handle login here instead of letting the browser refresh the page.
  e.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value; // never trim passwords

  const emailErr = document.getElementById("loginEmailErr");
  const passErr = document.getElementById("loginPassErr");
  let valid = true;

  if (!email.includes("@")) {
    emailErr.innerText = "Invalid email format";
    valid = false;
  } else emailErr.innerText = "";

  if (!password) {
    passErr.innerText = "Password is required";
    valid = false;
  } else passErr.innerText = "";

  // Stop before contacting the server if a field is invalid.
  if (!valid) return;

  // Send the credentials and display the server's result.
  try {
    const res = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password })
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok) {
      window.location.href = "home.html";
    } else {
      passErr.innerText = data.message || "Login failed";
    }
  } catch (err) {
    console.error(err);
    passErr.innerText = "Could not connect to server. Is the backend running?";
  }
});
