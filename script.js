(function () {
  const config = window.SITE_CONFIG || {};
  const container = document.querySelector("[data-contact-links]");
  const placeholder = document.querySelector("[data-contact-placeholder]");

  if (container) {
    const links = [];
    if (config.email && config.email.trim()) {
      links.push({ label: "Email ↗", href: "mailto:" + config.email.trim() });
    }
    if (config.github && config.github.trim()) {
      links.push({ label: "GitHub ↗", href: config.github.trim(), external: true });
    }
    if (config.cv && config.cv.trim()) {
      links.push({ label: "CV ↗", href: config.cv.trim(), external: true });
    }

    links.forEach((item) => {
      const link = document.createElement("a");
      link.textContent = item.label;
      link.href = item.href;
      if (item.external) {
        link.target = "_blank";
        link.rel = "noreferrer";
      }
      container.appendChild(link);
    });

    if (links.length && placeholder) placeholder.hidden = true;
  }

  const year = document.querySelector("[data-current-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
