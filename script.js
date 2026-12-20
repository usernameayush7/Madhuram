/* Madhuram Banquet & Family Restaurant — Interactive Scripts */
(() => {
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const toastEl = document.getElementById("toast");

  // Year stamp
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Header scroll state
  const updateHeader = () => {
    header.classList.toggle("scrolled", window.scrollY > 36);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  // Mobile menu toggle
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
      if (!expanded) header.classList.add("scrolled");
      else updateHeader();
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
        updateHeader();
      });
    });
  }

  // Toast helper
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  };

  // Copy buttons (Plus Code / Address)
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy");
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast("Copied to clipboard: " + text);
      } catch {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
        showToast("Copied to clipboard.");
      }
    });
  });

  // Scroll reveal observer
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // Menu category tabs
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-tab");
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      tabPanels.forEach((panel) => {
        const match = panel.id === `panel-${target}`;
        panel.classList.toggle("active", match);
        panel.hidden = !match;
      });
    });
  });

  // Review topic filters
  const chips = document.querySelectorAll(".chip[data-filter]");
  const reviewCards = document.querySelectorAll(".review-card[data-topics]");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const filter = chip.getAttribute("data-filter");
      chips.forEach((c) => c.classList.toggle("active", c === chip));
      reviewCards.forEach((card) => {
        const topics = (card.getAttribute("data-topics") || "").split(/\s+/);
        const visible = filter === "all" || topics.includes(filter);
        card.classList.toggle("is-hidden", !visible);
      });
    });
  });

  // Gallery Lightbox
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCap = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  let activeIndex = 0;

  const openLightbox = (index) => {
    if (!lightbox || !lightboxImg || !lightboxCap) return;
    activeIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[activeIndex];
    const img = item.querySelector("img");
    const cap = item.querySelector(".gallery-cap");
    if (!img) return;
    lightboxImg.src = img.getAttribute("src") || "";
    lightboxImg.alt = img.getAttribute("alt") || "";
    lightboxCap.textContent = cap ? cap.textContent : "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  };

  galleryItems.forEach((item, idx) => {
    item.addEventListener("click", () => openLightbox(idx));
  });

  if (lightbox) {
    lightboxClose.addEventListener("click", closeLightbox);
    lightboxPrev.addEventListener("click", () => openLightbox(activeIndex - 1));
    lightboxNext.addEventListener("click", () => openLightbox(activeIndex + 1));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightbox(activeIndex - 1);
      if (e.key === "ArrowRight") openLightbox(activeIndex + 1);
    });
  }

  // Banquet Enquiry Form → WhatsApp / Copy
  const form = document.getElementById("enquiry-form");
  const dateInput = document.getElementById("event-date");
  const feedback = document.getElementById("form-feedback");
  const copyBtn = document.getElementById("copy-enquiry");

  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  const buildEnquiryMessage = () => {
    const name = document.getElementById("guest-name").value.trim();
    const phone = document.getElementById("guest-phone").value.trim();
    const date = document.getElementById("event-date").value;
    const occasion = document.getElementById("event-type").value;
    const guests = document.getElementById("guest-count").value;
    const notes = document.getElementById("event-notes").value.trim();

    if (!name || !phone || !date) {
      return { error: "Please enter your name, phone number, and preferred date." };
    }

    const lines = [
      "Namaste Madhuram Banquet & Family Restaurant,",
      "I would like to enquire about booking availability:",
      `• Name: ${name}`,
      `• Phone: ${phone}`,
      `• Occasion: ${occasion}`,
      `• Date: ${date}`,
      `• Approx. Guests: ${guests}`,
    ];
    if (notes) lines.push(`• Notes: ${notes}`);
    return { text: lines.join("\n") };
  };

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const result = buildEnquiryMessage();
      if (result.error) {
        feedback.textContent = result.error;
        return;
      }
      feedback.textContent = "Opening WhatsApp with your enquiry details…";
      const waUrl = `https://wa.me/918809423756?text=${encodeURIComponent(result.text)}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
      showToast("Enquiry prepared for WhatsApp");
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const result = buildEnquiryMessage();
      if (result.error) {
        feedback.textContent = result.error;
        return;
      }
      try {
        await navigator.clipboard.writeText(result.text);
        feedback.textContent = "Enquiry copied — call or message 088094 23756.";
        showToast("Enquiry details copied");
      } catch {
        feedback.textContent = "Ready to share — call 088094 23756.";
      }
    });
  }
})();
