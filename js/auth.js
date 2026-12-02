document.addEventListener("DOMContentLoaded", () => {
  const registerForm = document.getElementById("registerForm");

  if (!registerForm) {
    return;
  }

  const fields = {
    fullName: document.getElementById("fullName"),
    email: document.getElementById("email"),
    password: document.getElementById("password"),
    confirmPassword: document.getElementById("confirmPassword"),
    role: document.getElementById("role")
  };

  const errors = {
    fullName: document.getElementById("fullNameError"),
    email: document.getElementById("emailError"),
    password: document.getElementById("passwordError"),
    confirmPassword: document.getElementById("confirmPasswordError"),
    role: document.getElementById("roleError")
  };

  const formMessage = document.getElementById("formMessage");

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function clearValidation() {
    Object.keys(fields).forEach((key) => {
      fields[key].classList.remove("input-error");
      errors[key].textContent = "";
    });

    formMessage.textContent = "";
    formMessage.className = "form-message";
  }

  function setFieldError(fieldName, message) {
    fields[fieldName].classList.add("input-error");
    errors[fieldName].textContent = message;
  }

  function getUsers() {
    const storedUsers = localStorage.getItem("users");

    if (!storedUsers) {
      return [];
    }

    try {
      const users = JSON.parse(storedUsers);
      return Array.isArray(users) ? users : [];
    } catch (error) {
      return [];
    }
  }

  function createUniqueId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearValidation();

    const fullName = fields.fullName.value.trim();
    const email = fields.email.value.trim();
    const password = fields.password.value;
    const confirmPassword = fields.confirmPassword.value;
    const role = fields.role.value;
    let isValid = true;

    if (!fullName) {
      setFieldError("fullName", "Full name is required.");
      isValid = false;
    }

    if (!email) {
      setFieldError("email", "Email is required.");
      isValid = false;
    } else if (!emailPattern.test(email)) {
      setFieldError("email", "Enter a valid email address.");
      isValid = false;
    }

    if (!password) {
      setFieldError("password", "Password is required.");
      isValid = false;
    }

    if (!confirmPassword) {
      setFieldError("confirmPassword", "Please confirm your password.");
      isValid = false;
    } else if (password !== confirmPassword) {
      setFieldError("confirmPassword", "Passwords do not match.");
      isValid = false;
    }

    if (!role) {
      setFieldError("role", "Please select a role.");
      isValid = false;
    }

    if (!isValid) {
      formMessage.textContent = "Please correct the highlighted fields.";
      formMessage.className = "form-message error";
      return;
    }

    const users = getUsers();
    const normalizedEmail = email.toLowerCase();
    const duplicateEmail = users.some(
      (user) => typeof user.email === "string" &&
        user.email.trim().toLowerCase() === normalizedEmail
    );

    if (duplicateEmail) {
      setFieldError("email", "An account with this email already exists.");
      formMessage.textContent = "This email is already registered.";
      formMessage.className = "form-message error";
      return;
    }

    const newUser = {
      id: createUniqueId(),
      fullName,
      email,
      password,
      role,
      approved: true
    };

    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));

    registerForm.reset();
    formMessage.textContent = "Registration successful! Redirecting to login...";
    formMessage.className = "form-message success";

    setTimeout(() => {
      window.location.href = "login.html";
    }, 2000);
  });

  Object.keys(fields).forEach((key) => {
    fields[key].addEventListener("input", () => {
      fields[key].classList.remove("input-error");
      errors[key].textContent = "";
    });

    fields[key].addEventListener("change", () => {
      fields[key].classList.remove("input-error");
      errors[key].textContent = "";
    });
  });
});