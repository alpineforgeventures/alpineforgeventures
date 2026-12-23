(function () {
  const COVERAGE = 28.84;
  const PALLET_BOXES = 60;
  const EMAIL = "alpine@alpineforge.us";
  const FORM_RESPONSE_URL = "https://docs.google.com/forms/d/e/1FAIpQLSe7QdVztyZdtsSluemJMc7SLQ7APVPrFzLWKs6b-g2p8GrQ0g/formResponse";
  const MIN_FILL_MS = 3000;
  const RATE_LIMIT_MS = 60000;
  const RATE_LIMIT_KEY = "alpineForgeInquiryLastSubmit";
  const PAGE_LOADED_AT = Date.now();
  const EMAIL_PATTERN = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  const SUCCESS_MESSAGE = "Thank you — your inquiry has been sent to our team at Alpine Forge LLC.";

  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const calcArea = document.getElementById("calc-area");
  const calcWaste = document.getElementById("calc-waste");
  const calcInquire = document.getElementById("calc-inquire");
  const inquiryForm = document.getElementById("inquiry-form");
  const inquirySubmit = document.getElementById("inquiry-submit");
  const formStatus = document.getElementById("form-status");
  const humanCheckLabel = document.getElementById("human-check-label");
  const humanCheckInput = document.getElementById("field-human");
  const copyEmail = document.getElementById("copy-email");
  const copyStatus = document.getElementById("copy-status");
  let humanCheckAnswer = 0;
  let isSubmitting = false;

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
        product: "Both / General Inquiry",
        message: "I would like to request samples of Alpine Forge SPC flooring."
      });
    } else if (key === "wholesale") {
      fillInquiry({
        product: "Both / General Inquiry",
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

  function setFormStatus(message, kind) {
    formStatus.textContent = message || "";
    formStatus.classList.remove("is-success", "is-error");
    if (kind) formStatus.classList.add(kind);
    if (message) {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      formStatus.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "nearest"
      });
    }
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function refreshHumanCheck() {
    const left = randomInt(2, 9);
    const right = randomInt(2, 9);
    humanCheckAnswer = left + right;
    humanCheckLabel.textContent = "Spam protection: What is " + left + " + " + right + "?";
    humanCheckInput.value = "";
  }

  function countUrls(text) {
    const matches = String(text).match(/https?:\/\/|www\./gi);
    return matches ? matches.length : 0;
  }

  function isValidPhone(phone) {
    if (!phone) return true;
    if (!/^[0-9+().\-\s]+$/.test(phone)) return false;
    const digits = phone.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15;
  }

  function lastSubmitAt() {
    try {
      return Number(localStorage.getItem(RATE_LIMIT_KEY) || 0);
    } catch (error) {
      return 0;
    }
  }

  function rememberSubmit() {
    try {
      localStorage.setItem(RATE_LIMIT_KEY, String(Date.now()));
    } catch (error) {
      /* Ignore storage failures on locked-down browsers. */
    }
  }

  function showSuccess() {
    inquiryForm.reset();
    refreshHumanCheck();
    setFormStatus(SUCCESS_MESSAGE, "is-success");
  }

  function buildProjectDetails(company, message) {
    if (!company) return message;
    return "Company: " + company + "\n\n" + message;
  }

  inquiryForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (isSubmitting) return;

    const honeypot = document.getElementById("field-company-website").value.trim();
    if (honeypot) {
      rememberSubmit();
      showSuccess();
      return;
    }

    const elapsed = Date.now() - PAGE_LOADED_AT;
    if (elapsed < MIN_FILL_MS) {
      setFormStatus("Please take a moment to review your inquiry, then submit again.", "is-error");
      return;
    }

    const sinceLast = Date.now() - lastSubmitAt();
    if (lastSubmitAt() && sinceLast < RATE_LIMIT_MS) {
      const waitSeconds = Math.ceil((RATE_LIMIT_MS - sinceLast) / 1000);
      setFormStatus("Please wait " + waitSeconds + " seconds before sending another inquiry.", "is-error");
      return;
    }

    const name = document.getElementById("field-name").value.trim();
    const company = document.getElementById("field-company").value.trim();
    const email = document.getElementById("field-email").value.trim();
    const phone = document.getElementById("field-phone").value.trim();
    const product = document.getElementById("field-product").value;
    const sqft = document.getElementById("field-sqft").value.trim();
    const message = document.getElementById("field-message").value.trim();
    const humanAnswer = humanCheckInput.value.trim();

    if (!name) {
      setFormStatus("Please enter your full name.", "is-error");
      return;
    }

    if (!EMAIL_PATTERN.test(email)) {
      setFormStatus("Please enter a valid email address.", "is-error");
      return;
    }

    if (!isValidPhone(phone)) {
      setFormStatus("Please enter a valid phone number, or leave that field blank.", "is-error");
      return;
    }

    if (message.length < 3) {
      setFormStatus("Please include a project message of at least 3 characters.", "is-error");
      return;
    }

    if (countUrls(message) > 2) {
      setFormStatus("Please remove extra links from your message and try again.", "is-error");
      return;
    }

    if (humanAnswer !== String(humanCheckAnswer)) {
      setFormStatus("Please answer the spam protection question correctly.", "is-error");
      refreshHumanCheck();
      return;
    }

    const params = new URLSearchParams();
    params.set("entry.22801744", name);
    params.set("entry.960477303", email);
    params.set("entry.372143973", phone);
    params.set("entry.1133034362", product);
    params.set("entry.497718264", sqft);
    params.set("entry.687191733", buildProjectDetails(company, message));

    isSubmitting = true;
    inquirySubmit.disabled = true;
    inquirySubmit.textContent = "Sending…";
    setFormStatus("Sending your inquiry…");

    try {
      await fetch(FORM_RESPONSE_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: params.toString()
      });
      rememberSubmit();
      showSuccess();
    } catch (error) {
      setFormStatus("We could not send your inquiry just now. Please try again, or use the Google Forms link below.", "is-error");
    } finally {
      isSubmitting = false;
      inquirySubmit.disabled = false;
      inquirySubmit.textContent = "Send inquiry";
    }
  });

  refreshHumanCheck();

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
