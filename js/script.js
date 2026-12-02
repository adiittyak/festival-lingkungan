// Data kegiatan dan kredensial berikut hanya untuk simulasi pembelajaran.
const STORAGE_KEYS = {
  registrations: "festivalLingkunganRegistrations",
  session: "festivalLingkunganSession"
};

const DEMO_ACCOUNT = {
  email: "peserta@festival.test",
  password: "festival123"
};

const registrationForm = document.querySelector("#registrationForm");
const registrationMessage = document.querySelector("#registrationMessage");
const registrationTable = document.querySelector("#registrationTable");
const selectedCount = document.querySelector("#selectedCount");
const activityCheckboxes = [...document.querySelectorAll('input[name="activities"]')];
const loginDialog = document.querySelector("#loginDialog");
const loginForm = document.querySelector("#loginForm");
const loginMessage = document.querySelector("#loginMessage");
const participantSection = document.querySelector("#peserta");

function getRegistrations() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.registrations)) || [];
  } catch (error) {
    console.error("Data pendaftaran tidak dapat dibaca:", error);
    return [];
  }
}

function saveRegistrations(registrations) {
  localStorage.setItem(STORAGE_KEYS.registrations, JSON.stringify(registrations));
}

function updateSelectedCount() {
  const total = activityCheckboxes.filter((checkbox) => checkbox.checked).length;
  selectedCount.textContent = `${total} kegiatan`;
}

function showMessage(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle("error", isError);
}

function renderRegistrationTable() {
  const registrations = getRegistrations();
  registrationTable.innerHTML = "";

  if (registrations.length === 0) {
    registrationTable.innerHTML = '<tr><td colspan="4" class="empty-state">Belum ada pendaftaran.</td></tr>';
    return;
  }

  registrations.forEach((registration, index) => {
    const row = document.createElement("tr");
    const values = [
      String(index + 1),
      registration.name,
      registration.email,
      registration.activities.join(", ")
    ];

    values.forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });
    registrationTable.appendChild(row);
  });
}

function createRegistration(formData) {
  const registrations = getRegistrations();
  const registration = {
    id: Date.now(),
    name: String(formData.get("fullName")).trim(),
    email: String(formData.get("email")).trim().toLowerCase(),
    phone: String(formData.get("phone")).trim(),
    institution: String(formData.get("institution")).trim() || "Tidak diisi",
    activities: formData.getAll("activities"),
    createdAt: new Date().toLocaleString("id-ID")
  };

  registrations.push(registration);
  saveRegistrations(registrations);
  return registration;
}

function getCurrentSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.session));
  } catch (error) {
    return null;
  }
}

function renderParticipantPage() {
  const session = getCurrentSession();
  if (!session || !session.token) {
    participantSection.hidden = true;
    return;
  }

  const registrations = getRegistrations();
  const ownRegistration = registrations.find((item) => item.email === session.email);
  document.querySelector("#welcomeText").textContent = `Selamat datang, ${session.name}.`;
  const dataContainer = document.querySelector("#participantData");

  if (!ownRegistration) {
    dataContainer.textContent = "Belum ada data pendaftaran dengan email akun ini. Silakan lakukan pendaftaran menggunakan email peserta demo.";
  } else {
    dataContainer.innerHTML = "";
    const details = [
      ["Nama", ownRegistration.name],
      ["Email", ownRegistration.email],
      ["Nomor telepon", ownRegistration.phone],
      ["Asal instansi", ownRegistration.institution],
      ["Kegiatan dipilih", ownRegistration.activities.join(", ")],
      ["Waktu pendaftaran", ownRegistration.createdAt]
    ];

    details.forEach(([label, value]) => {
      const paragraph = document.createElement("p");
      const strong = document.createElement("strong");
      strong.textContent = `${label}: `;
      paragraph.append(strong, document.createTextNode(value));
      dataContainer.appendChild(paragraph);
    });
  }
  participantSection.hidden = false;
}

async function simulateLogin(email, password) {
  // Jeda ini menirukan permintaan ke server; tidak ada server sungguhan.
  await new Promise((resolve) => setTimeout(resolve, 600));

  if (email !== DEMO_ACCOUNT.email || password !== DEMO_ACCOUNT.password) {
    throw new Error("Email atau kata sandi demo tidak sesuai.");
  }

  return {
    email: DEMO_ACCOUNT.email,
    name: "Peserta Demo",
    token: `dummy-${Date.now()}`
  };
}

activityCheckboxes.forEach((checkbox) => {
  checkbox.addEventListener("change", updateSelectedCount);
});

registrationForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!registrationForm.reportValidity()) return;

  const selectedActivities = activityCheckboxes.filter((checkbox) => checkbox.checked);
  if (selectedActivities.length === 0) {
    showMessage(registrationMessage, "Pilih minimal satu kegiatan sebelum mengirim pendaftaran.", true);
    document.querySelector("#activityHint").textContent = "Minimal satu kegiatan wajib dipilih.";
    return;
  }

  const formData = new FormData(registrationForm);
  const newRegistration = createRegistration(formData);
  showMessage(registrationMessage, `Pendaftaran atas nama ${newRegistration.name} berhasil disimpan.`);
  registrationForm.reset();
  updateSelectedCount();
  renderRegistrationTable();
  renderParticipantPage();
});

document.querySelector("#openLogin").addEventListener("click", () => {
  loginMessage.textContent = "";
  loginDialog.showModal();
});
document.querySelector("#closeLogin").addEventListener("click", () => loginDialog.close());

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!loginForm.reportValidity()) return;

  const email = document.querySelector("#loginEmail").value.trim().toLowerCase();
  const password = document.querySelector("#loginPassword").value;
  const submitButton = document.querySelector("#loginSubmit");
  submitButton.disabled = true;
  submitButton.textContent = "Memeriksa...";
  showMessage(loginMessage, "");

  try {
    const session = await simulateLogin(email, password);
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
    loginForm.reset();
    loginDialog.close();
    renderParticipantPage();
    document.querySelector("#peserta").scrollIntoView({ behavior: "smooth" });
  } catch (error) {
    showMessage(loginMessage, error.message, true);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Login";
  }
});

document.querySelector("#logoutButton").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEYS.session);
  participantSection.hidden = true;
  document.querySelector("#openLogin").focus();
});

const menuToggle = document.querySelector("#menuToggle");
const mainNav = document.querySelector("#mainNav");
menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Tampilkan data dan sesi yang tersimpan saat halaman dibuka kembali.
updateSelectedCount();
renderRegistrationTable();
renderParticipantPage();
