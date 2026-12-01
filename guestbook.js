/* =========================================================================
   OMAMORI NO SEKAI - ADD-ON BUKU TAMU & NOTIFIKASI IRASSHAIMASE (v34)
   Tidak mengganggu atau menimpa fungsi, suara, maupun animasi dari js/main.js.
   ========================================================================= */
(function () {
  // Jika sudah deploy Google Apps Script, tempel link .../exec di bawah ini.
  // Jika dibiarkan begini, sapaan Irasshaimase tetap berjalan mulus tanpa error.
  const SCRIPT_URL = "TEMPEL_URL_WEB_APP_KAMU_DI_SINI";

  const guestWrap = document.getElementById("gateGuestWrap");
  const guestInput = document.getElementById("gateGuestInput");
  const enterBtn = document.getElementById("gateEnterBtn");
  const replayBtn = document.getElementById("replayGateBtn");
  const banner = document.getElementById("irasshaimaseBanner");
  const bannerJp = document.getElementById("irasshaimaseJp");
  const bannerSub = document.getElementById("irasshaimaseSub");

  if (!guestInput || !enterBtn || !banner || !bannerJp || !bannerSub) return;

  let showTimer = null;
  let hideTimer = null;

  function detectDevice() {
    const ua = navigator.userAgent || "";
    if (/tablet|ipad/i.test(ua)) return "Tablet";
    if (/mobile|android|iphone/i.test(ua)) return "HP";
    return "Laptop/PC";
  }

  function showIrasshaimase(nama) {
    if (nama) {
      bannerJp.textContent = "いらっしゃいませ、" + nama + "さん！";
      bannerSub.textContent = "Irasshaimase, " + nama + "-san! Selamat datang di Omamori no Sekai";
    } else {
      bannerJp.textContent = "いらっしゃいませ！";
      bannerSub.textContent = "Irasshaimase! Selamat datang di Omamori no Sekai";
    }

    clearTimeout(showTimer);
    clearTimeout(hideTimer);

    // Muncul tepat saat animasi tirai selesai terbuka (620ms di js/main.js)
    showTimer = setTimeout(function () {
      banner.classList.add("show");
      hideTimer = setTimeout(function () {
        banner.classList.remove("show");
      }, 3600);
    }, 620);
  }

  function saveToGoogleSheets(nama) {
    if (!nama) return;
    if (!SCRIPT_URL || SCRIPT_URL.indexOf("https://script.google.com/") !== 0) return;

    try {
      const payload = new URLSearchParams();
      payload.append("nama", nama);
      payload.append("perangkat", detectDevice());

      fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        body: payload
      }).catch(function () {});
    } catch (err) {
      // Tetap aman walaupun koneksi stan lambat atau offline
    }
  }

  // Cegah sentuhan di kolom nama memicu klik latar gerbang (nada koto / sakura)
  [guestWrap, guestInput].forEach(function (el) {
    if (!el) return;
    ["click", "mousedown", "pointerdown", "touchstart"].forEach(function (evt) {
      el.addEventListener(evt, function (e) {
        e.stopPropagation();
      });
    });
  });

  // Cegah shortcut keyboard global saat mengetik; tekan Enter langsung buka tirai
  guestInput.addEventListener("keydown", function (e) {
    e.stopPropagation();
    if (e.key === "Enter") {
      e.preventDefault();
      guestInput.blur();
      enterBtn.click();
    }
  });

  // Menumpang mulus saat tombol "Buka Tirai & Masuk" diklik
  enterBtn.addEventListener("click", function () {
    const nama = guestInput.value.trim();
    if (nama) {
      try {
        localStorage.setItem("omamori_visitor_name", nama);
      } catch (err) {}
      saveToGoogleSheets(nama);
    }
    showIrasshaimase(nama);
  });

  // Reset kolom nama jika gerbang dibuka ulang lewat tombol footer
  if (replayBtn) {
    replayBtn.addEventListener("click", function () {
      guestInput.value = "";
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
      banner.classList.remove("show");
    });
  }
})();
