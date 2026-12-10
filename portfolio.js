const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

const masthead = document.querySelector(".mast");
if (masthead) {
  const progress = document.createElement("span");
  progress.className = "read-progress";
  progress.setAttribute("aria-hidden", "true");
  masthead.append(progress);
  let scheduledFrame = 0;

  const updateProgress = () => {
    scheduledFrame = 0;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const position = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    progress.style.transform = `scaleX(${position})`;
  };

  const queueProgress = () => {
    if (!scheduledFrame) scheduledFrame = requestAnimationFrame(updateProgress);
  };

  window.addEventListener("scroll", queueProgress, { passive: true });
  window.addEventListener("resize", queueProgress);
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
