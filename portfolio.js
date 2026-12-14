const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

const masthead = document.querySelector(".mast");
if (masthead) {
  const progress = document.createElement("span");
  progress.className = "read-progress";
  progress.setAttribute("aria-hidden", "true");
  masthead.append(progress);
  const jumpLinks = [...masthead.querySelectorAll('a[href^="#"]:not(.wordmark)')];
  let scheduledFrame = 0;

  const updateProgress = () => {
    scheduledFrame = 0;
    masthead.classList.toggle("scrolled", window.scrollY > 22);
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const position = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    if (jumpLinks.length) {
      const current = position > .99 ? jumpLinks.at(-1) : jumpLinks.filter(link =>
        document.querySelector(link.hash).getBoundingClientRect().top <= window.innerHeight * .42
      ).at(-1);
      jumpLinks.forEach(link => {
        if (link === current) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }
    progress.style.transform = `scaleX(${position})`;
  };

  const queueProgress = () => {
    if (!scheduledFrame) scheduledFrame = requestAnimationFrame(updateProgress);
  };

  window.addEventListener("scroll", queueProgress, { passive: true });
  window.addEventListener("resize", queueProgress);
  if ("ResizeObserver" in window) new ResizeObserver(queueProgress).observe(document.body);
  updateProgress();
}

if ("IntersectionObserver" in window && !motionPreference.matches) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-revealed");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.06 });

  document.querySelectorAll("[data-reveal], .case-article .case-section, .case-article .case-facts, .case-article .case-paper").forEach((section) => {
    reveal.observe(section);
  });
}

const heroVideo = document.querySelector("[data-hero-video]");
if (heroVideo) {
  let visible = !("IntersectionObserver" in window);
  const syncPlayback = () => {
    if (visible && !motionPreference.matches && !document.hidden) {
      if (heroVideo.paused) heroVideo.play().catch(() => {
        // The poster remains visible when the browser blocks autoplay.
      });
    } else {
      heroVideo.pause();
    }
  };

  motionPreference.addEventListener("change", syncPlayback);
  document.addEventListener("visibilitychange", syncPlayback);

  if ("IntersectionObserver" in window) {
    const threshold = 0.18;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= threshold;
      syncPlayback();
    }, { threshold });
    observer.observe(heroVideo.closest(".hero"));
  } else {
    syncPlayback();
  }
}

const copyButton = document.querySelector("[data-copy-email]");
if (copyButton) {
  const status = document.querySelector("[data-copy-status]");
  let resetLabel;
  copyButton.hidden = false;

  const copyLocally = (email) => {
    const source = document.createElement("textarea");
    source.value = email;
    source.readOnly = true;
    source.className = "visually-hidden";
    document.body.append(source);
    source.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      source.remove();
      copyButton.focus();
    }
  };

  copyButton.addEventListener("click", async () => {
    const email = copyButton.dataset.copyEmail;
    let copied = false;
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch {
      copied = copyLocally(email);
    }
    status.textContent = copied ? "E-mailadressen er kopieret." : `Markér og kopiér adressen ${email}.`;
    copyButton.textContent = copied ? "Kopieret" : "Kopiér e-mail";
    clearTimeout(resetLabel);
    resetLabel = setTimeout(() => { copyButton.textContent = "Kopiér e-mail"; }, 2500);
  });
}

// Begge kategorier er synlige uden JavaScript. Ankerlinks virker også fra projektsider.
const filters = document.querySelector(".filters");
if (filters) {
  const links = [...filters.querySelectorAll("a")];
  const groups = document.querySelectorAll("[data-group]");
  const projects = document.querySelector("#projekter");
  const selectCategory = (hash) => {
    const current = links.find(link => link.hash === hash) || links[0];
    for (const link of links) {
      if (link === current) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    for (const group of groups) {
      group.hidden = group.dataset.group !== current.hash.slice(1);
      group.querySelector(".group-label").classList.add("visually-hidden");
    }
  };
  filters.hidden = false;
  selectCategory(location.hash);
  for (const link of document.querySelectorAll('a[href="#studieprojekter"], a[href="#spilprojekter"]')) {
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      selectCategory(link.hash);
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      if (!filters.contains(link)) {
        projects.focus({ preventScroll: true });
        projects.scrollIntoView();
      }
    });
  }
  window.addEventListener("hashchange", () => {
    if (links.some(link => link.hash === location.hash) || !location.hash) selectCategory(location.hash);
  });
}

const controller = document.querySelector(".controller");
if (controller) {
  controller.addEventListener("pointermove", event => {
    if (motionPreference.matches || event.pointerType === "touch") return;
    const rect = controller.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    controller.style.setProperty("--pitch", -14 * y + "deg");
    controller.style.setProperty("--yaw", x * 17 + "deg");
    controller.style.setProperty("--roll", x * 6 + "deg");
  });
  controller.addEventListener("pointerleave", () => {
    for (const angle of ["--pitch","--yaw","--roll"]) controller.style.removeProperty(angle);
  });
}

// Projektbilleder kan åbnes i fuld størrelse med mus eller tastatur.
const images = [...document.querySelectorAll(".case-figure img")];
if (images.length && "HTMLDialogElement" in window) {
  const viewer = document.createElement("dialog");
  viewer.className = "viewer";
  viewer.setAttribute("aria-label", "Projektbilleder");
  viewer.innerHTML = '<button type="button" class="close" aria-label="Luk billedvisning" autofocus>×</button>' +
    '<img alt=""><div><button type="button" aria-label="Forrige billede">←</button>' +
    '<p aria-live="polite"></p><button type="button" aria-label="Næste billede">→</button></div>';
  document.body.append(viewer);
  const [close, prev, next] = viewer.querySelectorAll("button");
  const photo = viewer.querySelector("img");
  let active;
  const display = index => {
    active = (index + images.length) % images.length;
    const source = images[active];
    photo.src = source.src;
    photo.alt = source.alt;
    const caption = source.closest("figure").querySelector("figcaption")?.innerText || source.alt;
    viewer.querySelector("p").textContent = (active + 1) + " / " + images.length + "  ·  " + caption;
  };
  images.forEach((img, i) => {
    const open = document.createElement("button");
    open.type = "button";
    open.className = "enlarge";
    open.setAttribute("aria-haspopup", "dialog");
    open.setAttribute("aria-label", "Forstør billede. " + img.alt);
    img.before(open);
    open.append(img);
    open.addEventListener("click", () => {
      display(i);
      viewer.showModal();
    });
  });
  close.addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", e => { if (e.target === viewer) viewer.close(); });
  prev.hidden = next.hidden = images.length < 2;
  prev.addEventListener("click", () => display(active - 1));
  next.addEventListener("click", () => display(active + 1));
  viewer.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") display(active - 1);
    if (event.key === "ArrowRight") display(active + 1);
  });
}
