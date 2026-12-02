// Monthly Expense Data Visualization - Live Expense Tracker
// This script is safe to load with the current HTML, even if the tracker section
// has not yet been added. Tracker features activate when the expected HTML IDs exist.

const categories = [
  "House Rent & Maint.",
  "Groceries, Milk & Veggies",
  "Swiggy & Dining Out",
  "Maid & Cook Salary",
  "Electricity, Gas & Water",
  "Wi-Fi & 5G Mobile",
  "Dresses, Shoes & Shopping",
  "Petrol, Metro & Cabs",
  "Car/Home Loan EMI",
  "Income & Property Taxes",
  "Doctor, Meds & Insur.",
  "Salon, Grooming & Gym",
  "Kids Fees & Parents Care",
  "Dhobi, Plumber & Repairs",
  "SIP & Wealth Savings"
];

const colors = [
  "#2e7d32", "#1565c0", "#f9a825", "#c62828",
  "#6a1b9a", "#00838f", "#ef6c00", "#546e7a",
  "#ad1457", "#283593", "#558b2f", "#6d4c41",
  "#00897b", "#5e35b1", "#3949ab"
];

let amounts = Array(categories.length).fill(0);
let expenseLog = [];

const getElement = (id) => document.getElementById(id);

// Activate only if the Live Expense Tracker HTML section exists.
const trackerInputs = getElement("trackerInputs");
const liveTotal = getElement("liveTotal");
const liveTop = getElement("liveTop");
const liveRange = getElement("liveRange");
const livePie = getElement("livePie");
const liveLegend = getElement("liveLegend");
const liveLegendTotal = getElement("liveLegendTotal");
const addForm = getElement("addForm");
const addCat = getElement("addCat");
const addAmt = getElement("addAmt");
const addNote = getElement("addNote");
const logBody = getElement("logBody");
const btnClear = getElement("btnClear");

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));
}

function formatRupees(value) {
  return "₹" + value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function updateTracker() {
  const total = amounts.reduce((sum, amount) => sum + amount, 0);

  if (liveTotal) liveTotal.textContent = formatRupees(total);

  if (liveTop) {
    const biggest = Math.max(...amounts);
    const index = amounts.indexOf(biggest);
    liveTop.textContent = total === 0 ? "—" : categories[index];
  }

  if (liveRange) {
    let range = "Below ₹50,000";
    if (total >= 50000 && total <= 100000) range = "₹50,000–₹1,00,000";
    else if (total > 100000) range = "Above ₹1,00,000";
    liveRange.textContent = range;
  }

  if (livePie) {
    let start = 0;
    const gradient = [];

    amounts.forEach((amount, index) => {
      if (amount > 0 && total > 0) {
        const percentage = (amount / total) * 100;
        gradient.push(`${colors[index]} ${start}% ${start + percentage}%`);
        start += percentage;
      }
    });

    livePie.style.background = total === 0
      ? "#eee"
      : `conic-gradient(${gradient.join(",")})`;
  }

  if (liveLegend) {
    liveLegend.innerHTML = "";
    amounts.forEach((amount, index) => {
      if (amount > 0 && total > 0) {
        const percentage = (amount / total) * 100;
        liveLegend.innerHTML += `
          <tr>
            <td>${escapeHTML(categories[index])}</td>
            <td>${formatRupees(amount)}</td>
            <td>${percentage.toFixed(1)}%</td>
          </tr>`;
      }
    });
  }

  if (liveLegendTotal) liveLegendTotal.textContent = formatRupees(total);
}

// Build tracker inputs and category dropdown only when their containers exist.
if (trackerInputs) {
  trackerInputs.innerHTML = "";
  categories.forEach((category, index) => {
    trackerInputs.innerHTML += `
      <div>
        <label for="expense${index}">${escapeHTML(category)}</label>
        <input type="number" min="0" step="0.01" id="expense${index}" placeholder="₹0">
      </div>`;
  });

  categories.forEach((category, index) => {
    const input = getElement(`expense${index}`);
    if (input) {
      input.addEventListener("input", function () {
        amounts[index] = Math.max(0, Number(this.value) || 0);
        updateTracker();
      });
    }
  });
}

if (addCat) {
  addCat.innerHTML = "";
  categories.forEach((category) => {
    addCat.innerHTML += `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`;
  });
}

if (addForm) {
  addForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const category = addCat ? addCat.value : "";
    const amount = addAmt ? Number(addAmt.value) : 0;
    const note = addNote ? addNote.value.trim() : "";

    if (!category || !Number.isFinite(amount) || amount <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    const index = categories.indexOf(category);
    if (index === -1) return;

    amounts[index] += amount;
    const input = getElement(`expense${index}`);
    if (input) input.value = amounts[index];

    expenseLog.push({ category, amount, note, time: new Date() });

    if (logBody) {
      logBody.innerHTML += `
        <tr>
          <td>${escapeHTML(new Date().toLocaleTimeString())}</td>
          <td>${escapeHTML(category)}</td>
          <td>${formatRupees(amount)}</td>
          <td>${escapeHTML(note)}</td>
        </tr>`;
    }

    updateTracker();
    this.reset();
  });
}

if (btnClear) {
  btnClear.addEventListener("click", function () {
    amounts = Array(categories.length).fill(0);
    expenseLog = [];

    categories.forEach((category, index) => {
      const input = getElement(`expense${index}`);
      if (input) input.value = "";
    });

    if (logBody) logBody.innerHTML = "";
    updateTracker();
  });
}

// Initial update; does nothing harmful if tracker elements are not present.
updateTracker();
