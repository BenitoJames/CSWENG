// Header: solid background once the page scrolls
const topbar = document.querySelector(".topbar");
const onScroll = () => topbar.classList.toggle("scrolled", window.scrollY > 20);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Mobile menu
const toggle = document.querySelector(".menu-toggle");
const setMenu = (open) => {
  document.body.classList.toggle("menu-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
};
toggle.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
document.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

// Logo always returns to the top of the page
document.querySelectorAll(".brand").forEach((a) => a.addEventListener("click", (e) => {
  e.preventDefault();
  setMenu(false);
  window.scrollTo({ top: 0, behavior: "smooth" });
  history.replaceState(null, "", location.pathname + location.search);
}));

// Arched photos: only swap in the photo once it actually loads,
// so a missing file keeps the branded fallback instead of a blank box.
document.querySelectorAll(".arch[data-img]").forEach((el) => {
  const img = new Image();
  img.onload = () => {
    // img.src is absolute, so the url() doesn't resolve against /css
    el.style.setProperty("--img", `url("${img.src}")`);
    el.classList.add("has-img");
  };
  img.src = el.dataset.img;
});

// Reveal sections as they scroll into view
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("in"));
}

// Service gallery images: display photos directly when they load;
// show the filename placeholder only when a photo is missing.
document.querySelectorAll(".gallery-photo").forEach((card) => {
  const img = card.querySelector("img");
  if (!img) return;
  const showPhoto = () => {
    card.classList.add("has-image");
    card.classList.remove("image-missing");
  };
  const showPlaceholder = () => {
    card.classList.remove("has-image");
    card.classList.add("image-missing");
  };
  img.addEventListener("load", showPhoto);
  img.addEventListener("error", showPlaceholder);
  if (img.complete) {
    if (img.naturalWidth > 0) showPhoto();
    else showPlaceholder();
  }
});

// Product showcase photos: use the same load/error handling as service photos.
document.querySelectorAll("[data-product-photo]").forEach((card) => {
  const img = card.querySelector("img");
  if (!img) return;
  const showPhoto = () => {
    card.classList.add("has-image");
    card.classList.remove("image-missing");
  };
  const showPlaceholder = () => {
    card.classList.remove("has-image");
    card.classList.add("image-missing");
  };
  img.addEventListener("load", showPhoto);
  img.addEventListener("error", showPlaceholder);
  if (img.complete) {
    if (img.naturalWidth > 0) showPhoto();
    else showPlaceholder();
  }
});

// Service menu tabs
const tabs = document.querySelectorAll(".menu-tab");
const selectTab = (tab) => {
  tabs.forEach((t) => {
    const active = t === tab;
    t.setAttribute("aria-selected", String(active));
    t.tabIndex = active ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !active;
  });
};
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    selectTab(next);
    next.focus();
  });
});

// Facebook Page Plugin responsive width sync
const fbWrap = document.getElementById("fb-embed-wrap");
const fbIframe = document.getElementById("fb-page-iframe");
if (fbWrap && fbIframe) {
  const syncFbWidth = () => {
    const w = Math.max(280, Math.min(500, Math.floor(fbWrap.clientWidth)));
    const pageUrl = encodeURIComponent("https://www.facebook.com/profile.php?id=61550748301155");
    const nextSrc = `https://www.facebook.com/plugins/page.php?href=${pageUrl}&tabs=timeline&width=${w}&height=460&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true`;
    if (fbIframe.getAttribute("data-w") !== String(w)) {
      fbIframe.setAttribute("data-w", String(w));
      fbIframe.width = String(w);
      fbIframe.src = nextSrc;
    }
  };
  window.addEventListener("load", syncFbWidth, { once: true });
  syncFbWidth();
}

const MESSENGER_URL = "https://m.me/61550748301155";

const form = document.getElementById("booking-form");
const sent = document.getElementById("booking-sent");
const statusEl = document.getElementById("booking-status");
const preview = document.getElementById("booking-preview");
const phoneInput = document.getElementById("phone");
// ---------- Day and time pickers ----------
// The visible boxes (#date-display, #time-display) open themed pickers; the
// hidden #date / #time inputs hold the values that go into the message.
const dateInput = document.getElementById("date");
const dateDisplay = document.getElementById("date-display");
const datePop = document.getElementById("date-picker");
const timeInput = document.getElementById("time");
const timeDisplay = document.getElementById("time-display");
const timePop = document.getElementById("time-picker");

// Opening hours: closed on Mondays; appointment start times every 30 minutes
const CLOSED_DAY = 1; // 0 = Sunday, 1 = Monday
const FIRST_SLOT = 9 * 60;       // 9:00 AM, in minutes after midnight
const LAST_SLOT = 17 * 60 + 30;  // 5:30 PM, the last start time before closing
const SLOT_STEP = 30;

// Use the visitor's local date: toISOString() is UTC, which is still
// "yesterday" in the Philippines until 8 AM
const localISODate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parseISODate = (value) => {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const startOfToday = () => {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return t;
};
const slotValue = (mins) => `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

let viewMonth = null; // first day of the month the calendar is showing

const pickers = [
  // Reopening starts from the chosen day's month (or this month), not wherever it was left
  { display: dateDisplay, pop: datePop, render: () => { viewMonth = null; renderCalendar(); } },
  { display: timeDisplay, pop: timePop, render: () => renderTimes() }
];

const closePickers = () => {
  pickers.forEach(({ display, pop }) => {
    pop.hidden = true;
    display.setAttribute("aria-expanded", "false");
  });
};

const openPicker = (picker, byKeyboard) => {
  closePickers();
  picker.render();
  picker.pop.hidden = false;
  picker.display.setAttribute("aria-expanded", "true");
  if (byKeyboard) {
    const target = picker.pop.querySelector(".is-selected:not(:disabled)") ||
      picker.pop.querySelector(".cal-day:not(:disabled), .time-slot:not(:disabled)");
    if (target) target.focus();
  }
};

const renderCalendar = () => {
  const today = startOfToday();
  const selected = dateInput.value ? parseISODate(dateInput.value) : null;
  if (!viewMonth) {
    const base = selected || today;
    viewMonth = new Date(base.getFullYear(), base.getMonth(), 1);
  }
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const atThisMonth = year === today.getFullYear() && month === today.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let cells = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]
    .map((d) => `<span class="cal-dow" aria-hidden="true">${d}</span>`).join("");
  cells += "<span></span>".repeat(viewMonth.getDay());
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const iso = localISODate(date);
    const closed = date.getDay() === CLOSED_DAY;
    const past = date < today;
    const classes = ["cal-day",
      closed ? "is-closed" : "",
      iso === localISODate(today) ? "is-today" : "",
      selected && iso === dateInput.value ? "is-selected" : ""].filter(Boolean).join(" ");
    const label = formatDay(iso) + (closed ? ", closed" : "");
    cells += `<button type="button" class="${classes}" data-date="${iso}" aria-label="${label}"${closed || past ? " disabled" : ""}>${day}</button>`;
  }

  datePop.innerHTML = `
    <div class="cal-head">
      <button type="button" class="cal-nav" data-step="-1" aria-label="Previous month"${atThisMonth ? " disabled" : ""}>&#8249;</button>
      <span class="cal-title">${viewMonth.toLocaleDateString("en-PH", { month: "long", year: "numeric" })}</span>
      <button type="button" class="cal-nav" data-step="1" aria-label="Next month">&#8250;</button>
    </div>
    <div class="cal-grid">${cells}</div>
    <p class="picker-note">Open Tuesday to Sunday. Closed on Mondays.</p>`;
};

const renderTimes = () => {
  const now = new Date();
  const isToday = dateInput.value === localISODate(now);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  let slots = "";
  let available = 0;
  for (let mins = FIRST_SLOT; mins <= LAST_SLOT; mins += SLOT_STEP) {
    const value = slotValue(mins);
    const gone = isToday && mins <= nowMins;
    if (!gone) available++;
    const classes = "time-slot" + (value === timeInput.value ? " is-selected" : "");
    slots += `<button type="button" class="${classes}" data-time="${value}"${gone ? " disabled" : ""}>${formatTime(value)}</button>`;
  }
  const note = !dateInput.value
    ? "Times shown are for any open day."
    : available
      ? `Times for ${formatDay(dateInput.value)}.`
      : "No more times today. Please choose another day.";
  timePop.innerHTML = `<div class="time-grid">${slots}</div><p class="picker-note">${note}</p>`;
};

const chooseDate = (iso) => {
  dateInput.value = iso;
  // Short form fits the narrow box on desktop; the message still uses the full date
  dateDisplay.value = parseISODate(iso).toLocaleDateString("en-PH", {
    weekday: "short", month: "short", day: "numeric", year: "numeric"
  });
  // A time chosen earlier may have already passed if the new day is today
  if (timeInput.value && iso === localISODate(new Date())) {
    const [h, m] = timeInput.value.split(":").map(Number);
    const now = new Date();
    if (h * 60 + m <= now.getHours() * 60 + now.getMinutes()) {
      timeInput.value = "";
      timeDisplay.value = "";
    }
  }
  closePickers();
  dateDisplay.focus();
};

const chooseTime = (value) => {
  timeInput.value = value;
  timeDisplay.value = formatTime(value);
  closePickers();
  timeDisplay.focus();
};

datePop.addEventListener("click", (e) => {
  const nav = e.target.closest(".cal-nav");
  if (nav && !nav.disabled) {
    viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + Number(nav.dataset.step), 1);
    renderCalendar();
    return;
  }
  const day = e.target.closest(".cal-day");
  if (day && !day.disabled) chooseDate(day.dataset.date);
});

timePop.addEventListener("click", (e) => {
  const slot = e.target.closest(".time-slot");
  if (slot && !slot.disabled) chooseTime(slot.dataset.time);
});

pickers.forEach((picker) => {
  const { display, pop } = picker;
  display.addEventListener("click", () => {
    if (pop.hidden) openPicker(picker, false);
  });
  // The boxes are filled only by the pickers, never by typing
  display.addEventListener("keydown", (e) => {
    if (e.key === "Tab") return;
    if (e.key === "Escape") { closePickers(); return; }
    e.preventDefault();
    if (["Enter", " ", "ArrowDown"].includes(e.key)) openPicker(picker, true);
  });
  ["paste", "cut", "drop"].forEach((type) => display.addEventListener(type, (e) => e.preventDefault()));
  pop.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closePickers(); display.focus(); }
  });
});

// Close when clicking outside. composedPath() is recorded when the click
// starts, so it still works when the clicked button was redrawn (month arrows).
document.addEventListener("click", (e) => {
  const insidePicker = e.composedPath().some((el) => el.classList && el.classList.contains("picker"));
  if (!insidePicker) closePickers();
});

phoneInput.addEventListener("input", () => {
  const digits = phoneInput.value.replace(/[\s-]/g, "");
  const valid = /^(\+?63|0)9\d{9}$/.test(digits);
  phoneInput.setCustomValidity(valid || !digits ? "" : "Enter a valid mobile number, e.g. 0917 123 4567");
});

const formatDay = (value) => {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-PH", {
    weekday: "long", month: "long", day: "numeric", year: "numeric"
  });
};

const formatTime = (value) => {
  const [h, m] = value.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

const buildMessage = () => {
  const f = form.elements;
  return [
    `Customer Name: ${f.owner.value.trim()}`,
    `Mobile #: ${f.phone.value.trim()}`,
    `Pet Name: ${f.pet.value.trim()}`,
    `Breed: ${f.breed.value.trim()}`,
    `Preferred Day: ${formatDay(f.date.value)}`,
    `Preferred Time: ${formatTime(f.time.value)}`
  ].join("\n");
};

const copyText = (text) => {
  const area = document.createElement("textarea");
  area.value = text;
  area.style.position = "fixed";
  area.style.top = "0";
  area.style.left = "0";
  area.style.width = "1px";
  area.style.height = "1px";
  area.style.opacity = "0";
  area.style.fontSize = "16px";
  document.body.appendChild(area);
  area.focus({ preventScroll: true });
  area.select();
  area.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand("copy"); } catch { ok = false; }
  area.remove();
  if (ok) return Promise.resolve(true);
  if (!navigator.clipboard) return Promise.resolve(false);
  return navigator.clipboard.writeText(text).then(() => true, () => false);
};

const selectPreview = () => {
  const range = document.createRange();
  range.selectNodeContents(preview);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
};

const showStatus = (ok, opened) => {
  statusEl.textContent = ok
    ? (opened
      ? "Copied! Messenger is opening. Paste your details into the chat and press send."
      : "Copied! Tap Open Messenger, paste into the chat, and press send.")
    : "We couldn\u2019t copy automatically. The details below are selected: copy them (Ctrl+C, or press and hold on a phone), then paste them into Messenger.";
  if (!ok) selectPreview();
};

const copyAndReport = () => {
  copyText(preview.textContent).then((ok) => showStatus(ok, false));
};

form.addEventListener("submit", (e) => {
  e.preventDefault();
  closePickers();
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }
  preview.textContent = buildMessage();
  form.hidden = true;
  sent.hidden = false;
  const copying = copyText(preview.textContent);
  const tab = window.open(MESSENGER_URL, "_blank");
  if (tab) tab.opener = null;
  copying.then((ok) => showStatus(ok, Boolean(tab)));
  sent.scrollIntoView({ behavior: "smooth", block: "center" });
});

document.getElementById("open-messenger").addEventListener("click", () => {
  copyText(preview.textContent);
});

document.getElementById("copy-again").addEventListener("click", copyAndReport);

document.getElementById("edit-booking").addEventListener("click", () => {
  sent.hidden = true;
  form.hidden = false;
});

document.getElementById("year").textContent = new Date().getFullYear();
