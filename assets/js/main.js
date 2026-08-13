// La Rock | 3D Studio — site scripts

document.addEventListener("DOMContentLoaded", () => {
  const header = document.getElementById("site-header");

  // ---------- hero word-stagger load animation ----------
  document.querySelectorAll(".load-stagger").forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words
      .map((w, i) => `<span style="animation-delay:${150 + i * 45}ms">${w}</span>`)
      .join(" ");
  });

  // ---------- cursor-following "view" indicator on portfolio cards ----------
  document.querySelectorAll(".portfolio-split .p-img, .portfolio-grid .p-img").forEach((box) => {
    const tag = box.querySelector(".view-tag");
    if (!tag) return;
    box.addEventListener("mousemove", (e) => {
      const rect = box.getBoundingClientRect();
      tag.style.left = `${e.clientX - rect.left}px`;
      tag.style.top = `${e.clientY - rect.top}px`;
    });
  });

  // ---------- collage parallax on scroll ----------
  const parallaxEls = [];
  document.querySelectorAll(".media-base img").forEach((el) => parallaxEls.push({ el, speed: 0.07, max: 45, scale: 1.14 }));
  document.querySelectorAll(".media-float img").forEach((el) => parallaxEls.push({ el, speed: 0.16, max: 65, scale: 1.26 }));
  document.querySelectorAll(".solutions-media img").forEach((el) => parallaxEls.push({ el, speed: 0.065, max: 42, scale: 1.13 }));
  document.querySelectorAll(".project-intro-media img").forEach((el) => parallaxEls.push({ el, speed: 0.065, max: 42, scale: 1.14 }));

  // the floating window itself drifts independently from its image (not just the
  // image parallaxing inside a static box) — moves the opposite way from the
  // internal image parallax, same direction as its own scroll displacement
  const boxParallaxEls = [];
  document.querySelectorAll(".media-float").forEach((el) => boxParallaxEls.push({ el, speed: 0.2, max: 100 }));

  if (parallaxEls.length || boxParallaxEls.length) {
    let ticking = false;
    const updateParallax = () => {
      const vh = window.innerHeight;
      parallaxEls.forEach(({ el, speed, max, scale }) => {
        const rect = el.parentElement.getBoundingClientRect();
        const centerOffset = rect.top + rect.height / 2 - vh / 2;
        const shift = Math.max(-max, Math.min(max, centerOffset * speed * -1));
        el.style.transform = `translateY(${shift.toFixed(1)}px) scale(${scale})`;
      });
      boxParallaxEls.forEach(({ el, speed, max }) => {
        const rect = el.getBoundingClientRect();
        const centerOffset = rect.top + rect.height / 2 - vh / 2;
        const shift = Math.max(-max, Math.min(max, centerOffset * speed));
        el.style.transform = `translateY(calc(-50% + ${shift.toFixed(1)}px))`;
      });
      ticking = false;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          requestAnimationFrame(updateParallax);
          ticking = true;
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", updateParallax);
    updateParallax();
  }

  // ---------- draggable project carousel ----------
  document.querySelectorAll(".carousel-track").forEach((track) => {
    const bar = track.parentElement.querySelector(".carousel-progress .bar");
    let isDown = false;
    let startX = 0;
    let startScroll = 0;

    const updateBar = () => {
      if (!bar) return;
      const max = track.scrollWidth - track.clientWidth;
      const ratio = max > 0 ? track.scrollLeft / max : 0;
      const barWidth = (track.clientWidth / track.scrollWidth) * 100;
      bar.style.width = `${barWidth}%`;
      bar.style.transform = `translateX(${ratio * (100 / barWidth - 1) * 100}%)`;
    };
    updateBar();
    track.addEventListener("scroll", updateBar, { passive: true });
    window.addEventListener("resize", updateBar);

    track.addEventListener("mousedown", (e) => {
      isDown = true;
      track.classList.add("dragging");
      startX = e.pageX;
      startScroll = track.scrollLeft;
    });
    window.addEventListener("mouseup", () => {
      isDown = false;
      track.classList.remove("dragging");
    });
    window.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      track.scrollLeft = startScroll - (e.pageX - startX);
    });

    // prev/next arrows
    const wrap = track.closest(".carousel-wrap");
    const prevBtn = wrap?.querySelector(".carousel-arrow.prev");
    const nextBtn = wrap?.querySelector(".carousel-arrow.next");
    const step = () => {
      const card = track.querySelector(".c-card, .g-card");
      if (!card) return track.clientWidth * 0.8;
      const style = getComputedStyle(track);
      return card.getBoundingClientRect().width + parseFloat(style.gap || 28);
    };
    const updateArrows = () => {
      const max = track.scrollWidth - track.clientWidth;
      if (!prevBtn || !nextBtn) return;
      prevBtn.disabled = track.scrollLeft <= 4;
      nextBtn.disabled = track.scrollLeft >= max - 4;
    };
    prevBtn?.addEventListener("click", () => {
      track.scrollBy({ left: -step(), behavior: "smooth" });
    });
    nextBtn?.addEventListener("click", () => {
      track.scrollBy({ left: step(), behavior: "smooth" });
    });
    track.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    updateArrows();
  });

  const onScroll = () => {
    if (window.scrollY > 40) header.classList.add("is-scrolled");
    else header.classList.remove("is-scrolled");
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // ---------- off-canvas menu ----------
  const trigger = document.querySelector(".menu-trigger");
  const closeBtn = document.querySelector(".offcanvas-close");
  const backdrop = document.querySelector(".offcanvas-backdrop");
  const offcanvas = document.querySelector(".offcanvas-nav");

  const openMenu = () => {
    document.body.classList.add("offcanvas-open");
    trigger?.setAttribute("aria-expanded", "true");
    offcanvas?.setAttribute("aria-hidden", "false");
  };
  const closeMenu = () => {
    document.body.classList.remove("offcanvas-open");
    trigger?.setAttribute("aria-expanded", "false");
    offcanvas?.setAttribute("aria-hidden", "true");
  };

  trigger?.addEventListener("click", () => {
    document.body.classList.contains("offcanvas-open") ? closeMenu() : openMenu();
  });
  closeBtn?.addEventListener("click", closeMenu);
  backdrop?.addEventListener("click", closeMenu);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });
  offcanvas?.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));

  // ---------- scroll reveal (with stagger inside .stagger groups) ----------
  document.querySelectorAll(".stagger").forEach((group) => {
    Array.from(group.children).forEach((el, i) => {
      el.classList.add("reveal");
      el.style.transitionDelay = `${i * 90}ms`;
    });
  });

  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  // ---------- portfolio filter ----------
  const filterBar = document.querySelector(".filter-bar");
  if (filterBar) {
    const buttons = filterBar.querySelectorAll("button");
    const cards = document.querySelectorAll(".p-card[data-cats]");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const filter = btn.dataset.filter;
        cards.forEach((card) => {
          const cats = card.dataset.cats.split(",");
          const show = filter === "all" || cats.includes(filter);
          card.classList.toggle("hidden", !show);
        });
      });
    });
  }

  // ---------- inline text image preview that follows the cursor ----------
  document.querySelectorAll(".preview-word").forEach((word) => {
    const thumb = word.querySelector(".thumb");
    if (!thumb) return;
    word.addEventListener("mousemove", (e) => {
      const rect = word.getBoundingClientRect();
      const x = e.clientX - rect.left;
      thumb.style.left = `${x}px`;
      thumb.style.transform = "translate(-50%, 0) scale(1)";
    });
    word.addEventListener("mouseenter", (e) => {
      const rect = word.getBoundingClientRect();
      thumb.style.left = `${e.clientX - rect.left}px`;
    });
  });

  // ---------- lightbox for project galleries ----------
  const galleryLinks = Array.from(document.querySelectorAll(".gallery a, .project-gallery a"));
  if (galleryLinks.length) {
    const lb = document.createElement("div");
    lb.className = "lightbox";
    lb.innerHTML = `
      <button class="lightbox-close" aria-label="Fechar">&times;</button>
      <button class="lightbox-prev" aria-label="Anterior">&#8249;</button>
      <img alt="">
      <button class="lightbox-next" aria-label="Próxima">&#8250;</button>
      <span class="lightbox-counter"></span>
    `;
    document.body.appendChild(lb);
    const lbImg = lb.querySelector("img");
    const counter = lb.querySelector(".lightbox-counter");
    let current = 0;

    const show = (i) => {
      current = (i + galleryLinks.length) % galleryLinks.length;
      const link = galleryLinks[current];
      lbImg.src = link.href;
      lbImg.alt = link.querySelector("img")?.alt || "";
      counter.textContent = `${current + 1} / ${galleryLinks.length}`;
    };
    const open = (i) => {
      show(i);
      lb.classList.add("open");
      document.body.classList.add("lightbox-open");
    };
    const close = () => {
      lb.classList.remove("open");
      document.body.classList.remove("lightbox-open");
    };

    galleryLinks.forEach((link, i) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        open(i);
      });
    });
    lb.querySelector(".lightbox-close").addEventListener("click", close);
    lb.querySelector(".lightbox-prev").addEventListener("click", () => show(current - 1));
    lb.querySelector(".lightbox-next").addEventListener("click", () => show(current + 1));
    lb.addEventListener("click", (e) => {
      if (e.target === lb) close();
    });
    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });
  }
});
