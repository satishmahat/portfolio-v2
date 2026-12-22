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
