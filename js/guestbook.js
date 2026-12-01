/* =========================================================================
   OMAMORI NO SEKAI - ADD-ON BUKU TAMU & NOTIFIKASI IRASSHAIMASE
   Tidak mengganggu atau menimpa fungsi/animasi dari js/loader.js.
   ========================================================================= */
(function () {
  // Jika sudah deploy Apps Script, ganti teks di bawah dengan link .../exec milikmu.
  // Jika belum diisi, notifikasi Irasshaimase tetap berjalan normal tanpa error.
  const SCRIPT_URL = "TEMPEL_URL_WEB_APP_KAMU_DI_SINI";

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

    showTimer = setTimeout(function () {
      banner.classList.add("show");
      hideTimer = setTimeout(function () {
        banner.classList.remove("show");
      }, 3600);
    }, 450);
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
      // Tetap aman walaupun internet lambat atau offline
    }
  }

  // Supaya klik kolom nama tidak memicu efek klik latar gerbang (sakura/nada)
  ["click", "mousedown", "pointerdown", "touchstart"].forEach(function (evt) {
    guestInput.addEventListener(evt, function (e) {
      e.stopPropagation();
    });
  });

  // Tekan Enter langsung membuka tirai sesuai fungsi tombol asli
  guestInput.addEventListener("keydown", function (e) {
    e.stopPropagation();
    if (e.key === "Enter") {
      e.preventDefault();
      guestInput.blur();
      enterBtn.click();
    }
  });

  // Menumpang mulus pada klik tombol "Buka Tirai & Masuk"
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

  // Kosongkan kolom nama saat pembukaan dibuka ulang dari footer
  if (replayBtn) {
    replayBtn.addEventListener("click", function () {
      guestInput.value = "";
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
      banner.classList.remove("show");
    });
  }
})();
