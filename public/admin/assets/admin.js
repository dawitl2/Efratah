(function () {
  "use strict";

  document.querySelectorAll("[data-confirm]").forEach((button) => {
    button.addEventListener("click", (event) => {
      const message = button.getAttribute("data-confirm") || "Continue?";
      if (!window.confirm(message)) event.preventDefault();
    });
  });

  document.querySelectorAll(".journey-editor-item").forEach((item) => {
    const title = item.querySelector("summary strong");
    const subtitle = item.querySelector("summary small");
    const nameInput = item.querySelector('input[name$="[name]"]');
    const regionInput = item.querySelector('input[name$="[region]"]');
    if (title && nameInput) {
      nameInput.addEventListener("input", () => { title.textContent = nameInput.value.trim() || "Untitled place"; });
    }
    if (subtitle && regionInput) {
      regionInput.addEventListener("input", () => { subtitle.textContent = regionInput.value.trim() || "No region entered"; });
    }
  });

  const dialog = document.getElementById("admin-lightbox");
  if (!dialog) return;

  const previews = Array.from(document.querySelectorAll("[data-lightbox-src]"));
  const image = document.getElementById("admin-lightbox-image");
  const caption = document.getElementById("admin-lightbox-caption");
  const count = document.getElementById("admin-lightbox-count");
  let activeIndex = 0;

  function render(index) {
    if (!previews.length || !image || !caption || !count) return;
    activeIndex = (index + previews.length) % previews.length;
    const preview = previews[activeIndex];
    image.src = preview.getAttribute("data-lightbox-src") || "";
    image.alt = preview.getAttribute("data-lightbox-alt") || "Image preview";
    caption.textContent = image.alt;
    count.textContent = `${activeIndex + 1} / ${previews.length}`;
  }

  function open(index) {
    render(index);
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  function close() {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  previews.forEach((preview, index) => {
    preview.addEventListener("click", () => open(index));
    preview.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open(index);
      }
    });
  });

  dialog.querySelector("[data-lightbox-close]")?.addEventListener("click", close);
  dialog.querySelector("[data-lightbox-previous]")?.addEventListener("click", () => render(activeIndex - 1));
  dialog.querySelector("[data-lightbox-next]")?.addEventListener("click", () => render(activeIndex + 1));
  dialog.addEventListener("click", (event) => { if (event.target === dialog) close(); });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") render(activeIndex - 1);
    if (event.key === "ArrowRight") render(activeIndex + 1);
  });
})();
