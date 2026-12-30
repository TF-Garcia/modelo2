function setupScrollCarousel(carousel, slides, previous, next, status) {
  let step;
  let perPage;

  function currentIndex() {
    return Math.min(slides.length - perPage, Math.round(carousel.scrollLeft / step));
  }

  function updateStatus() {
    const first = currentIndex();
    const range = perPage === 1 ? first + 1 : `${first + 1}–${first + perPage}`;
    const label = `${range} de ${slides.length}`;
    if (status.textContent !== label) status.textContent = label;
    previous.setAttribute("aria-disabled", first === 0);
    next.setAttribute("aria-disabled", first === slides.length - perPage);
  }

  function measure() {
    carousel.tabIndex = carousel.scrollWidth > carousel.clientWidth ? 0 : -1;
    step = slides[1].offsetLeft - slides[0].offsetLeft;
    perPage = Number(getComputedStyle(carousel).getPropertyValue("--slides-per-page"));
    updateStatus();
  }

  measure();
  new ResizeObserver(measure).observe(carousel);
  carousel.addEventListener("scroll", updateStatus, { passive: true });

  return (direction) => {
    const target = Math.max(0, Math.min(slides.length - perPage, currentIndex() + direction));
    carousel.scrollTo({ left: target * step });
  };
}

function setupCaseCarousel(slides, status) {
  let current = 0;

  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      slide.hidden = slideIndex !== current;
    });
    status.textContent = `${current + 1} de ${slides.length}`;
  }

  showSlide(0);
  return (direction) => showSlide(current + direction);
}

for (const shell of document.querySelectorAll(".carousel-shell")) {
  const carousel = shell.querySelector(".carousel");
  const slides = [...carousel.children];
  const controls = shell.querySelector(".carousel-controls");
  const previous = controls.querySelector(".prev");
  const next = controls.querySelector(".next");
  const status = controls.querySelector(".case-status");
  const move = carousel.classList.contains("scroll-carousel")
    ? setupScrollCarousel(carousel, slides, previous, next, status)
    : setupCaseCarousel(slides, status);

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  shell.addEventListener("keydown", (event) => {
    if (controls.offsetParent === null) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
  controls.hidden = false;
}

const mapElement = document.querySelector("#mapa");
const mapLibrary = window.maplibregl;

if (mapLibrary) {
  const mapObserver = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    mapObserver.disconnect();

    const coordinates = [Number(mapElement.dataset.longitude), Number(mapElement.dataset.latitude)];
    const label = mapElement.dataset.marker;
    let map;
    try {
      map = new mapLibrary.Map({
        container: mapElement,
        style: "https://tiles.openfreemap.org/styles/liberty",
        center: coordinates,
        zoom: 17,
        scrollZoom: false,
        attributionControl: { compact: true }
      });
    } catch (error) {
      console.warn("Não foi possível iniciar o mapa.", error);
      return;
    }

    map.addControl(new mapLibrary.NavigationControl({ showCompass: false }), "top-left");
    const marker = new mapLibrary.Marker()
      .setLngLat(coordinates)
      .setPopup(new mapLibrary.Popup({ offset: 24 }).setText(label))
      .addTo(map);
    marker.getElement().setAttribute("aria-label", label);

    function revealMap() {
      if (!map.queryRenderedFeatures().length) return;
      mapElement.closest(".map-frame").classList.add("map-ready");
      map.off("idle", revealMap);
    }

    map.on("idle", revealMap);
  }, { rootMargin: "160px" });
  mapObserver.observe(mapElement);
}

const contact = document.querySelector("#contato");
const whatsapp = clinicConfig.whatsapp.replace(/\D/g, "");
const email = clinicConfig.email.trim();
const hasWhatsapp = /^\d{10,15}$/.test(whatsapp);
const hasEmail = /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(email);

function appointmentUrl(treatment = "") {
  const message = treatment
    ? `Olá! Gostaria de saber os horários para uma avaliação de ${treatment}.`
    : "Olá! Gostaria de agendar uma avaliação odontológica.";
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
}

for (const action of document.querySelectorAll("[data-booking]")) {
  const treatment = action.dataset.booking;
  if (treatment) action.setAttribute("aria-label", `Consultar horários de ${treatment}`);
  if (hasWhatsapp) action.href = appointmentUrl(treatment);
}

if (hasWhatsapp) {
  const link = contact.querySelector('[data-contact="whatsapp"]');
  link.href = appointmentUrl();
  link.hidden = false;
}
if (hasEmail) {
  const link = contact.querySelector('[data-contact="email"]');
  link.href = `mailto:${email}?subject=${encodeURIComponent("Agendamento de avaliação")}`;
  link.hidden = false;
}
contact.querySelector(".demo-contact").hidden = hasWhatsapp || hasEmail;

function httpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

const reviewsSection = document.querySelector("#avaliacoes");
const reviews = reviewsSection.querySelector(".reviews-grid");
const reviewNotice = reviewsSection.querySelector(".reviews-empty");
const profileUrl = httpsUrl(clinicConfig.googleProfileUrl);
const showDemoReviews = !profileUrl && !hasWhatsapp && !hasEmail && !clinicConfig.googleReviews.length;
const displayedReviews = showDemoReviews ? clinicConfig.demoReviews : clinicConfig.googleReviews;

if (profileUrl) {
  const link = reviewsSection.querySelector(".review-link");
  link.href = profileUrl;
  link.hidden = false;
  reviewNotice.textContent = "Consulte as avaliações no perfil da clínica no Google.";
}

for (const review of displayedReviews) {
  if (!review.author?.trim() || !review.text?.trim() ||
      !Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5) continue;

  const card = document.createElement("article");
  card.className = "review-card";
  const author = document.createElement("strong");
  author.textContent = review.author;
  const rating = document.createElement("p");
  rating.className = "review-rating";
  rating.setAttribute("aria-label", `${review.rating} de 5 estrelas`);
  rating.textContent = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);
  const quote = document.createElement("blockquote");
  quote.textContent = review.text;
  const origin = document.createElement("p");
  origin.className = "review-origin";
  const reviewUrl = showDemoReviews ? "" : httpsUrl(review.url);
  if (reviewUrl) {
    const source = document.createElement("a");
    source.href = reviewUrl;
    source.textContent = "Ver avaliação no Google";
    origin.append(source);
  } else {
    origin.textContent = showDemoReviews ? "Depoimento fictício" : "Avaliação no Google";
  }
  card.append(author, rating, quote, origin);
  reviews.append(card);
}

if (reviews.children.length) {
  reviews.hidden = false;
  reviewNotice.hidden = true;
  reviewsSection.querySelector(".reviews-demo").hidden = !showDemoReviews;
}
