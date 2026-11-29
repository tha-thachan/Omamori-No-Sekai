(function () {
  function initRepeatReveal() {
    // Tambahkan stagger mengalir pada semua kelompok kartu & blok agar transisi naik-turun terasa hidup
    const groupSelectors = [
      ".sec-header",
      ".anatomy-wrap",
      ".history-layout",
      ".omamori-grid",
      ".color-grid",
      ".studio-grid",
      ".etika-list",
      ".diy-wrap",
      ".glossary-grid",
      ".team-grid",
      ".ref-list"
    ].join(", ");

    document.querySelectorAll(groupSelectors).forEach((group) => {
      Array.from(group.children).forEach((child, idx) => {
        if (!child.classList.contains("reveal-item")) {
          child.classList.add("reveal-item");
        }
        child.style.setProperty("--stagger", (idx % 6) * 70 + "ms");
      });
    });

    // Pastikan blok penting seperti panduan warna, catatan stan, dsb ikut beranimasi halus
    document.querySelectorAll(".color-guide, .booth-note").forEach((el) => {
      if (!el.classList.contains("reveal-item")) el.classList.add("reveal-item");
    });

    const targets = Array.from(document.querySelectorAll(".reveal, .reveal-item"));
    if (!targets.length) return;

    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("visible"));
      return;
    }

    // 1. Muncul halus (soft glide + blur -> tajam) setiap kali elemen masuk layar
    const enterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      {
        threshold: 0.01,
        rootMargin: "0px 0px -24px 0px",
      }
    );

    // 2. Reset lembut ketika elemen keluar dari layar supaya bisa terus bergerak saat scroll naik/turun
    const resetObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            const el = entry.target;
            // Jangan pernah sembunyikan Hero saat berada di paling atas halaman
            if (el.classList.contains("hero") && window.scrollY < 120) return;

            const rect = el.getBoundingClientRect();
            if (rect.bottom < 0) {
              el.classList.add("from-top");
            } else {
              el.classList.remove("from-top");
            }
            el.classList.remove("visible");
          }
        });
      },
      {
        threshold: 0,
        rootMargin: "64px 0px 64px 0px",
      }
    );

    targets.forEach((el) => {
      enterObserver.observe(el);
      resetObserver.observe(el);
    });

    // Pastikan elemen yang sudah terlihat di posisi awal langsung tampil halus
    requestAnimationFrame(() => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      targets.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh - 10 && r.bottom > 10) {
          el.classList.add("visible");
        }
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRepeatReveal);
  } else {
    initRepeatReveal();
  }
})();
