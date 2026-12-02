document.addEventListener("DOMContentLoaded", () => {
  function getUsers() {
    const storedUsers = localStorage.getItem("users");

    if (!storedUsers) return [];
    try {
      const users = JSON.parse(storedUsers);
      return Array.isArray(users) ? users : [];
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
  }

  function createUniqueId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  function ensureDefaultAdmin() {
    const users = getUsers();
    const adminExists = users.some(
      (user) => typeof user.email === "string" &&
        user.email.toLowerCase().trim() === "admin@carcare.com"
    );

    if (!adminExists) {
      users.push({
        id: "admin-default",
        fullName: "System Administrator",
        email: "admin@carcare.com",
        password: "admin123",
        role: "Admin",
        approved: true
      });
      saveUsers(users);
    }
  }

  ensureDefaultAdmin();

  const registerForm = document.getElementById("registerForm");
  const loginForm = document.getElementById("loginForm");
  const formMessage = document.getElementById("formMessage");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function clearValidation(fields, errors) {
    Object.keys(fields).forEach((key) => {
      fields[key].classList.remove("input-error");
      if (errors[key]) errors[key].textContent = "";
    });

    if (formMessage) {
      formMessage.textContent = "";
      formMessage.className = "form-message";
    }
  }

  function setFieldError(fieldName, message, fields, errors) {
    fields[fieldName].classList.add("input-error");
    if (errors[fieldName]) errors[fieldName].textContent = message;
  }

  function attachFieldClearing(fields, errors) {
    Object.keys(fields).forEach((key) => {
      ["input", "change"].forEach((eventName) => {
        fields[key].addEventListener(eventName, () => {
          fields[key].classList.remove("input-error");
          if (errors[key]) errors[key].textContent = "";
          if (formMessage) {
            formMessage.textContent = "";
            formMessage.className = "form-message";
          }
        });
      });
    });
  }

  if (registerForm) {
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

  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearValidation(fields, errors);

    const fullName = fields.fullName.value.trim();
    const email = fields.email.value.trim();
    const password = fields.password.value;
    const confirmPassword = fields.confirmPassword.value;
    const role = fields.role.value;
    let isValid = true;

    if (!fullName) {
      setFieldError("fullName", "Full name is required.", fields, errors);
      isValid = false;
    }

    if (!email) {
      setFieldError("email", "Email is required.", fields, errors);
      isValid = false;
    } else if (!emailPattern.test(email)) {
      setFieldError("email", "Enter a valid email address.", fields, errors);
      isValid = false;
    }

    if (!password) {
      setFieldError("password", "Password is required.", fields, errors);
      isValid = false;
    }

    if (!confirmPassword) {
      setFieldError("confirmPassword", "Please confirm your password.", fields, errors);
      isValid = false;
    } else if (password !== confirmPassword) {
      setFieldError("confirmPassword", "Passwords do not match.", fields, errors);
      isValid = false;
    }

    if (!role) {
      setFieldError("role", "Please select a role.", fields, errors);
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
      setFieldError("email", "An account with this email already exists.", fields, errors);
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
    saveUsers(users);

    registerForm.reset();
    formMessage.textContent = "Registration successful! Redirecting to login...";
    formMessage.className = "form-message success";

    setTimeout(() => {
      window.location.href = "login.html";
    }, 2000);
  });

    attachFieldClearing(fields, errors);
  }

  if (loginForm) {
    const fields = {
      email: document.getElementById("email"),
      password: document.getElementById("password")
    };
    const errors = {
      email: document.getElementById("emailError"),
      password: document.getElementById("passwordError")
    };

    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clearValidation(fields, errors);

      const email = fields.email.value.trim();
      const password = fields.password.value;
      let isValid = true;

      if (!email) {
        setFieldError("email", "Email is required.", fields, errors);
        isValid = false;
      }

      if (!password) {
        setFieldError("password", "Password is required.", fields, errors);
        isValid = false;
      }

      if (!isValid) {
        formMessage.textContent = "Please enter your email and password.";
        formMessage.className = "form-message error";
        return;
      }

      const users = getUsers();
      const normalizedEmail = email.toLowerCase();
      const user = users.find(
        (item) => typeof item.email === "string" &&
          item.email.trim().toLowerCase() === normalizedEmail
      );

      if (!user) {
        setFieldError("email", "No account found with this email.", fields, errors);
        formMessage.textContent = "Wrong email.";
        formMessage.className = "form-message error";
        return;
      }

      if (user.password !== password) {
        setFieldError("password", "Incorrect password.", fields, errors);
        formMessage.textContent = "Wrong password.";
        formMessage.className = "form-message error";
        return;
      }

      localStorage.setItem("currentUser", JSON.stringify(user));

      formMessage.textContent = "Login successful! Redirecting...";
      formMessage.className = "form-message success";

      const destinations = {
        "Car Owner": "owner-dashboard.html",
        "Service Center": "service-dashboard.html",
        "Admin": "admin-dashboard.html"
      };
      const destination = destinations[user.role] || "index.html";

      setTimeout(() => {
        window.location.href = destination;
      }, 500);
    });

    attachFieldClearing(fields, errors);
  }
});