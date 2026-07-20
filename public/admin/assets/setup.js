(function () {
  "use strict";

  const form = document.getElementById("setup-form");
  const message = document.getElementById("setup-message");
  const title = document.getElementById("setup-title");
  const intro = document.getElementById("setup-intro");
  const dashboardLink = document.getElementById("dashboard-link");
  const button = form.querySelector("button");

  function showMessage(text, kind) {
    message.textContent = text;
    message.className = `alert ${kind}`;
    message.hidden = false;
  }

  function showInstalled(text) {
    title.textContent = "Setup is locked.";
    intro.textContent = "The database tables and first administrator already exist.";
    form.hidden = true;
    dashboardLink.hidden = false;
    if (text) showMessage(text, "success");
  }

  fetch("/api/install.php", { credentials: "same-origin", cache: "no-store" })
    .then((response) => response.json().then((data) => ({ response, data })))
    .then(({ response, data }) => {
      if (!response.ok || !data.ok) throw new Error(data.error || "Setup is unavailable.");
      if (data.installed) showInstalled();
    })
    .catch((error) => showMessage(error.message || "Configure api/config.php before setup.", "error"));

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const fields = new FormData(form);
    button.disabled = true;
    button.textContent = "Installing...";
    message.hidden = true;
    try {
      const response = await fetch("/api/install.php", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          installToken: fields.get("installToken"),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || "Installation failed.");
      showInstalled(data.message);
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "Installation failed.", "error");
    } finally {
      button.disabled = false;
      button.textContent = "Install and lock setup";
    }
  });
})();
