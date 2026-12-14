const STORAGE_KEY = "digital-time-capsules";

const form = document.getElementById("capsuleForm");
const titleInput = document.getElementById("title");
const messageInput = document.getElementById("message");
const imageInput = document.getElementById("imageInput");
const visibilityInput = document.getElementById("visibility");
const imagePreview = document.getElementById("imagePreview");
const capsulesList = document.getElementById("capsulesList");
const totalCount = document.getElementById("totalCount");
const lockedCount = document.getElementById("lockedCount");
const unlockedCount = document.getElementById("unlockedCount");

const openPickerBtn = document.getElementById("openPickerBtn");
const closePickerBtn = document.getElementById("closePickerBtn");
const cancelPickerBtn = document.getElementById("cancelPickerBtn");
const confirmPickerBtn = document.getElementById("confirmPickerBtn");
const prevMonthBtn = document.getElementById("prevMonthBtn");
const nextMonthBtn = document.getElementById("nextMonthBtn");
const monthLabel = document.getElementById("monthLabel");
const calendarDays = document.getElementById("calendarDays");
const timeSlots = document.getElementById("timeSlots");
const selectedTimeText = document.getElementById("selectedTimeText");
const selectedDateTimeText = document.getElementById("selectedDateTimeText");
const pickerModal = document.getElementById("pickerModal");
const unlockDateValue = document.getElementById("unlockDateValue");
const unlockTimeValue = document.getElementById("unlockTimeValue");

function loadCapsules() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

let capsules = loadCapsules();

let selectedDateTime = getDefaultSelectedDateTime();
let calendarMonth = new Date(selectedDateTime.getFullYear(), selectedDateTime.getMonth(), 1);

function getDefaultSelectedDateTime() {
  const now = new Date();
  const nextHour = new Date(now);
  nextHour.setMinutes(0);
  nextHour.setSeconds(0);
  nextHour.setMilliseconds(0);
  nextHour.setHours(nextHour.getHours() + 1);
  return nextHour;
}

function saveCapsules() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(capsules));
    return true;
  } catch {
    alert("Storage limit exceeded. Try a smaller image or delete old capsules.");
    return false;
  }
}

function formatLocalDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isSafeImageDataUrl(value) {
  return typeof value === "string" && /^data:image\/(png|jpeg|jpg|gif|webp|avif);base64,/i.test(value);
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDate(value) {
  return new Date(value).toLocaleString("en", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function isUnlocked(unlockDate) {
  return new Date(unlockDate) <= new Date();
}

function getCountdownText(unlockDate) {
  const difference = new Date(unlockDate) - new Date();

  if (difference <= 0) {
    return "Unlocked";
  }

  const days = Math.floor(difference / (1000 * 60 * 60 * 24));
  const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((difference / (1000 * 60)) % 60);
  const seconds = Math.floor((difference / 1000) % 60);

  return `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to read image."));
    reader.readAsDataURL(file);
  });
}

function previewSelectedImage(file) {
  if (!file) {
    imagePreview.src = "";
    imagePreview.style.display = "none";
    return;
  }

  readFileAsDataURL(file)
    .then((dataUrl) => {
      imagePreview.src = dataUrl;
      imagePreview.style.display = "block";
    })
    .catch(() => {
      imagePreview.src = "";
      imagePreview.style.display = "none";
    });
}

function updateHiddenInputs() {
  if (selectedDateTime) {
    unlockDateValue.value = formatLocalDateValue(selectedDateTime);
    unlockTimeValue.value = selectedDateTime.toTimeString().slice(0, 5);
  } else {
    unlockDateValue.value = "";
    unlockTimeValue.value = "";
  }
}

function restoreSelectionFromHiddenInputs() {
  if (unlockDateValue.value && unlockTimeValue.value) {
    const parsed = new Date(`${unlockDateValue.value}T${unlockTimeValue.value}`);
    if (!Number.isNaN(parsed.getTime())) {
      selectedDateTime = parsed;
      return;
    }
  }

  selectedDateTime = getDefaultSelectedDateTime();
}

function updatePickerDisplay() {
  selectedDateTimeText.textContent = `${selectedDateTime.toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  })} · ${selectedDateTime.toLocaleTimeString("en", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  })}`;

  selectedTimeText.textContent = selectedDateTime.toLocaleTimeString("en", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });

  monthLabel.textContent = calendarMonth.toLocaleDateString("en", {
    month: "long",
    year: "numeric"
  });

  renderCalendar();
  renderTimeSlots();
  updateHiddenInputs();
}

function renderCalendar() {
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDay = firstDay.getDay();
  const totalDays = lastDay.getDate();

  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const days = [];

  for (let i = 0; i < startDay; i += 1) {
    days.push(null);
  }

  for (let day = 1; day <= totalDays; day += 1) {
    days.push(day);
  }

  calendarDays.innerHTML = "";

  days.forEach((day) => {
    if (day === null) {
      const emptyCell = document.createElement("div");
      emptyCell.className = "calendar-day empty";
      calendarDays.appendChild(emptyCell);
      return;
    }

    const button = document.createElement("button");
    button.type = "button";
    button.className = "calendar-day";

    const date = new Date(year, month, day);
    const isToday = date.toDateString() === today.toDateString();
    const isSelected = date.toDateString() === selectedDateTime.toDateString();
    const isPast = date < todayStart;

    if (isSelected) button.classList.add("selected");
    if (isPast) button.classList.add("disabled");
    if (isToday) button.classList.add("today");

    button.textContent = day;
    button.disabled = isPast;

    button.addEventListener("click", () => {
      selectedDateTime.setFullYear(year, month, day);
      updatePickerDisplay();
    });

    calendarDays.appendChild(button);
  });
}

function renderTimeSlots() {
  timeSlots.innerHTML = "";

  for (let hour = 0; hour < 24; hour += 1) {
    for (let minute = 0; minute < 60; minute += 30) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "time-slot";

      const label = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
      button.textContent = label;

      const isSelected =
        selectedDateTime.getHours() === hour && selectedDateTime.getMinutes() === minute;

      if (isSelected) button.classList.add("selected");

      button.addEventListener("click", () => {
        selectedDateTime.setHours(hour, minute, 0, 0);
        updatePickerDisplay();
      });

      timeSlots.appendChild(button);
    }
  }
}

function openPicker() {
  restoreSelectionFromHiddenInputs();
  calendarMonth = new Date(selectedDateTime.getFullYear(), selectedDateTime.getMonth(), 1);
  pickerModal.classList.add("open");
  pickerModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  updatePickerDisplay();
}

function closePicker() {
  if (pickerModal.contains(document.activeElement)) {
    openPickerBtn.focus();
  }
  pickerModal.classList.remove("open");
  pickerModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

function resetPickerSelection() {
  selectedDateTime = getDefaultSelectedDateTime();
  calendarMonth = new Date(selectedDateTime.getFullYear(), selectedDateTime.getMonth(), 1);
  updatePickerDisplay();
}

imageInput.addEventListener("change", (event) => {
  previewSelectedImage(event.target.files[0]);
});

openPickerBtn.addEventListener("click", openPicker);
closePickerBtn.addEventListener("click", closePicker);
cancelPickerBtn.addEventListener("click", closePicker);

confirmPickerBtn.addEventListener("click", () => {
  updateHiddenInputs();
  closePicker();
});

prevMonthBtn.addEventListener("click", () => {
  calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1);
  updatePickerDisplay();
});

nextMonthBtn.addEventListener("click", () => {
  calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1);
  updatePickerDisplay();
});

pickerModal.addEventListener("click", (event) => {
  if (event.target === pickerModal) {
    closePicker();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && pickerModal.classList.contains("open")) {
    closePicker();
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const message = messageInput.value.trim();
  const selectedDateValue = unlockDateValue.value;
  const selectedTimeValue = unlockTimeValue.value;
  const visibility = visibilityInput.value;

  if (!title || !message || !selectedDateValue || !selectedTimeValue) {
    alert("Please choose a date and time for your capsule.");
    return;
  }

  const selectedDate = new Date(`${selectedDateValue}T${selectedTimeValue}`);

  if (Number.isNaN(selectedDate.getTime())) {
    alert("Please choose a valid date and time.");
    return;
  }

  if (selectedDate <= new Date()) {
    alert("Please choose a future date and time.");
    return;
  }

  let image = "";

  if (imageInput.files[0]) {
    image = await readFileAsDataURL(imageInput.files[0]);
  }

  const newCapsule = {
    id: Date.now(),
    title,
    message,
    unlockDate: selectedDate.toISOString(),
    visibility,
    image,
    createdAt: new Date().toISOString()
  };

  capsules.unshift(newCapsule);
  if (!saveCapsules()) {
    capsules.shift();
    return;
  }
  form.reset();
  resetPickerSelection();
  imagePreview.src = "";
  imagePreview.style.display = "none";
  render();
});

capsulesList.addEventListener("click", (event) => {
  if (event.target.classList.contains("delete-btn")) {
    const id = Number(event.target.dataset.id);
    capsules = capsules.filter((capsule) => capsule.id !== id);
    saveCapsules();
    render();
  }
});

function renderSummary() {
  totalCount.textContent = capsules.length;
  lockedCount.textContent = capsules.filter((capsule) => !isUnlocked(capsule.unlockDate)).length;
  unlockedCount.textContent = capsules.filter((capsule) => isUnlocked(capsule.unlockDate)).length;
}

function renderCapsules() {
  if (capsules.length === 0) {
    capsulesList.innerHTML = '<div class="empty">No capsules yet. Create one above.</div>';
    return;
  }

  capsulesList.innerHTML = "";

  capsules.forEach((capsule) => {
    const unlocked = isUnlocked(capsule.unlockDate);
    const safeImage = isSafeImageDataUrl(capsule.image) ? capsule.image : "";

    const mediaSection = safeImage
      ? unlocked
        ? `<img class="capsule-image" src="${safeImage}" alt="${escapeHtml(capsule.title)}" />`
        : `<div class="locked-placeholder">Image hidden until unlock</div>`
      : "";

    const contentSection = unlocked
      ? `<p class="message-body">${escapeHtml(capsule.message)}</p>`
      : `<div class="locked-placeholder">This memory is locked until ${formatDate(capsule.unlockDate)}.</div>`;

    const card = document.createElement("article");
    card.className = "capsule-card";
    card.dataset.unlocked = unlocked ? "1" : "0";
    card.innerHTML = `
      <div class="capsule-top">
        <div>
          <h3>${escapeHtml(capsule.title)}</h3>
          <p class="capsule-date">Created: ${formatDate(capsule.createdAt)}</p>
        </div>
        <span class="badge ${capsule.visibility.toLowerCase()}">${escapeHtml(capsule.visibility)}</span>
      </div>

      ${mediaSection}
      ${contentSection}

      <div class="unlock-box">
        <p class="unlock-text" data-unlock-date="${escapeHtml(capsule.unlockDate)}">${unlocked ? "Unlocked now" : getCountdownText(capsule.unlockDate)}</p>
        <button class="delete-btn" data-id="${capsule.id}">Delete</button>
      </div>
    `;

    capsulesList.appendChild(card);
  });
}

function render() {
  renderSummary();
  renderCapsules();
}

function tickCountdowns() {
  let stateChanged = false;

  capsulesList.querySelectorAll(".capsule-card").forEach((card) => {
    const unlockEl = card.querySelector(".unlock-text");
    if (!unlockEl) return;

    const unlockDate = unlockEl.dataset.unlockDate;
    const nowUnlocked = isUnlocked(unlockDate);
    if (nowUnlocked !== (card.dataset.unlocked === "1")) {
      stateChanged = true;
      return;
    }

    if (!nowUnlocked) {
      unlockEl.textContent = getCountdownText(unlockDate);
    }
  });

  if (stateChanged) {
    render();
  }
}

updatePickerDisplay();
render();

setInterval(() => {
  if (capsules.length > 0) {
    tickCountdowns();
  }
}, 1000);

setInterval(render, 1000);