const loginView = document.querySelector("#loginView");
const dashboardView = document.querySelector("#dashboardView");
const loginForm = document.querySelector("#loginForm");
const errorMessage = document.querySelector("#errorMessage");
const signInButton = document.querySelector("#signInButton");
const buttonText = document.querySelector("#buttonText");
const passwordInput = document.querySelector("#password");
const passwordToggle = document.querySelector("#passwordToggle");
const passwordToggleIcon = document.querySelector("#passwordToggleIcon");
const logoutButton = document.querySelector("#logoutButton");
const menuButtons = document.querySelectorAll(".menu-button");
const dashboardPages = document.querySelectorAll(".dashboard-page");

const studentName = document.querySelector("#studentName");
const studentRoll = document.querySelector("#studentRoll");
const chipName = document.querySelector("#chipName");
const chipDepartment = document.querySelector("#chipDepartment");
const initials = document.querySelector("#initials");
const detailName = document.querySelector("#detailName");
const detailRoll = document.querySelector("#detailRoll");
const detailDepartment = document.querySelector("#detailDepartment");
const attendanceTable = document.querySelector("#attendanceTable");
const overallAttendance = document.querySelector("#overallAttendance");
const subjectFilter = document.querySelector("#subjectFilter");
const pieChart = document.querySelector("#pieChart");
const presentPercent = document.querySelector("#presentPercent");
const absentPercent = document.querySelector("#absentPercent");
const totalAbsents = document.querySelector("#totalAbsents");
const absenceList = document.querySelector("#absenceList");

const students = [
  {
    id: 1,
    name: "Rahul Kumar",
    rollNumber: "22A91A0501",
    department: "CSE",
    year: "3rd Year",
    semester: "5th Semester",
    attendance: "89%",
    cgpa: 8.4,
    email: "rahul.kumar@student.edu",
    phone: "9876543210",
    status: "Active",
  },
  {
    id: 2,
    name: "Sneha Reddy",
    rollNumber: "22A91A0502",
    department: "ECE",
    year: "3rd Year",
    semester: "5th Semester",
    attendance: "92%",
    cgpa: 8.9,
    email: "sneha.reddy@student.edu",
    phone: "9876543211",
    status: "Active",
  },
  {
    id: 3,
    name: "Arjun Patel",
    rollNumber: "22A91A0503",
    department: "MECH",
    year: "2nd Year",
    semester: "3rd Semester",
    attendance: "78%",
    cgpa: 7.5,
    email: "arjun.patel@student.edu",
    phone: "9876543212",
    status: "Active",
  },
  {
    id: 4,
    name: "Priya Sharma",
    rollNumber: "22A91A0504",
    department: "IT",
    year: "4th Year",
    semester: "7th Semester",
    attendance: "95%",
    cgpa: 9.1,
    email: "priya.sharma@student.edu",
    phone: "9876543213",
    status: "Active",
  },
  {
    id: 5,
    name: "Kiran Varma",
    rollNumber: "22A91A0505",
    department: "CIVIL",
    year: "1st Year",
    semester: "1st Semester",
    attendance: "85%",
    cgpa: 7.9,
    email: "kiran.varma@student.edu",
    phone: "9876543214",
    status: "Active",
  },
];

let subjects = [];
let selectedSubjectNames = new Set();

const API_ORIGIN = location.port === "5173" ? location.origin : "http://127.0.0.1:5173";

function formatRollNumber(value) {
  return value.trim().toUpperCase();
}

function findStudent(rollNumber) {
  return students.find((student) => student.rollNumber === rollNumber);
}

function createMitsStudent(rollNumber, loginData = {}) {
  return {
    id: Date.now(),
    name: loginData.name || loginData.studentName || "MITS Student",
    rollNumber,
    department: loginData.department || "CSE",
    year: loginData.year || "Current Year",
    semester: loginData.semester || "Current Semester",
    attendance: loginData.attendance || "0%",
    cgpa: loginData.cgpa || "-",
    email: loginData.email || "",
    phone: loginData.phone || "",
    status: "Active",
  };
}

async function loginWithMits(rollNumber, password) {
  const response = await fetch(`${API_ORIGIN}/api/mits-login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ rollNumber, password }),
  });

  const data = await response.json().catch(() => ({
    message: "Unexpected response from the login server.",
  }));

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "Could not sign in with those credentials.");
  }

  return data;
}

function buildSubjects(student) {
  const overall = Number.parseInt(student.attendance, 10);
  const subjectNames = {
    CSE: ["Data Structures", "Database Systems", "Operating Systems", "Web Technology", "Computer Networks"],
    ECE: ["Digital Electronics", "Signals and Systems", "Microprocessors", "Control Systems", "Communication Systems"],
    MECH: ["Thermodynamics", "Fluid Mechanics", "Machine Design", "Manufacturing", "Engineering Mechanics"],
    IT: ["Web Technology", "Cloud Computing", "Data Mining", "Software Engineering", "Cyber Security"],
    CIVIL: ["Surveying", "Structural Analysis", "Concrete Technology", "Geotechnical Engineering", "Transportation"],
  };
  const names = subjectNames[student.department] || subjectNames.CSE;
  const attendance = Number.isNaN(overall) ? 0 : overall;

  return names.map((name, index) => {
    const total = 40 - (index % 2) * 2;
    const subjectPercent = Math.max(0, Math.min(98, attendance + (index - 2) * 2));
    const present = Math.round((subjectPercent / 100) * total);
    const absentCount = total - present;
    const absentDates = ["08 Jan 2026", "22 Jan 2026", "05 Feb 2026", "19 Feb 2026", "12 Mar 2026", "26 Mar 2026"]
      .slice(index, index + absentCount);

    return {
      name,
      total,
      present,
      absentDates,
    };
  });
}

function getSubjectPercent(subject) {
  return Math.round((subject.present / subject.total) * 100);
}

function getTotals(subjectList = subjects) {
  const totalClasses = subjectList.reduce((sum, subject) => sum + subject.total, 0);
  const totalPresent = subjectList.reduce((sum, subject) => sum + subject.present, 0);
  const absents = totalClasses - totalPresent;
  const present = totalClasses ? Math.round((totalPresent / totalClasses) * 100) : 0;

  return {
    totalClasses,
    totalPresent,
    absents,
    present,
    absent: 100 - present,
  };
}

function getSelectedSubjects() {
  return subjects.filter((subject) => selectedSubjectNames.has(subject.name));
}

function renderSelectedOverall() {
  const selectedSubjects = getSelectedSubjects();
  const totals = getTotals(selectedSubjects);

  overallAttendance.textContent = selectedSubjects.length
    ? `${totals.present}% overall`
    : "Select subject";
}

function renderSubjectFilter() {
  subjectFilter.innerHTML = subjects
    .map((subject) => {
      const inputId = `subject-${subject.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

      return `
        <label class="subject-choice" for="${inputId}">
          <input id="${inputId}" type="checkbox" value="${subject.name}" checked />
          <span>${subject.name}</span>
        </label>
      `;
    })
    .join("");
}

function renderAttendanceTable() {
  attendanceTable.innerHTML = subjects
    .map((subject) => {
      const absent = subject.total - subject.present;
      const percent = getSubjectPercent(subject);

      return `
        <div class="attendance-row">
          <div>
            <strong>${subject.name}</strong>
            <span>${subject.present}/${subject.total} classes attended</span>
          </div>
          <div class="attendance-score">
            <strong>${percent}%</strong>
            <small>${absent} absent</small>
          </div>
          <progress value="${percent}" max="100"></progress>
        </div>
      `;
    })
    .join("");
}

function renderAnalysis() {
  const totals = getTotals();

  pieChart.style.setProperty("--present-slice", `${totals.present}%`);
  presentPercent.textContent = `${totals.present}%`;
  absentPercent.textContent = `${totals.absent}% absent`;
  totalAbsents.textContent = totals.absents;
}

function renderAbsences() {
  absenceList.innerHTML = subjects
    .map((subject, index) => {
      const absent = subject.total - subject.present;
      const dates = subject.absentDates.map((date) => `<li>${date}</li>`).join("");

      return `
        <article class="absence-item">
          <button class="absence-toggle" type="button" aria-expanded="false" data-index="${index}">
            <span>${subject.name}</span>
            <strong>${absent} absents</strong>
          </button>
          <ul class="date-list" hidden>${dates}</ul>
        </article>
      `;
    })
    .join("");
}

function setLoading(isLoading) {
  signInButton.disabled = isLoading;
  signInButton.classList.toggle("is-loading", isLoading);
  buttonText.textContent = isLoading ? "Signing in..." : "Sign in";
}

function showMessage(message, tone = "error") {
  errorMessage.textContent = message;
  errorMessage.dataset.tone = tone;
}

function showDashboard(student) {
  subjects = buildSubjects(student);
  selectedSubjectNames = new Set(subjects.map((subject) => subject.name));

  studentName.textContent = student.name;
  studentRoll.textContent = student.rollNumber;
  chipName.textContent = student.name;
  chipDepartment.textContent = student.department;
  initials.textContent = student.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
  detailName.textContent = student.name;
  detailRoll.textContent = student.rollNumber;
  detailDepartment.textContent = student.department;

  renderSubjectFilter();
  renderAttendanceTable();
  renderSelectedOverall();
  renderAnalysis();
  renderAbsences();

  loginView.classList.add("hidden");
  dashboardView.classList.remove("hidden");
}

passwordToggle.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";

  passwordInput.type = isHidden ? "text" : "password";
  passwordToggle.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  passwordToggle.setAttribute("aria-pressed", String(isHidden));
  passwordToggleIcon.textContent = isHidden ? "\u2715" : "\u{1F441}";
  passwordInput.focus();
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(loginForm);
  const rollNumber = formatRollNumber(formData.get("rollNumber") || "");
  const password = String(formData.get("password") || "");

  if (!/^[A-Z0-9-]{4,15}$/.test(rollNumber)) {
    showMessage("Enter a valid roll number.");
    return;
  }

  if (password.length < 4) {
    showMessage("Password must contain at least 4 characters.");
    return;
  }

  setLoading(true);
  showMessage("Checking student details...", "info");

  const student = findStudent(rollNumber);

  if (student) {
    setLoading(false);
    showMessage("");
    showDashboard(student);
    return;
  }

  try {
    showMessage("Signing in to MITS IMS...", "info");
    const loginData = await loginWithMits(rollNumber, password);
    showMessage("");
    showDashboard(createMitsStudent(rollNumber, loginData));
  } catch (error) {
    showMessage(error.message);
  } finally {
    setLoading(false);
  }
});

menuButtons.forEach((button) => {
  button.addEventListener("click", () => {
    menuButtons.forEach((item) => item.classList.remove("active"));
    dashboardPages.forEach((page) => page.classList.remove("active-page"));

    button.classList.add("active");
    document.querySelector(`#${button.dataset.view}`).classList.add("active-page");
  });
});

subjectFilter.addEventListener("change", (event) => {
  const checkbox = event.target.closest("input[type='checkbox']");

  if (!checkbox) {
    return;
  }

  if (checkbox.checked) {
    selectedSubjectNames.add(checkbox.value);
  } else {
    selectedSubjectNames.delete(checkbox.value);
  }

  renderSelectedOverall();
});

absenceList.addEventListener("click", (event) => {
  const toggle = event.target.closest(".absence-toggle");

  if (!toggle) {
    return;
  }

  const dateList = toggle.nextElementSibling;
  const isOpen = toggle.getAttribute("aria-expanded") === "true";

  toggle.setAttribute("aria-expanded", String(!isOpen));
  dateList.hidden = isOpen;
});

logoutButton.addEventListener("click", () => {
  loginForm.reset();
  dashboardView.classList.add("hidden");
  loginView.classList.remove("hidden");
  document.querySelector("#rollNumber").focus();
});
