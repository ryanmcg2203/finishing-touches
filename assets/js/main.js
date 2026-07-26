const contentPath = "data/content.json";

const state = {
  content: null,
  activeCategory: "All"
};

const formatPhoneLink = (phone) => `tel:${phone}`;
const directionsLink = (query) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
const whatsappLink = (phone, text = "Hi Tony, I have a question about tiles.") =>
  `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

function setupNav() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const links = document.querySelector("[data-nav-links]");
  if (!toggle || !links) return;

  toggle.addEventListener("click", () => {
    const isOpen = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}

function hydrateContact(content) {
  document.querySelectorAll("[data-phone-link]").forEach((el) => {
    el.href = formatPhoneLink(content.business.phone);
    if (!el.dataset.keepText) el.textContent = content.business.phoneDisplay;
  });

  document.querySelectorAll("[data-whatsapp-link]").forEach((el) => {
    el.href = whatsappLink(content.business.whatsapp);
  });

  document.querySelectorAll("[data-directions-link]").forEach((el) => {
    el.href = directionsLink(content.business.mapQuery);
  });

  document.querySelectorAll("[data-email-link]").forEach((el) => {
    el.href = `mailto:${content.business.email}`;
    if (!el.dataset.keepText) el.textContent = content.business.email;
  });

  document.querySelectorAll("[data-map]").forEach((el) => {
    el.src = `https://www.google.com/maps?q=${encodeURIComponent(content.business.mapQuery)}&output=embed`;
  });

  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}

function renderHours(content) {
  document.querySelectorAll("[data-hours]").forEach((target) => {
    target.innerHTML = content.openingHours
      .map((item) => `<div><dt>${item.day}</dt><dd>${item.hours}</dd></div>`)
      .join("");
  });
}

function renderProducts(content) {
  document.querySelectorAll("[data-products]").forEach((target) => {
    target.innerHTML = content.products
      .map((item, index) => `<article class="product-card"><span>${index + 1}</span><h3>${item}</h3><p>Available in practical, hard-wearing finishes with advice on matching adhesive, grout and trim.</p></article>`)
      .join("");
  });
}

function renderBrands(content) {
  document.querySelectorAll("[data-brands]").forEach((target) => {
    target.innerHTML = content.brands.map((brand) => `<li>${brand}</li>`).join("");
  });
}

function renderTestimonials(content) {
  document.querySelectorAll("[data-testimonials]").forEach((target) => {
    target.innerHTML = content.testimonials
      .map((item) => `<article class="testimonial"><p>"${item.quote}"</p><strong>${item.name}</strong></article>`)
      .join("");
  });
}

function renderGallery(content) {
  const grid = document.querySelector("[data-gallery]");
  const controls = document.querySelector("[data-gallery-controls]");
  if (!grid || !controls) return;

  const categories = ["All", ...new Set(content.gallery.map((item) => item.category))];
  controls.innerHTML = categories
    .map((category) => `<button class="filter-button" type="button" aria-pressed="${category === state.activeCategory}" data-category="${category}">${category}</button>`)
    .join("");

  const visibleItems = state.activeCategory === "All"
    ? content.gallery
    : content.gallery.filter((item) => item.category === state.activeCategory);

  grid.innerHTML = visibleItems
    .map((item, index) => `
      <button class="gallery-item" type="button" data-lightbox-index="${index}" data-src="${item.src}" data-title="${item.title}" data-alt="${item.alt}">
        <img src="${item.src}" alt="${item.alt}" loading="lazy">
        <span class="gallery-caption"><strong>${item.title}</strong><span>${item.category}</span></span>
      </button>
    `)
    .join("");

  controls.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeCategory = button.dataset.category;
      renderGallery(content);
    });
  });
}

function setupLightbox() {
  const lightbox = document.querySelector("[data-lightbox]");
  if (!lightbox) return;

  const image = lightbox.querySelector("img");
  const caption = lightbox.querySelector("figcaption");
  const close = lightbox.querySelector("[data-lightbox-close]");

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-lightbox-index]");
    if (!trigger) return;
    image.src = trigger.dataset.src;
    image.alt = trigger.dataset.alt;
    caption.textContent = trigger.dataset.title;
    lightbox.classList.add("is-open");
    close.focus();
  });

  const closeLightbox = () => {
    lightbox.classList.remove("is-open");
    image.removeAttribute("src");
  };

  close.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("is-open")) closeLightbox();
  });
}

function setupCalculator() {
  const form = document.querySelector("[data-calculator]");
  if (!form) return;

  const result = document.querySelector("[data-calculator-result]");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const roomLength = Number(data.get("roomLength"));
    const roomWidth = Number(data.get("roomWidth"));
    const tileLength = Number(data.get("tileLength")) / 1000;
    const tileWidth = Number(data.get("tileWidth")) / 1000;
    const boxQty = Number(data.get("boxQty"));

    if ([roomLength, roomWidth, tileLength, tileWidth, boxQty].some((value) => !value || value <= 0)) {
      result.textContent = "Add your measurements to estimate the number of boxes.";
      return;
    }

    const roomArea = roomLength * roomWidth;
    const tileArea = tileLength * tileWidth;
    const tilesNeeded = Math.ceil((roomArea / tileArea) * 1.1);
    const boxesNeeded = Math.ceil(tilesNeeded / boxQty);

    result.textContent = `Estimated area: ${roomArea.toFixed(2)} m2. Allowing 10% waste, you will need about ${tilesNeeded} tiles, or ${boxesNeeded} boxes.`;
  });
}

function setupMailForm() {
  const form = document.querySelector("[data-enquiry-form]");
  if (!form || !state.content) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = data.get("name") || "";
    const phone = data.get("phone") || "";
    const message = data.get("message") || "";
    const subject = encodeURIComponent(`Website enquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nPhone: ${phone}\n\n${message}`);
    window.location.href = `mailto:${state.content.business.email}?subject=${subject}&body=${body}`;
  });
}

async function init() {
  setupNav();
  setupLightbox();
  setupCalculator();

  try {
    const response = await fetch(contentPath);
    state.content = await response.json();
    hydrateContact(state.content);
    renderHours(state.content);
    renderProducts(state.content);
    renderBrands(state.content);
    renderTestimonials(state.content);
    renderGallery(state.content);
    setupMailForm();
  } catch (error) {
    console.warn("Could not load editable site content.", error);
  }
}

init();
