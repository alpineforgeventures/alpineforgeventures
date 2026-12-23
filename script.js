(function () {
  const COVERAGE = 28.84;
  const PALLET_BOXES = 60;
  const EMAIL = "alpine@alpineforge.us";

  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const calcArea = document.getElementById("calc-area");
  const calcWaste = document.getElementById("calc-waste");
  const calcInquire = document.getElementById("calc-inquire");
  const inquiryForm = document.getElementById("inquiry-form");
  const copyEmail = document.getElementById("copy-email");
  const copyStatus = document.getElementById("copy-status");

  function closeMenu() {
    if (!mobileNav || !menuToggle) return;
    mobileNav.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", function () {
      const open = mobileNav.hidden;
      mobileNav.hidden = !open;
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }

  function selectedFinish() {
    const checked = document.querySelector('input[name="finish"]:checked');
    return checked ? checked.value : "AE-71";
  }

  function formatNumber(value, digits) {
    return Number(value).toLocaleString("en-US", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    });
  }

  function calculate() {
    const raw = parseFloat(calcArea.value);
    const outArea = document.getElementById("out-area");
    const outBoxes = document.getElementById("out-boxes");
    const outCoverage = document.getElementById("out-coverage");
    const outPallets = document.getElementById("out-pallets");

    if (!raw || raw <= 0) {
      outArea.textContent = "—";
      outBoxes.textContent = "—";
      outCoverage.textContent = "—";
      outPallets.textContent = "—";
      return null;
    }

    const area = calcWaste.checked ? raw * 1.1 : raw;
    const boxes = Math.ceil(area / COVERAGE);
    const coverage = boxes * COVERAGE;
    const pallets = boxes / PALLET_BOXES;

    outArea.textContent = formatNumber(area, 2) + " sq ft";
    outBoxes.textContent = String(boxes);
    outCoverage.textContent = formatNumber(coverage, 2) + " sq ft";
    outPallets.textContent = formatNumber(pallets, 2);

    return {
      raw: raw,
      area: area,
      boxes: boxes,
      coverage: coverage,
      pallets: pallets,
      finish: selectedFinish(),
      waste: calcWaste.checked
    };
  }

  function fillInquiry(options) {
    const product = document.getElementById("field-product");
    const message = document.getElementById("field-message");
    const sqft = document.getElementById("field-sqft");

    if (options.product) product.value = options.product;
    if (options.sqft) sqft.value = options.sqft;
    if (options.message) message.value = options.message;
  }

  function prefillFromKey(key) {
    if (key === "samples") {
      fillInquiry({
        product: "Samples — both finishes",
        message: "I would like to request samples of Alpine Forge SPC flooring."
      });
    } else if (key === "wholesale") {
      fillInquiry({
        product: "Wholesale / pallet quote",
        message: "I would like a wholesale quote for Alpine Forge SPC flooring."
      });
    } else if (key === "ae71") {
      fillInquiry({
        product: "AE-71 Driftwood Oak",
        message: "Please send an AE-71 Driftwood Oak sample and quote."
      });
    } else if (key === "ae80") {
      fillInquiry({
        product: "AE-80 Warm Honey Oak",
        message: "Please send an AE-80 Warm Honey Oak sample and quote."
      });
    }
  }

  document.querySelectorAll("[data-prefill]").forEach(function (el) {
    el.addEventListener("click", function () {
      prefillFromKey(el.getAttribute("data-prefill"));
    });
  });

  ["input", "change"].forEach(function (eventName) {
    document.getElementById("calculator-form").addEventListener(eventName, calculate);
  });

  calcInquire.addEventListener("click", function () {
    const result = calculate();
    if (!result) {
      fillInquiry({
        product: selectedFinish() === "AE-80" ? "AE-80 Warm Honey Oak" : "AE-71 Driftwood Oak",
        message: "I would like a quote for Alpine Forge SPC flooring."
      });
      return;
    }

    const finishLabel = result.finish === "AE-80" ? "AE-80 Warm Honey Oak" : "AE-71 Driftwood Oak";
    fillInquiry({
      product: finishLabel,
      sqft: String(result.raw),
      message:
        "Calculator inquiry for " + finishLabel + ".\n" +
        "Project area: " + formatNumber(result.raw, 2) + " sq ft\n" +
        "10% overage: " + (result.waste ? "Yes" : "No") + "\n" +
        "Area with allowance: " + formatNumber(result.area, 2) + " sq ft\n" +
        "Boxes needed: " + result.boxes + "\n" +
        "Total sq ft covered: " + formatNumber(result.coverage, 2) + " sq ft\n" +
        "Pallet equivalents: " + formatNumber(result.pallets, 2)
    });
  });

  function openLightbox(src, caption) {
    lightboxImage.src = src;
    lightboxImage.alt = caption;
    lightboxCaption.textContent = caption;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImage.src = "";
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-lightbox]").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      openLightbox(trigger.getAttribute("data-lightbox"), trigger.getAttribute("data-caption") || "");
    });
  });

  lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeLightbox();
      closeMenu();
    }
  });

  inquiryForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = document.getElementById("field-name").value.trim();
    const company = document.getElementById("field-company").value.trim();
    const email = document.getElementById("field-email").value.trim();
    const product = document.getElementById("field-product").value;
    const sqft = document.getElementById("field-sqft").value.trim();
    const message = document.getElementById("field-message").value.trim();

    if (!name || !email) {
      inquiryForm.reportValidity();
      return;
    }

    const subject = "Alpine Forge inquiry — " + product;
    const body = [
      "Name: " + name,
      "Company: " + (company || "—"),
      "Email: " + email,
      "Product interest: " + product,
      "Estimated sq ft: " + (sqft || "—"),
      "",
      message || "Please contact me about Alpine Forge SPC flooring."
    ].join("\n");

    window.location.href =
      "mailto:" + EMAIL +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);
  });

  copyEmail.addEventListener("click", async function () {
    try {
      await navigator.clipboard.writeText(EMAIL);
      copyStatus.textContent = "Email copied.";
    } catch (error) {
      copyStatus.textContent = EMAIL;
    }
  });

  calculate();
})();
