// Feature 1: Dark Mode Toggle & Live Park Open/Closed Status (DOM Manipulation)
const themeBtn = document.getElementById("themeToggle");
if (themeBtn) {
  if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
  }
  themeBtn.addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");
    const mode = document.body.classList.contains("dark-mode") ? "dark" : "light";
    localStorage.setItem("theme", mode);
  });
}

const parkStatus = document.getElementById("parkStatus");
if (parkStatus) {
  const hour = new Date().getHours();
  if (hour >= 10 && hour < 20) {
    parkStatus.textContent = "Park Status: OPEN NOW (Closes at 8:00 PM)";
  } else {
    parkStatus.textContent = "Park Status: CLOSED NOW (Opens daily at 10:00 AM)";
  }
}

// Feature 2: Ride Category Filter & Search (DOM Manipulation on rides.html)
const filterButtons = document.querySelectorAll(".filter-btn");
const rideSearch = document.getElementById("rideSearch");
const rideCards = document.querySelectorAll(".ride-card");
const rideCount = document.getElementById("rideCount");

let activeFilter = "all";

function updateRidesDisplay() {
  if (!rideCards.length) return;
  const searchText = rideSearch ? rideSearch.value.toLowerCase().trim() : "";
  let visible = 0;

  rideCards.forEach(function (card) {
    const category = card.getAttribute("data-category");
    const title = card.querySelector("h3").textContent.toLowerCase();
    const matchesCategory = activeFilter === "all" || category === activeFilter;
    const matchesSearch = title.includes(searchText);

    if (matchesCategory && matchesSearch) {
      card.style.display = "block";
      visible++;
    } else {
      card.style.display = "none";
    }
  });

  if (rideCount) {
    rideCount.textContent = "Showing " + visible + " ride(s)";
  }
}

filterButtons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    filterButtons.forEach(function (b) { b.classList.remove("active"); });
    btn.classList.add("active");
    activeFilter = btn.getAttribute("data-filter");
    updateRidesDisplay();
  });
});

if (rideSearch) {
  rideSearch.addEventListener("input", updateRidesDisplay);
}

// Feature 3: Load & Parse Well-Formed XML File (categories.html)
const loadXmlBtn = document.getElementById("loadXmlBtn");
const xmlOutput = document.getElementById("xmlOutput");

if (loadXmlBtn && xmlOutput) {
  loadXmlBtn.addEventListener("click", function () {
    fetch("park-data.xml")
      .then(function (response) {
        if (!response.ok) throw new Error("Unable to fetch XML file.");
        return response.text();
      })
      .then(function (xmlText) {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, "application/xml");
        const attractions = xmlDoc.getElementsByTagName("attraction");

        let html = "<table><thead><tr><th>ID</th><th>Attraction</th><th>Category</th><th>Min Height</th><th>Thrill</th></tr></thead><tbody>";
        for (let i = 0; i < attractions.length; i++) {
          const id = attractions[i].getAttribute("id");
          const name = attractions[i].getElementsByTagName("name")[0].textContent;
          const cat = attractions[i].getElementsByTagName("category")[0].textContent;
          const minH = attractions[i].getElementsByTagName("minHeightCm")[0].textContent;
          const thrill = attractions[i].getElementsByTagName("thrillLevel")[0].textContent;
          html += "<tr><td>" + id + "</td><td>" + name + "</td><td>" + cat + "</td><td>" + minH + " cm</td><td>" + thrill + "</td></tr>";
        }
        html += "</tbody></table>";
        xmlOutput.innerHTML = html;
      })
      .catch(function () {
        xmlOutput.innerHTML = "<p class='error-msg'>Open this site using VS Code Live Server to fetch park-data.xml.</p>";
      });
  });
}

// Feature 4: Visitor Height Eligibility Checker (guidelines.html)
const checkHeightBtn = document.getElementById("checkHeightBtn");
const visitorHeight = document.getElementById("visitorHeight");
const heightResult = document.getElementById("heightResult");

if (checkHeightBtn && visitorHeight && heightResult) {
  checkHeightBtn.addEventListener("click", function () {
    const height = parseInt(visitorHeight.value, 10);
    if (isNaN(height) || height < 50 || height > 230) {
      heightResult.innerHTML = "<p class='error-msg'>Please enter a valid height between 50 cm and 230 cm.</p>";
      return;
    }

    let message = "";
    if (height >= 140) {
      message = "Eligible for ALL zones: Thrill Rides, Water World, Family Rides, and Kids Kingdom.";
    } else if (height >= 115) {
      message = "Eligible for Family Rides, Water World, and Kids Kingdom. Thrill coasters require 135-140 cm.";
    } else if (height >= 85) {
      message = "Eligible for Kids Kingdom rides and selected Family rides with an adult.";
    } else {
      message = "Eligible for Toddler Play Area and Magic Carousel with adult supervision.";
    }

    heightResult.innerHTML = "<div class='card'><strong>Eligibility Result (" + height + " cm):</strong> " + message + "</div>";
  });
}

// Feature 5: Ticket Calculator & Form Validation (tickets.html)
const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {
  const adultsInput = document.getElementById("adults");
  const childrenInput = document.getElementById("children");
  const seniorsInput = document.getElementById("seniors");
  const fastPassInput = document.getElementById("fastPass");
  const liveCost = document.getElementById("liveCost");
  const formError = document.getElementById("formError");
  const bookingSummary = document.getElementById("bookingSummary");

  function calculateTotal() {
    const adults = Math.max(0, parseInt(adultsInput.value, 10) || 0);
    const children = Math.max(0, parseInt(childrenInput.value, 10) || 0);
    const seniors = Math.max(0, parseInt(seniorsInput.value, 10) || 0);
    const totalVisitors = adults + children + seniors;

    let subtotal = (adults * 800) + (children * 500) + (seniors * 600);
    if (fastPassInput.checked) {
      subtotal += totalVisitors * 300;
    }

    let discount = totalVisitors >= 5 ? subtotal * 0.10 : 0;
    let finalAmount = subtotal - discount;

    liveCost.textContent = "Estimated Total: Rs. " + finalAmount + (discount > 0 ? " (Includes 10% Group Discount)" : "");
    return { adults, children, seniors, totalVisitors, subtotal, discount, finalAmount };
  }

  [adultsInput, childrenInput, seniorsInput, fastPassInput].forEach(function (el) {
    el.addEventListener("input", calculateTotal);
    el.addEventListener("change", calculateTotal);
  });

  bookingForm.addEventListener("submit", function (event) {
    event.preventDefault();
    formError.textContent = "";
    bookingSummary.innerHTML = "";

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const visitDate = document.getElementById("visitDate").value;
    const cost = calculateTotal();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[0-9]{10}$/;

    if (fullName.length < 3) {
      formError.textContent = "Please enter a valid full name (at least 3 characters).";
      return;
    }
    if (!emailPattern.test(email)) {
      formError.textContent = "Please enter a valid email address.";
      return;
    }
    if (!phonePattern.test(phone)) {
      formError.textContent = "Please enter a valid 10-digit phone number.";
      return;
    }
    if (!visitDate) {
      formError.textContent = "Please select your date of visit.";
      return;
    }
    if (cost.totalVisitors < 1) {
      formError.textContent = "Please select at least 1 ticket.";
      return;
    }

    bookingSummary.innerHTML =
      "<div class='card'>" +
      "<h3>Booking Summary Confirmed</h3>" +
      "<p><strong>Visitor Name:</strong> " + fullName + "</p>" +
      "<p><strong>Email:</strong> " + email + " | <strong>Phone:</strong> " + phone + "</p>" +
      "<p><strong>Visit Date:</strong> " + visitDate + "</p>" +
      "<p><strong>Tickets:</strong> " + cost.adults + " Adult, " + cost.children + " Child, " + cost.seniors + " Senior</p>" +
      "<p><strong>Fast-Track Pass:</strong> " + (fastPassInput.checked ? "Yes" : "No") + "</p>" +
      "<p><strong>Discount:</strong> Rs. " + cost.discount + "</p>" +
      "<p><strong>Total Payable:</strong> Rs. " + cost.finalAmount + "</p>" +
      "</div>";
  });

  calculateTotal();
}
