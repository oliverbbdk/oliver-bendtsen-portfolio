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
    if (visible && !motionPreference.matches && !navigator.connection?.saveData && !document.hidden) {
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
    observer.observe(heroVideo.closest(".reel-frame"));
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
  // Med filtre skal man lande ved begge faner. Uden JavaScript er grupperne selv mål for linkene.
  for (const group of groups) {
    const anchor = document.createElement("span");
    anchor.className = "work-anchor";
    anchor.id = group.id;
    group.removeAttribute("id");
    projects.prepend(anchor);
  }
  const selectCategory = (hash) => {
    const current = links.find(link => link.hash === hash) || links[0];
    filters.toggleAttribute("data-hobby", current.hash === "#spilprojekter");
    for (const link of links) {
      if (link === current) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    for (const group of groups) {
      const show = group.dataset.group === current.hash.slice(1);
      const entering = group.hidden && show;
      group.hidden = !show;
      if (entering && !motionPreference.matches && group.animate) {
        group.animate([{ opacity: .4, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }],
          { duration: 380, easing: "cubic-bezier(.22,1,.36,1)" });
      }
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
      if (location.hash !== link.hash) {
        try {
          history.pushState(null, "", link.hash);
        } catch {
          location.hash = link.hash;
        }
      }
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

// Lad udvalgte taster og musen reagere på markøren. Koordinaterne følger Blender-modellens 3D-kamera.
const rig = document.querySelector(".rig");
if (rig) {
  const hero = rig.closest(".hero");
  const keybed = rig.querySelector(".keybed");
  const states = [...rig.querySelectorAll(".key-state")];
  const shortcuts = [...hero.querySelectorAll("[aria-keyshortcuts]")];
  const keyOf = new Map(shortcuts.map(link => [link, link.getAttribute("aria-keyshortcuts")]));
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "shortcut-toggle";
  toggle.setAttribute("aria-label", "Genvejstaster 1 og 2");
  let keysOn = true;
  try { keysOn = localStorage.getItem("obb-shortcuts") !== "off"; } catch { /* Privat vindue */ }
  function showKeySetting() {
    toggle.setAttribute("aria-pressed", String(keysOn));
    toggle.textContent = "Genvejstaster 1 og 2 " + (keysOn ? "til" : "fra");
    for (const link of shortcuts) {
      if (keysOn) link.setAttribute("aria-keyshortcuts", keyOf.get(link));
      else link.removeAttribute("aria-keyshortcuts");
      link.querySelector("kbd").hidden = !keysOn;
    }
  }
  toggle.addEventListener("click", () => {
    keysOn = !keysOn;
    try { localStorage.setItem("obb-shortcuts", keysOn ? "on" : "off"); } catch { /* Brug valget på denne side */ }
    showKeySetting();
  });
  document.querySelector(".imprint a").before(toggle);
  showKeySetting();
  const held = new Set();
  const timers = new Map();
  let hover = "";
  let frame = 0;
  let isVisible = true;

  function illuminate() {
    const active = key => held.has(key) || key === hover;
    for (const state of states) state.classList.toggle("down", active(state.dataset.key));
    for (const shortcut of shortcuts) shortcut.classList.toggle("key-down", held.has(shortcut.getAttribute("aria-keyshortcuts")));
  }
  function over(key) {
    if (hover === key) return;
    hover = key;
    keybed.classList.toggle("over-shortcut", key === "1" || key === "2");
    illuminate();
  }
  function press(key) {
    clearTimeout(timers.get(key));
    held.add(key);
    illuminate();
  }
  function release(key) {
    timers.set(key, setTimeout(() => {
      held.delete(key);
      timers.delete(key);
      illuminate();
    }, 135));
  }
  function reset() {
    timers.forEach(clearTimeout);
    timers.clear();
    held.clear();
    hover = "";
    keybed.classList.remove("over-shortcut");
    illuminate();
    cancelAnimationFrame(frame);
    rig.removeAttribute("style");
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (!isVisible) reset();
    }).observe(rig);
  }
  window.addEventListener("blur", reset);
  motionPreference.addEventListener("change", reset);
  const supported = new Set(keyOf.values());
  window.addEventListener("keydown", e => {
    if (!keysOn || !isVisible || e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
        e.target.closest("input,textarea,select,[contenteditable]")) return;
    if (!supported.has(e.key)) return;
    press(e.key);
    const link = shortcuts.find(a => a.getAttribute("aria-keyshortcuts") === e.key);
    if (link && hero.getBoundingClientRect().bottom > innerHeight * .42) link.click();
  });
  window.addEventListener("keyup", e => {
    const key = e.key;
    if (held.has(key)) release(key);
  });
  shortcuts.forEach(link => {
    const hoverShortcut = () => over(keyOf.get(link));
    link.addEventListener("pointerenter", hoverShortcut);
    link.addEventListener("focus", hoverShortcut);
    link.addEventListener("pointerleave", () => over(""));
    link.addEventListener("blur", () => over(""));
  });
  function nearestKey(x,y) {
    const b = keybed.getBoundingClientRect();
    const u = (x-b.left)/b.width, v = (y-b.top)/b.height;
    const match = states.find(s => {
      const dx = (u - parseFloat(s.style.left)/100 - .04352);
      const dy = (v - parseFloat(s.style.top)/100 - .050);
      return Math.hypot(dx,dy*.75) < .024;
    });
    return match?.dataset.key || "";
  }
  rig.addEventListener("pointerdown", e => {
    const letter = nearestKey(e.clientX,e.clientY);
    if (letter) { press(letter); release(letter); }
  });
  keybed.addEventListener("click", e => {
    const key = nearestKey(e.clientX, e.clientY);
    const link = shortcuts.find(a => keyOf.get(a) === key);
    if (link) link.click();
  });
  rig.addEventListener("pointermove", e => {
    if (e.pointerType === "touch") return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const rect = rig.getBoundingClientRect();
      const dx = (e.clientX-rect.left)/rect.width - .5;
      const dy = (e.clientY-rect.top)/rect.height - .5;
      over(nearestKey(e.clientX,e.clientY));
      if (motionPreference.matches) return;
      const css = rig.style;
      css.setProperty("--rx", -dy*11+"deg");
      css.setProperty("--ry", dx*12+"deg");
      css.setProperty("--mx", dx*23+"px");
      css.setProperty("--my", dy*19+"px");
      css.setProperty("--light-x", 53+dx*16+"%");
      css.setProperty("--light-y", 50+dy*15+"%");
    });
  });
  rig.addEventListener("pointerleave", () => {
    cancelAnimationFrame(frame);
    over("");
    rig.removeAttribute("style");
    illuminate();
  });
}


// Den samme forhåndsvisning kan udløses med mus, tastatur og berøring.
const items = document.querySelectorAll(".project-item");
let closePinned;
for (const item of items) {
  const link = item.querySelector(".project-card");
  const button = item.querySelector(".peek");
  const media = item.querySelector(".project-media");
  const film = item.querySelector(".film-preview");
  let pinned = false, focus = false, hover = false, frame;
  button.hidden = false;
  function show() {
    const active = pinned || focus || hover;
    item.classList.toggle("is-preview",active);
    button.setAttribute("aria-pressed", String(pinned));
    if (!active) {
      cancelAnimationFrame(frame);
      item.removeAttribute("style");
    }
    if (!film) return;
    if (active && !document.hidden && (pinned || (!motionPreference.matches && !navigator.connection?.saveData))) {
      film.play().then(() => film.classList.toggle("playing", !film.paused)).catch(() => {});
    } else {
      film.pause();
      film.classList.remove("playing");
    }
  }
  function close() {
    if (closePinned === close) closePinned = null;
    hover = focus = pinned = false;
    show();
  }
  button.addEventListener("click", () => {
    if (pinned) return close();
    closePinned?.();
    closePinned = close;
    pinned = true;
    show();
  });
  link.addEventListener("pointerenter", e => {
    if (e.pointerType === "touch") return;
    if (closePinned && closePinned !== close) closePinned();
    hover = true;
    show();
  });
  link.addEventListener("pointerleave", () => { hover = false; show(); });
  link.addEventListener("focus", () => {
    focus = link.matches(":focus-visible");
    if (focus && closePinned && closePinned !== close) closePinned();
    show();
  });
  link.addEventListener("blur", () => { focus = false; show(); });
  item.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  item.addEventListener("pointermove", e => {
    if (motionPreference.matches || (!hover && !pinned)) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const area = media.getBoundingClientRect();
      const clamp = value => Math.max(0, Math.min(1, value));
      const x = clamp((e.clientX-area.left)/area.width);
      const y = clamp((e.clientY-area.top)/area.height);
      const style = item.style;
      style.setProperty("--x", x*100+"%");
      style.setProperty("--y", y*100+"%");
      style.setProperty("--split", 6+88*x+"%");
      style.setProperty("--tilt-x", (0.5-y)*5+"deg");
      style.setProperty("--tilt-y", (x-.5)*7+"deg");
    });
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && (pinned || hover || focus)) close();
    }).observe(item);
  }
  if (film) {
    document.addEventListener("visibilitychange", show);
    motionPreference.addEventListener("change", show);
  }
}
