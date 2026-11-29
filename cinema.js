/* Accueil cinématographique, repris de Career Radar.
   1. On plonge dans le mot BLACK JACK (masque SVG agrandi au défilement) et on arrive sur l'écran du logiciel.
   2. Entre les salles, un numéro géant arrive du fond ; les titres se révèlent mot par mot ; les cartes entrent en profondeur.
   Sans les bibliothèques ou avec « réduire les animations », tout reste affiché, sans effet. */
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // navigation active
  const links = [...document.querySelectorAll(".top nav a")];
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-45% 0px -50% 0px" });
    links.forEach((a) => { const t = document.querySelector(a.getAttribute("href")); if (t) io.observe(t); });
  }

  const gsap = window.gsap, ST = window.ScrollTrigger;
  if (reduce || !gsap || !ST) { document.documentElement.classList.add("cine-static"); return; }
  gsap.registerPlugin(ST);

  let lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
    lenis.on("scroll", ST.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -64, duration: 1.6 }); }
    }));
  }

  document.querySelectorAll(".words").forEach((el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${esc(w)}</span></span>`).join(" ");
  });
  document.querySelectorAll(".room .words").forEach((el) => {
    gsap.from(el.querySelectorAll(".w > span"), { yPercent: 110, duration: 1, ease: "power4.out", stagger: 0.06, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });

  // Scène 1 : plongée dans BLACK JACK
  const intro = document.querySelector(".cine-intro");
  if (intro) {
    const word = intro.querySelector("#mask-word");
    let ox = 800, oy = 470;
    try { const ext = word.getExtentOfChar(1); ox = ext.x + ext.width * 0.25; oy = ext.y + ext.height * 0.6; } catch (e) {}
    const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: intro, start: "top top", end: "+=300%", scrub: 1, pin: intro.querySelector(".cine-stage"), anticipatePin: 1 } });
    tl.to(".intro-copy", { opacity: 0, y: -60, duration: 0.12 }, 0)
      .fromTo([word, intro.querySelector("#mask-outline")], { scale: 1 }, { scale: 80, svgOrigin: `${ox} ${oy}`, ease: "power2.in", duration: 0.42 }, 0.04)
      .fromTo(".screen", { scale: 1.5, filter: "blur(6px)" }, { scale: 1, filter: "blur(0px)", duration: 0.42, ease: "power2.out" }, 0.04)
      .to(".mask-cover", { opacity: 0, duration: 0.06 }, 0.4)
      .from(".mock-kpis div", { opacity: 0, y: 30, stagger: 0.03, duration: 0.1 }, 0.44)
      .from(".mock-chart i", { scaleY: 0, transformOrigin: "50% 100%", stagger: 0.01, duration: 0.12 }, 0.48)
      .from(".screen-caption", { opacity: 0, y: 40, duration: 0.1 }, 0.55)
      .from(".screen-caption .w > span", { yPercent: 110, stagger: 0.01, duration: 0.08 }, 0.56)
      .to(".screen", { scale: 2.6, opacity: 0, duration: 0.22, ease: "power2.in" }, 0.82)
      .to(".screen-caption", { opacity: 0, y: -40, duration: 0.12 }, 0.82);
  }

  // numéros géants qui arrivent du fond
  document.querySelectorAll(".cine-title").forEach((sec) => {
    const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: sec, start: "top top", end: "+=140%", scrub: 1, pin: sec.querySelector(".cine-stage") } });
    tl.fromTo(sec.querySelector("[data-giant]"), { scale: 5, opacity: 0, filter: "blur(10px)" }, { scale: 1, opacity: 1, filter: "blur(0px)", duration: 0.45, ease: "power3.out" }, 0)
      .from(sec.querySelectorAll(".giant-label .w > span"), { yPercent: 110, stagger: 0.04, duration: 0.2 }, 0.3)
      .to(sec.querySelector("[data-giant]"), { scale: 0.5, opacity: 0, duration: 0.3, ease: "power2.in" }, 0.72)
      .to(sec.querySelector(".giant-label"), { opacity: 0, y: -30, duration: 0.2 }, 0.75);
  });

  // cartes qui entrent en profondeur
  ST.batch(".room .orow", {
    start: "top 92%", once: true,
    onEnter: (batch) => gsap.fromTo(batch, { y: 80, opacity: 0, rotateX: -14, transformPerspective: 900, transformOrigin: "50% 100%" },
      { y: 0, opacity: 1, rotateX: 0, duration: 1, ease: "power3.out", stagger: 0.08, clearProps: "transform" }),
  });
  document.querySelectorAll(".room-no").forEach((n) => {
    gsap.fromTo(n, { yPercent: 35, opacity: 0.2 }, { yPercent: -15, opacity: 1, ease: "none", scrollTrigger: { trigger: n.closest(".room"), start: "top bottom", end: "top 30%", scrub: true } });
  });
  window.addEventListener("load", () => ST.refresh());
})();
