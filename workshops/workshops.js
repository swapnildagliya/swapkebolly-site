/* The film: a plain YouTube link until pressed, then it plays in the page
   (privacy-enhanced mode, nothing loads from YouTube before the click). */
(() => {
  "use strict";
  if (location.protocol === "file:") return;
  document.querySelectorAll(".wt-film-play").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      const frame = document.createElement("iframe");
      frame.src = `https://www.youtube-nocookie.com/embed/${link.dataset.yt}?autoplay=1&rel=0&start=${link.dataset.start}`;
      frame.title = link.getAttribute("aria-label");
      frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      frame.allowFullscreen = true;
      link.closest("figure").classList.add("is-playing");
      link.replaceWith(frame);
      frame.focus();
    });
  });
})();

/* Light motion for /workshops/.
   Progressive enhancement on purpose: the page is fully readable with this file
   blocked or JS off — nothing starts hidden in CSS unless `.js-motion` is set
   here first. No scroll-pinning and no horizontal card track: this page has to
   work for someone who arrived straight from a search result, not someone who
   has ridden the homepage acts down to it.
   D-037: scroll/decorative motion uses system ease, never a bounce. */
(() => {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduce.matches || !("IntersectionObserver" in window)) return;

  document.documentElement.classList.add("js-motion");

  const targets = [...document.querySelectorAll("[data-rise]")];
  const reveal = (el) => el.classList.add("is-in");

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal(entry.target);
      io.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0.15 });

  targets.forEach((el, i) => {
    // a short stagger inside each group, capped so nothing waits noticeably
    el.style.setProperty("--rise-delay", `${Math.min(i % 6, 5) * 55}ms`);
    // Anything already on screen at load reveals now rather than waiting for the
    // observer's first callback — the hero must never animate in late.
    const box = el.getBoundingClientRect();
    if (box.top < window.innerHeight * 0.92) reveal(el);
    else io.observe(el);
  });

  /* FAILSAFE. Decoration must never be able to hide content. If the observer
     does not fire — a background tab, a hidden pane, an offscreen render, a
     browser quirk — everything still on hold is revealed anyway. Motion is a
     bonus; reading the page is not. */
  window.setTimeout(() => {
    targets.forEach(reveal);
    io.disconnect();
  }, 2500);

  // If the reader turns reduced-motion on mid-visit, stop hiding anything.
  reduce.addEventListener?.("change", (e) => {
    if (e.matches) document.documentElement.classList.remove("js-motion");
  });
})();

/* The enquiry form on /workshops/ and its French, German and Spanish versions.
   Same Web3Forms inbox and same "Website enquiry" subject as the homepage form.
   The dance names always arrive in English. On a local preview nothing is sent. */
(() => {
  "use strict";
  const form = document.querySelector("#wtForm");
  if (form) document.documentElement.classList.replace("no-js", "js");
  if (!form) return;
  // Only the portfolio's named locations can prefill the invitation.
  const teachingCity = new URLSearchParams(location.search).get("teach");
  const locations = {
    ghent:"Ghent, Belgium",bruges:"Bruges, Belgium",brussels:"Brussels, Belgium",antwerp:"Antwerp, Belgium",
    paris:"Paris, France",lille:"Lille, France",nice:"Nice, France",montpellier:"Montpellier, France",toulouse:"Toulouse, France",
    rome:"Rome, Italy",bergamo:"Bergamo, Italy",berlin:"Berlin, Germany",frankfurt:"Frankfurt, Germany",
    nijmegen:"Nijmegen, Netherlands",maastricht:"Maastricht, Netherlands",amsterdam:"Amsterdam, Netherlands",eindhoven:"Eindhoven, Netherlands",prague:"Prague, Czechia"
  };
  if (form.elements.budget && !form.elements.place.value && Object.hasOwn(locations, teachingCity)) {
    form.elements.place.value = locations[teachingCity];
    const hint = document.createElement("small");
    hint.textContent = "From the teaching map. Change the location if needed.";
    form.elements.place.after(hint);
  }
  const done = document.querySelector("#wtFormDone");
  const status = document.querySelector("#wtFormStatus");
  const button = form.querySelector("button[type=submit]");
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.protocol === "file:";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled || !form.reportValidity()) return;
    const data = new FormData(form);
    const get = (name) => String(data.get(name) || "").trim();
    button.disabled = true;
    status.textContent = form.dataset.sending;
    try {
      if (!local) {
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: "2bb1d384-ba9a-4c74-b300-09087117f016",
            subject: get("subject") || "Website enquiry — Invite you to teach",
            from_name: get("name"),
            name: get("name"),
            email: get("email"),
            place: get("place"),
            date: get("date"),
            styles: data.getAll("style").join(", "),
            people: get("people"),
            ...(get("budget") ? { budget: get("budget") } : {}),
            format: get("format"),
            message: get("message"),
            found_via: get("found_via"),
            page_language: form.dataset.page,
            botcheck: data.get("botcheck") ? "on" : ""
          })
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.success === false) throw new Error("send failed");
      }
      form.hidden = true;
      done.hidden = false;
      done.focus();
    } catch (error) {
      const link = document.createElement("a");
      link.href = "https://www.shoonyadance.com/contact";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = form.dataset.errorLink;
      status.replaceChildren(`${form.dataset.error} `, link);
    } finally {
      button.disabled = false;
    }
  });
})();
