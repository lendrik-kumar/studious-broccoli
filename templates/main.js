// Configuration
const API_BASE_URL = "/api";
const FEATURES = [
  "PM2.5",
  "PM10",
  "NO2",
  "CO",
  "O3",
  "SO2",
  "Temperature",
  "Humidity",
];

// Sample data for demonstration
const SAMPLE_DATA = {
  Good: {
    "PM2.5": 15,
    PM10: 30,
    NO2: 20,
    CO: 0.4,
    O3: 30,
    SO2: 10,
    Temperature: 25,
    Humidity: 50,
  },
  Satisfactory: {
    "PM2.5": 40,
    PM10: 70,
    NO2: 45,
    CO: 0.8,
    O3: 50,
    SO2: 20,
    Temperature: 30,
    Humidity: 60,
  },
  Moderate: {
    "PM2.5": 80,
    PM10: 120,
    NO2: 80,
    CO: 1.5,
    O3: 80,
    SO2: 40,
    Temperature: 35,
    Humidity: 70,
  },
  Poor: {
    "PM2.5": 150,
    PM10: 200,
    NO2: 150,
    CO: 2.5,
    O3: 120,
    SO2: 80,
    Temperature: 28,
    Humidity: 75,
  },
};

// Category information with detailed health data
const categoryInfo = {
  Good: {
    description:
      "Air quality is satisfactory and air pollution poses little or no risk.",
    advisory: "Ideal conditions for outdoor activities",
    affected: "No groups affected",
    recommendation: "Enjoy outdoor activities freely",
    emoji: "🟢",
  },
  Satisfactory: {
    description: "Air quality is acceptable for most people.",
    advisory: "Generally favorable air quality",
    affected: "Sensitive groups only",
    recommendation: "Light outdoor activities recommended",
    emoji: "🟡",
  },
  "Moderately Polluted": {
    description:
      "Air quality is moderate with some pollutants present. Members of sensitive groups may experience minor symptoms.",
    advisory: "Moderate levels of pollution",
    affected: "Children, elderly, asthmatics",
    recommendation: "Limit prolonged outdoor activities",
    emoji: "🟠",
  },
  Poor: {
    description:
      "Air quality is poor and may cause health issues. Outdoor activities should be reduced.",
    advisory: "Unhealthy for sensitive groups",
    affected: "All sensitive groups",
    recommendation: "Avoid outdoor activities",
    emoji: "🔴",
  },
  "Very Poor": {
    description:
      "Air quality is very poor and may cause serious health issues. Outdoor activities should be significantly reduced.",
    advisory: "Unhealthy for general population",
    affected: "Everyone should be cautious",
    recommendation: "Avoid all outdoor activities",
    emoji: "🟣",
  },
  Severe: {
    description:
      "Air quality is severe and a health alert may be issued. Everyone should avoid outdoor activities and stay indoors.",
    advisory: "Health alert - Hazardous",
    affected: "Everyone, especially vulnerable",
    recommendation: "Remain indoors with masks",
    emoji: "⚫",
  },
};

// DOM Elements
const form = document.getElementById("aqi-form");
const resultsSection = document.getElementById("results-section");
const errorBox = document.getElementById("error-box");
const loading = document.getElementById("loading");
const aqiValue = document.getElementById("aqi-value");
const categoryBadge = document.getElementById("category-badge");
const categoryDesc = document.getElementById("category-desc");
const healthAdvisory = document.getElementById("health-advisory");
const affectedGroup = document.getElementById("affected-group");
const recommendation = document.getElementById("recommendation");
const summaryGrid = document.getElementById("summary-grid");
const aqiDisplay = document.getElementById("aqi-display");

// Event Listeners
form.addEventListener("submit", handleSubmit);

// ==================== SCROLL FUNCTIONS ====================

function scrollToSection(sectionId) {
  const element = document.getElementById(sectionId);
  if (element) {
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// ==================== METRIC TOGGLE ====================

function toggleMetricDetail(element) {
  element.classList.toggle("expanded");
}

// ==================== SAMPLE DATA ====================

function fillSampleData() {
  const samples = Object.keys(SAMPLE_DATA);
  const randomSample = samples[Math.floor(Math.random() * samples.length)];
  const data = SAMPLE_DATA[randomSample];

  for (const [feature, value] of Object.entries(data)) {
    const input = form.querySelector(`input[name="${feature}"]`);
    if (input) {
      input.value = value;
    }
  }

  // Visual feedback
  showNotification(`Filled with ${randomSample} sample data! 📋`);
}

// ==================== NOTIFICATION ====================

function showNotification(message) {
  const notification = document.createElement("div");
  notification.textContent = message;
  notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--primary);
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        z-index: 1000;
        animation: slideInRight 0.4s ease;
    `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = "slideInLeft 0.4s ease";
    setTimeout(() => notification.remove(), 400);
  }, 3000);
}

// ==================== FORM SUBMISSION ====================

async function handleSubmit(e) {
  e.preventDefault();

  // Clear previous states
  hideError();
  resultsSection.classList.remove("show");
  loading.classList.add("show");

  try {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    // Validate input
    const isValid = validateInput(data);
    if (!isValid.valid) {
      throw new Error(isValid.message);
    }

    // Make API call
    const response = await fetchPrediction(data);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Prediction failed");
    }

    const result = await response.json();

    // Display results
    displayResults(result);
  } catch (error) {
    showError(error.message);
  } finally {
    loading.classList.remove("show");
  }
}

// ==================== INPUT VALIDATION ====================

function validateInput(data) {
  for (const feature of FEATURES) {
    const value = parseFloat(data[feature]);
    if (isNaN(value)) {
      return { valid: false, message: `Invalid value for ${feature}` };
    }

    if (value < 0) {
      return { valid: false, message: `${feature} cannot be negative` };
    }

    if (feature === "Humidity" && (value < 0 || value > 100)) {
      return { valid: false, message: "Humidity must be between 0 and 100%" };
    }
  }
  return { valid: true };
}

// ==================== API CALL ====================

async function fetchPrediction(data) {
  return fetch(`${API_BASE_URL}/predict`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}

// ==================== DISPLAY RESULTS ====================

function displayResults(result) {
  const { prediction, category, input } = result;

  // Animate AQI value
  animateValue(aqiValue, prediction);

  // Update category info
  const info = categoryInfo[category] || categoryInfo["Good"];
  categoryBadge.textContent = `${info.emoji} ${category}`;
  categoryDesc.textContent = info.description;
  healthAdvisory.textContent = info.advisory;
  affectedGroup.textContent = info.affected;
  recommendation.textContent = info.recommendation;

  // Update AQI display styling based on category
  updateAqiDisplay(category, prediction);

  // Display input summary
  displayInputSummary(input);

  // Show results section
  resultsSection.classList.add("show");

  // Smooth scroll to results
  setTimeout(() => {
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 300);

  // Show success notification
  showNotification("✅ Prediction completed successfully!");
}

// ==================== ANIMATE VALUE ====================

function animateValue(element, finalValue) {
  const startValue = 0;
  const duration = 1500;
  const startTime = Date.now();

  function update() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Easing function (ease-out cubic)
    const eased = 1 - Math.pow(1 - progress, 3);
    const currentValue = Math.floor(
      startValue + (finalValue - startValue) * eased,
    );

    element.textContent = currentValue;

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      element.textContent = Math.round(finalValue * 100) / 100;
    }
  }

  update();
}

// ==================== UPDATE AQI DISPLAY ====================

function updateAqiDisplay(category, prediction) {
  const categoryColors = {
    Good: { bg: "linear-gradient(135deg, #4caf50 0%, #45a049 100%)" },
    Satisfactory: { bg: "linear-gradient(135deg, #8bc34a 0%, #7cb342 100%)" },
    "Moderately Polluted": {
      bg: "linear-gradient(135deg, #ff9800 0%, #f57c00 100%)",
    },
    Poor: { bg: "linear-gradient(135deg, #f44336 0%, #d32f2f 100%)" },
    "Very Poor": { bg: "linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%)" },
    Severe: { bg: "linear-gradient(135deg, #673ab7 0%, #512da8 100%)" },
  };

  const colors = categoryColors[category] || categoryColors["Good"];
  aqiDisplay.style.background = colors.bg;

  // Add glow effect
  aqiDisplay.style.boxShadow = `0 0 40px ${colors.bg.match(/#[0-9a-f]{6}/i)?.[0]}40`;
}

// ==================== DISPLAY INPUT SUMMARY ====================

function displayInputSummary(input) {
  summaryGrid.innerHTML = "";

  const pollutants = ["PM2.5", "PM10", "NO2", "CO", "O3", "SO2"];
  const weather = ["Temperature", "Humidity"];

  // Pollutants
  pollutants.forEach((feature, index) => {
    const value = input[feature];
    const unit = feature === "CO" ? "mg/m³" : "μg/m³";
    const item = document.createElement("div");
    item.className = "summary-item";
    item.style.animationDelay = `${index * 0.1}s`;
    item.innerHTML = `
            <div class="summary-item-label">${feature}</div>
            <div class="summary-item-value">${value} ${unit}</div>
        `;
    summaryGrid.appendChild(item);
  });

  // Weather
  weather.forEach((feature, index) => {
    const value = input[feature];
    const unit = feature === "Temperature" ? "°C" : "%";
    const item = document.createElement("div");
    item.className = "summary-item";
    item.style.animationDelay = `${(pollutants.length + index) * 0.1}s`;
    item.innerHTML = `
            <div class="summary-item-label">${feature}</div>
            <div class="summary-item-value">${value} ${unit}</div>
        `;
    summaryGrid.appendChild(item);
  });
}

// ==================== ERROR HANDLING ====================

function showError(message) {
  errorBox.textContent = `❌ Error: ${message}`;
  errorBox.classList.add("show");
  resultsSection.classList.remove("show");
  showNotification(`Error: ${message}}`);
}

function hideError() {
  errorBox.classList.remove("show");
  errorBox.textContent = "";
}

// ==================== CLEAR FORM ====================

function clearForm() {
  form.reset();
  resultsSection.classList.remove("show");
  hideError();

  // Clear animations
  aqiValue.textContent = "-";
  categoryBadge.textContent = "-";
  categoryDesc.textContent = "-";

  showNotification("Form cleared ✨");
}

// ==================== CHARTS & VISUALIZATIONS ====================

let charts = {};

function initializeCharts() {
  console.log("🎨 Initializing charts...");
  
  // Feature Importance Chart
  const featureImportanceCtx = document.getElementById(
    "featureImportanceChart"
  );
  if (featureImportanceCtx) {
    try {
      charts.featureImportance = new Chart(featureImportanceCtx, {
        type: "bar",
        data: {
          labels: FEATURES,
          datasets: [
            {
              label: "Importance Score",
              data: [22, 18, 16, 14, 12, 10, 5, 3],
              backgroundColor: [
                "rgba(102, 126, 234, 1)",
                "rgba(240, 147, 251, 1)",
                "rgba(0, 212, 255, 1)",
                "rgba(76, 175, 80, 1)",
                "rgba(255, 193, 7, 1)",
                "rgba(255, 152, 0, 1)",
                "rgba(244, 67, 54, 1)",
                "rgba(156, 39, 176, 1)",
              ],
              borderRadius: 6,
              borderSkipped: false,
            },
          ],
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              display: false,
            },
          },
          scales: {
            x: {
              beginAtZero: true,
              max: 25,
              grid: {
                color: "rgba(255, 255, 255, 0.05)",
              },
              ticks: {
                color: "rgba(255, 255, 255, 0.7)",
              },
            },
            y: {
              ticks: {
                color: "rgba(255, 255, 255, 0.7)",
              },
            },
          },
        },
      });
      console.log("✓ Feature Importance chart created");
    } catch (e) {
      console.error("❌ Feature Importance chart error:", e);
    }
  } else {
    console.warn("⚠️ featureImportanceChart canvas not found");
  }

  // Model Performance Chart
  const performanceCtx = document.getElementById("performanceChart");
  if (performanceCtx) {
    try {
      charts.performance = new Chart(performanceCtx, {
        type: "radar",
        data: {
          labels: ["Precision", "Recall", "F1-Score", "Accuracy", "Stability"],
          datasets: [
            {
              label: "Model Performance",
              data: [98, 97, 97.5, 98.47, 96],
              borderColor: "rgb(102, 126, 234)",
              backgroundColor: "rgba(102, 126, 234, 0.2)",
              borderWidth: 2,
              pointBackgroundColor: "rgb(102, 126, 234)",
              pointBorderColor: "#fff",
              pointSize: 5,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              labels: {
                color: "rgba(255, 255, 255, 0.7)",
              },
            },
          },
          scales: {
            r: {
              beginAtZero: true,
              max: 100,
              grid: {
                color: "rgba(255, 255, 255, 0.1)",
              },
              ticks: {
                color: "rgba(255, 255, 255, 0.7)",
              },
            },
          },
        },
      });
      console.log("✓ Performance chart created");
    } catch (e) {
      console.error("❌ Performance chart error:", e);
    }
  } else {
    console.warn("⚠️ performanceChart canvas not found");
  }

  // AQI Distribution Chart
  const aqiDistributionCtx = document.getElementById("aqiDistributionChart");
  if (aqiDistributionCtx) {
    try {
      charts.aqiDistribution = new Chart(aqiDistributionCtx, {
        type: "doughnut",
        data: {
          labels: ["Good", "Satisfactory", "Moderate", "Poor", "Very Poor"],
          datasets: [
            {
              data: [15, 25, 30, 20, 10],
              backgroundColor: [
                "#4caf50",
                "#8bc34a",
                "#ff9800",
                "#f44336",
                "#9c27b0",
              ],
              borderColor: "rgba(255, 255, 255, 0.2)",
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              position: "bottom",
              labels: {
                color: "rgba(255, 255, 255, 0.7)",
                padding: 15,
              },
            },
          },
        },
      });
      console.log("✓ AQI Distribution chart created");
    } catch (e) {
      console.error("❌ AQI Distribution chart error:", e);
    }
  } else {
    console.warn("⚠️ aqiDistributionChart canvas not found");
  }

  // Prediction Confidence Chart
  const confidenceCtx = document.getElementById("confidenceChart");
  if (confidenceCtx) {
    try {
      charts.confidence = new Chart(confidenceCtx, {
        type: "bar",
        data: {
          labels: [
            "PM2.5",
            "PM10",
            "NO2",
            "CO",
            "O3",
            "SO2",
            "Temp",
            "Humidity",
          ],
          datasets: [
            {
              label: "Confidence Range (%)",
              data: [94, 92, 90, 88, 89, 87, 92, 91],
              backgroundColor: "rgba(102, 126, 234, 0.8)",
              borderColor: "rgba(102, 126, 234, 1)",
              borderRadius: 6,
              borderSkipped: false,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          indexAxis: "x",
          plugins: {
            legend: {
              labels: {
                color: "rgba(255, 255, 255, 0.7)",
              },
            },
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 100,
              grid: {
                color: "rgba(255, 255, 255, 0.05)",
              },
              ticks: {
                color: "rgba(255, 255, 255, 0.7)",
              },
            },
            x: {
              grid: {
                display: false,
              },
              ticks: {
                color: "rgba(255, 255, 255, 0.7)",
              },
            },
          },
        },
      });
      console.log("✓ Confidence chart created");
    } catch (e) {
      console.error("❌ Confidence chart error:", e);
    }
  } else {
    console.warn("⚠️ confidenceChart canvas not found");
  }
}

// ==================== PAGE LOAD ====================

document.addEventListener("DOMContentLoaded", () => {
  console.log("✓ AQI Predictor Pro loaded successfully");
  console.log("📡 API Base URL:", API_BASE_URL);
  console.log("🎯 Ready for predictions!");

  // Add page load animation
  document.body.style.animation = "fadeIn 0.5s ease-out";

  // Initialize charts
  if (typeof Chart !== "undefined") {
    initializeCharts();
    console.log("📊 Charts initialized successfully");
  } else {
    console.warn("⚠️ Chart.js not loaded");
  }
});

// ==================== KEYBOARD SHORTCUTS ====================

document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.ctrlKey) {
    form.dispatchEvent(new Event("submit"));
  }
  if (e.key === "Escape") {
    clearForm();
  }
});
