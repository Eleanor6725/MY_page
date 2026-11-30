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

  const book = document.querySelector("[data-viewbook]");
  if (!book) return;

  const pages = Array.from(book.querySelectorAll("[data-book-page]"));
  const pageDetails = pages.map((page) => page.querySelector("[data-detail-link]")?.hash ?? "");
  const detailSections = document.querySelectorAll("[data-detail]");
  const beyondTopics = document.querySelector("[data-beyond-topics]");
  const topics = beyondTopics.querySelectorAll("[data-beyond-topic]");
  const stage = book.querySelector(".book-stage");
  const controls = book.querySelector("[data-book-controls]");
  const choices = Array.from(controls.querySelectorAll("input"));
  const previousButton = book.querySelector("[data-book-prev]");
  const nextButton = book.querySelector("[data-book-next]");
  const status = controls.querySelector("[data-book-status]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let currentIndex = 0;
  let finishTurn;
  let swipeStart;

  function showDetail(hash) {
    const target = document.getElementById(hash.slice(1));
    const topicId = hash === "#moments" ? "powerlifting" : target?.id;

    for (const section of detailSections) {
      section.hidden = !section.contains(target);
    }

    beyondTopics.toggleAttribute("data-single-topic", beyondTopics.contains(target));
    for (const topic of topics) {
      topic.hidden = topic.id !== topicId && topic !== target;
    }
  }

  function detailPage(hash) {
    if (hash === "#beyond" || hash === "#moments") return pageDetails.indexOf("#powerlifting");
    return pageDetails.indexOf(hash);
  }

  function showPage(index, animate = true, detailHash = pageDetails[index]) {
    if (index < 0 || index >= pages.length) return;
    showDetail(detailHash);
    if (index === currentIndex) return;
    finishTurn?.();

    if (animate && detailPage(location.hash) > 0) {
      history.replaceState(history.state, "", "#pages");
    }

    const current = pages[currentIndex];
    const next = pages[index];
    const forward = index > currentIndex;
    current.classList.remove("is-current");
    current.inert = true;
    next.classList.add("is-current");
    next.inert = false;
    currentIndex = index;
    choices[index].checked = true;
    status.textContent = choices[index].labels[0].textContent.trim();
    previousButton.setAttribute("aria-disabled", String(index === 0));
    nextButton.setAttribute("aria-disabled", String(index === pages.length - 1));

    if (!animate || reducedMotion.matches || !next.animate) return;

    book.dataset.turn = forward ? "left" : "right";
    current.classList.add("is-turning");
    const animation = current.animate([
      { transform: "rotateY(0deg)", filter: "brightness(1)" },
      { transform: `rotateY(${forward ? -86 : 86}deg)`, filter: "brightness(.88)" }
    ], {
      duration: 760,
      easing: "cubic-bezier(.45, .05, .55, .95)",
      fill: "both"
    });
    finishTurn = () => {
      animation.onfinish = null;
      animation.cancel();
      current.classList.remove("is-turning");
      delete book.dataset.turn;
      finishTurn = undefined;
    };
    animation.onfinish = finishTurn;
  }

  function syncHash() {
    const hash = location.hash;
    const index = hash === "#top" || hash === "#seaside" ? 0 : detailPage(hash);
    if (index < 0) return;

    const target = document.getElementById(hash.slice(1));
    const needsScroll = target && !target.getClientRects().length;
    const detailHash = hash === "#moments" ? hash : pageDetails[index];
    showPage(index, false, detailHash);
    if (needsScroll) target.scrollIntoView();
  }

  controls.addEventListener("change", (event) => showPage(choices.indexOf(event.target)));
  previousButton.addEventListener("click", () => showPage(currentIndex - 1));
  nextButton.addEventListener("click", () => showPage(currentIndex + 1));
  book.addEventListener("keydown", (event) => {
    if (!controls.contains(event.target) && event.target !== previousButton && event.target !== nextButton) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const offset = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!offset) return;
    event.preventDefault();
    showPage(currentIndex + offset);
    if (choices.includes(event.target)) choices[currentIndex].focus();
  });
  stage.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch" || !event.isPrimary) return;
    swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  stage.addEventListener("pointerup", (event) => {
    if (swipeStart?.id !== event.pointerId) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = undefined;
    if (Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      showPage(currentIndex + (dx < 0 ? 1 : -1));
    }
  });
  stage.addEventListener("pointercancel", () => { swipeStart = undefined; });
  reducedMotion.addEventListener("change", () => finishTurn?.());
  for (const link of document.querySelectorAll('a[href="#top"], a[href="#seaside"]')) {
    link.addEventListener("click", () => showPage(0, false));
  }
  window.addEventListener("hashchange", syncHash);
  for (const link of document.querySelectorAll("[data-detail-back]")) {
    link.hidden = false;
  }
  choices[0].checked = true;
  controls.hidden = false;
  previousButton.hidden = false;
  nextButton.hidden = false;
  showDetail(pageDetails[0]);
  syncHash();
})();
