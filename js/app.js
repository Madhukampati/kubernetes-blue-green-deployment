// Northquay Cargo sample site.
// The sign-in here is a browser-only demo for deployment practice.
// It is not real security: the account is written below in plain text.

var DEMO_EMAIL = "admin@northquay.example";
var DEMO_PASSWORD = "Practice@123";
var SESSION_KEY = "northquay-signed-in";

function getSignedInEmail() {
  try { return window.sessionStorage.getItem(SESSION_KEY); } catch (e) { return null; }
}
function setSignedInEmail(email) {
  try { window.sessionStorage.setItem(SESSION_KEY, email); } catch (e) { /* storage blocked */ }
}
function clearSignedIn() {
  try { window.sessionStorage.removeItem(SESSION_KEY); } catch (e) { /* storage blocked */ }
}

// Pages that need a signed-in visitor send everyone else to the sign-in page.
if (document.body.getAttribute("data-requires-signin") === "true" && !getSignedInEmail()) {
  window.location.replace("login.html");
}

// Header link: "Sign in" becomes "My cargo" once signed in.
var navAccount = document.getElementById("nav-account");
if (navAccount && getSignedInEmail()) {
  navAccount.textContent = "My cargo";
  navAccount.setAttribute("href", "dashboard.html");
}

// Sign-in form
var form = document.getElementById("login-form");
if (form) {
  var emailInput = document.getElementById("email");
  var passwordInput = document.getElementById("password");
  var emailError = document.getElementById("email-error");
  var passwordError = document.getElementById("password-error");
  var formError = document.getElementById("form-error");

  if (getSignedInEmail()) { window.location.replace("dashboard.html"); }

  function setFieldError(input, box, message) {
    box.textContent = message;
    if (message) { input.setAttribute("aria-invalid", "true"); }
    else { input.removeAttribute("aria-invalid"); }
  }

  emailInput.addEventListener("input", function () {
    setFieldError(emailInput, emailError, ""); formError.textContent = "";
  });
  passwordInput.addEventListener("input", function () {
    setFieldError(passwordInput, passwordError, ""); formError.textContent = "";
  });

  document.getElementById("show-password").addEventListener("change", function (event) {
    passwordInput.type = event.target.checked ? "text" : "password";
  });

  document.getElementById("fill-demo").addEventListener("click", function () {
    emailInput.value = DEMO_EMAIL;
    passwordInput.value = DEMO_PASSWORD;
    setFieldError(emailInput, emailError, "");
    setFieldError(passwordInput, passwordError, "");
    formError.textContent = "";
    passwordInput.focus();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var email = emailInput.value.trim().toLowerCase();
    var password = passwordInput.value;
    var ok = true;

    if (!email) {
      setFieldError(emailInput, emailError, "Enter your email."); ok = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError(emailInput, emailError, "Enter an email like name@company.com."); ok = false;
    }
    if (!password) {
      setFieldError(passwordInput, passwordError, "Enter your password."); ok = false;
    }
    if (!ok) {
      (emailError.textContent ? emailInput : passwordInput).focus();
      return;
    }

    if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
      setSignedInEmail(email);
      window.location.href = "dashboard.html";
    } else {
      formError.textContent = "That email and password don't match the demo account. Check the details on this page and try again.";
      passwordInput.focus();
      passwordInput.select();
    }
  });
}

// Dashboard
var who = document.getElementById("who");
if (who && getSignedInEmail()) { who.textContent = getSignedInEmail(); }

var signOut = document.getElementById("sign-out");
if (signOut) {
  signOut.addEventListener("click", function () {
    clearSignedIn();
    window.location.href = "index.html";
  });
}

// Deployment check: server-info.json is written by the Docker image when the
// container starts (see docker/40-server-info.sh).
var hostBox = document.getElementById("srv-host");
if (hostBox) {
  var startedBox = document.getElementById("srv-started");
  document.getElementById("srv-url").textContent =
    window.location.protocol === "file:" ? "Opened as a file" : window.location.host;

  function noServerInfo() {
    hostBox.textContent = "Not reported";
    startedBox.textContent = "Not reported";
  }

  if (window.location.protocol === "file:" || !window.fetch) {
    noServerInfo();
  } else {
    fetch("server-info.json", { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) { throw new Error("no server info"); }
        return response.json();
      })
      .then(function (info) {
        hostBox.textContent = info.hostname || "Not reported";
        var started = info.started ? new Date(info.started) : null;
        startedBox.textContent = started && !isNaN(started) ? started.toLocaleString() : "Not reported";
      })
      .catch(noServerInfo);
  }
}
