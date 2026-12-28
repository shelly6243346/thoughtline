(function () {
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  var form = document.getElementById("waitlist-form");
  if (!form) return;

  var KEY = "thoughtline.waitlist.v1";

  function setError(id, message) {
    var el = document.getElementById(id);
    if (el) el.textContent = message || "";
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = form.name.value.trim();
    var email = form.email.value.trim();
    var role = form.role.value;
    var frequency = form.frequency.value;
    var ok = true;

    setError("err-name", "");
    setError("err-email", "");
    setError("err-role", "");
    setError("err-frequency", "");

    if (name.length < 2) {
      setError("err-name", "Please enter your name.");
      ok = false;
    }
    if (!validEmail(email)) {
      setError("err-email", "Please enter a valid email.");
      ok = false;
    }
    if (!role) {
      setError("err-role", "Please choose a role.");
      ok = false;
    }
    if (!frequency) {
      setError("err-frequency", "Please choose how often you post.");
      ok = false;
    }
    if (!ok) return;

    var entries = [];
    try {
      entries = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (!Array.isArray(entries)) entries = [];
    } catch (err) {
      entries = [];
    }
    entries.push({
      name: name,
      email: email,
      role: role,
      frequency: frequency,
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem(KEY, JSON.stringify(entries));
    form.reset();
    document.getElementById("waitlist-success").classList.add("show");
  });
})();
