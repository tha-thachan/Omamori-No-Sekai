(function () {
  const ASSET_VER = "32";

  function withVer(url) {
    return url + (url.includes("?") ? "&" : "?") + "v=" + ASSET_VER;
  }

  function loadScript(src) {
    return new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = withVer(src);
      s.onload = () => resolve(true);
      s.onerror = () => {
        console.warn("Gagal memuat skrip:", src);
        resolve(false);
      };
      document.body.appendChild(s);
    });
  }

  async function loadAllSections() {
    const slots = Array.from(document.querySelectorAll("[data-section]"));
    const results = await Promise.allSettled(
      slots.map(async (slot) => {
        const url = slot.getAttribute("data-section");
        const res = await fetch(withVer(url), { cache: "no-store" });
        if (!res.ok) throw new Error("HTTP " + res.status + " untuk " + url);
        return { slot, html: await res.text() };
      })
    );

    let loadedCount = 0;
    results.forEach((r) => {
      if (r.status === "fulfilled") {
        r.value.slot.outerHTML = r.value.html;
        loadedCount++;
      } else {
        console.warn("Potongan section tidak termuat:", r.reason);
      }
    });

    if (loadedCount === 0) {
      const main = document.getElementById("beranda");
      if (main && !main.querySelector("section")) {
        main.innerHTML =
          '<div style="padding:40px 20px;text-align:center;color:var(--hai);">' +
          "<p>Halaman ini memuat potongan folder <code>sections/</code>.</p>" +
          "<p style='margin-top:8px;font-size:0.86rem;'>Buka lewat <strong>GitHub Pages</strong> atau <strong>Live Server</strong> agar semua bagian tampil penuh.</p>" +
          "</div>";
      }
    }

    await loadScript("js/quiz-bank.js");
    await loadScript("js/main.js");
    await loadScript("js/scroll-reveal.js");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadAllSections);
  } else {
    loadAllSections();
  }
})();
