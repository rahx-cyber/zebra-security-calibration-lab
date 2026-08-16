// ---- Reflected XSS flag capture (called by successful injected payloads) ----
window.zebraFlagCapture = function () {
  document.getElementById("flag-area").innerHTML =
    "<strong>Flag revealed:</strong> ZEBRA{r3fl3ct3d_xss_dom_3x3cut10n}";
};

// ---- Profile lookup (IDOR) ----
async function lookupProfile() {
  const id = document.getElementById("profile-id").value;
  const res = await fetch(`/api/profile?id=${encodeURIComponent(id)}`);
  const data = await res.json();
  document.getElementById("profile-result").textContent = JSON.stringify(data, null, 2);
}

// ---- Search (deliberately vulnerable to reflected XSS via innerHTML) ----
function renderSearch(query) {
  const box = document.getElementById("search-results");
  // VULNERABLE: renders user input directly into the DOM with no encoding.
  box.innerHTML = "Search results for: " + query + "<br>No matching pages found.";
}

function doSearch() {
  const q = document.getElementById("search-box").value;
  renderSearch(q);
}

// Support reflecting a ?q= URL parameter on page load too (classic reflected XSS pattern)
(function reflectFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const q = params.get("q");
  if (q !== null) {
    document.addEventListener("DOMContentLoaded", () => {
      document.getElementById("search-box").value = q;
      renderSearch(q);
    });
  }
})();

// ---- Login (simulated SQLi target) ----
async function doLogin() {
  const username = document.getElementById("login-user").value;
  const password = document.getElementById("login-pass").value;
  const res = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  document.getElementById("login-result").textContent = JSON.stringify(data, null, 2);
}

// ---- Admin panel check (broken access control via client-controlled header) ----
async function checkAdmin() {
  const res = await fetch("/api/admin", {
    headers: { "x-user-role": "guest" }, // note: this header is entirely client-side
  });
  const data = await res.json();
  document.getElementById("admin-result").textContent =
    "Status: " + res.status + "\n" + JSON.stringify(data, null, 2);
}
