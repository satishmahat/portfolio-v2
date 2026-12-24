const root = document.documentElement;
const themeToggle = document.getElementById("theme-toggle");
const clock = document.getElementById("local-time");
const form = document.getElementById("contact-form");
const chips = document.querySelectorAll("[data-topic]");
const topicInput = document.getElementById("topic");

const storedTheme = localStorage.getItem("theme");
if (storedTheme) {
  root.setAttribute("data-theme", storedTheme);
}

function syncThemeButton() {
  const light = root.getAttribute("data-theme") !== "dark";
  themeToggle.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
  themeToggle.textContent = light ? "Dark mode" : "Light mode";
}

syncThemeButton();

themeToggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
  syncThemeButton();
});

function updateClock() {
  const now = new Date().toLocaleTimeString("en-GB", {
    timeZone: "Asia/Kathmandu",
    hour: "2-digit",
    minute: "2-digit",
  });
  clock.textContent = `Kathmandu · ${now}`;
}

updateClock();
setInterval(updateClock, 30000);

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((item) => item.classList.remove("active"));
    chip.classList.add("active");
    topicInput.value = chip.dataset.topic;
  });
});

const projectRail = document.querySelector(".project-rail");
const projectPrev = document.querySelector(".project-prev");
const projectNext = document.querySelector(".project-next");

function projectStep() {
  const card = projectRail.querySelector(".project");
  return card ? card.getBoundingClientRect().width + 12 : 280;
}

function syncProjectNav() {
  const max = projectRail.scrollWidth - projectRail.clientWidth;
  projectPrev.disabled = projectRail.scrollLeft <= 2;
  projectNext.disabled = projectRail.scrollLeft >= max - 2;
}

function scrollProjects(direction) {
  projectRail.scrollBy({ left: direction * projectStep(), behavior: "smooth" });
}

projectPrev.addEventListener("click", () => scrollProjects(-1));
projectNext.addEventListener("click", () => scrollProjects(1));
projectRail.addEventListener("scroll", syncProjectNav, { passive: true });
window.addEventListener("resize", syncProjectNav);
syncProjectNav();

let wheelLock = false;

projectRail.addEventListener("wheel", (event) => {
  if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
  const max = projectRail.scrollWidth - projectRail.clientWidth;
  const atStart = projectRail.scrollLeft <= 0 && event.deltaY < 0;
  const atEnd = projectRail.scrollLeft >= max - 1 && event.deltaY > 0;
  if (atStart || atEnd) return;
  event.preventDefault();
  if (wheelLock || Math.abs(event.deltaY) < 8) return;
  wheelLock = true;
  scrollProjects(event.deltaY > 0 ? 1 : -1);
  window.setTimeout(() => {
    wheelLock = false;
  }, 420);
}, { passive: false });

projectRail.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") {
    event.preventDefault();
    scrollProjects(1);
  }
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    scrollProjects(-1);
  }
});

let dragStartX = 0;
let dragStartScroll = 0;
let dragMoved = false;

projectRail.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  dragStartX = event.clientX;
  dragStartScroll = projectRail.scrollLeft;
  dragMoved = false;
  projectRail.classList.add("is-dragging");
  projectRail.setPointerCapture(event.pointerId);
});

projectRail.addEventListener("pointermove", (event) => {
  if (!projectRail.classList.contains("is-dragging")) return;
  const delta = event.clientX - dragStartX;
  if (Math.abs(delta) > 4) dragMoved = true;
  projectRail.scrollLeft = dragStartScroll - delta;
});

function endProjectDrag(event) {
  if (!projectRail.classList.contains("is-dragging")) return;
  projectRail.classList.remove("is-dragging");
  if (projectRail.hasPointerCapture(event.pointerId)) {
    projectRail.releasePointerCapture(event.pointerId);
  }
}

projectRail.addEventListener("pointerup", endProjectDrag);
projectRail.addEventListener("pointercancel", endProjectDrag);
projectRail.addEventListener("click", (event) => {
  if (!dragMoved) return;
  event.preventDefault();
  event.stopPropagation();
  dragMoved = false;
}, true);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const topic = data.get("topic") || "Just saying hi";
  const name = data.get("name");
  const email = data.get("email");
  const message = data.get("message");
  const subject = encodeURIComponent(`${topic} from ${name}`);
  const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`);
  window.location.href = `mailto:mahatsatish@gmail.com?subject=${subject}&body=${body}`;
});
