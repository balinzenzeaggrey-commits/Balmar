
/* =========================================
   BALMART — MAIN APPLICATION
   Shared listings, specifications and UI
========================================= */

const listings = [
  {
    id: "phone-a",
    title: "Samsung Galaxy Smartphone",
    category: "Electronics",
    price: "UGX 650,000",
    location: "Kampala",
    condition: "Used · Good condition",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=85",
    description: "A smartphone suitable for everyday use, photography and communication.",
    specs: {
      Brand: "Samsung",
      Model: "Galaxy series",
      Storage: "128 GB",
      RAM: "Not specified",
      Colour: "Not specified",
      Condition: "Used · Good condition"
    }
  },
  {
    id: "sofa-b",
    title: "Modern Living Room Sofa",
    category: "Home",
    price: "UGX 850,000",
    location: "Wakiso",
    condition: "New",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=85",
    description: "A modern sofa for comfortable living room seating.",
    specs: {
      Type: "Living room sofa",
      Material: "Not specified",
      Seating: "Not specified",
      Colour: "Not specified",
      Condition: "New"
    }
  },
  {
    id: "plot-c",
    title: "Residential Plot",
    category: "Property",
    price: "Price on request",
    location: "Mukono",
    condition: "For sale",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=85",
    description: "Residential land listing. Buyers should verify ownership and measurements before purchase.",
    specs: {
      Property type: "Residential land",
      Location: "Mukono",
      Land size: "Not specified",
      Tenure: "Not verified",
      Access road: "Not specified",
      Status: "For sale"
    }
  },
  {
    id: "bike-d",
    title: "Mountain Bicycle",
    category: "Vehicles",
    price: "UGX 420,000",
    location: "Entebbe",
    condition: "Used",
    image: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=85",
    description: "Mountain bicycle for everyday transport and recreational riding.",
    specs: {
      Type: "Mountain bicycle",
      Wheel size: "Not specified",
      Frame: "Not specified",
      Gears: "Not specified",
      Brake type: "Not specified",
      Condition: "Used"
    }
  },
  {
    id: "service-e",
    title: "Electrical Installation Service",
    category: "Services",
    price: "Quote on request",
    location: "Kampala",
    condition: "Service",
    image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=85",
    description: "Electrical installation and related services. Contact the provider for a quotation.",
    specs: {
      Service: "Electrical installation",
      Provider: "Not specified",
      Coverage: "Kampala",
      Pricing: "Quotation required",
      Availability: "Confirm with provider"
    }
  },
  {
    id: "produce-f",
    title: "Fresh Maize Produce",
    category: "Agriculture",
    price: "UGX 1,800/kg",
    location: "Mityana",
    condition: "Fresh produce",
    image: "https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=900&q=85",
    description: "Fresh maize produce. Confirm quantity, quality and availability with the seller.",
    specs: {
      Produce: "Maize",
      Unit: "Kilogram",
      Price unit: "UGX per kg",
      Quantity: "Not specified",
      Location: "Mityana",
      Condition: "Fresh produce"
    }
  }
];

/* =========================================
   SAVED LISTINGS
========================================= */

const savedKey = "balmart-saved-listings-v1";

function getSaved() {
  try {
    return JSON.parse(localStorage.getItem(savedKey) || "[]");
  } catch (error) {
    return [];
  }
}

function isSaved(id) {
  return getSaved().includes(id);
}

/* =========================================
   PRODUCT CARD
========================================= */

function card(item) {
  const specs = Object.entries(item.specs)
    .slice(0, 2)
    .map(([key, value]) =>
      `<span>${key}: ${value}</span>`
    ).join("");

  return `
    <article class="listing balmart-product-card">

      <button
        class="save-listing ${isSaved(item.id) ? "is-saved" : ""}"
        data-save="${item.id}"
        aria-label="Save ${item.title}"
        type="button">
        ${isSaved(item.id) ? "♥" : "♡"}
      </button>

      <a class="balmart-card-link"
         href="product.html?id=${encodeURIComponent(item.id)}">

        <div class="listing-art"
          style="background-image:url('${item.image}')">
        </div>

        <div class="listing-body balmart-product-info">

          <h3 class="balmart-product-name">
            ${item.title}
          </h3>

          <div class="price balmart-product-price">
            ${item.price}
          </div>

          <div class="balmart-product-specs">
            ${specs}
          </div>

          <p class="balmart-condition">
            ${item.condition}
          </p>

          <p class="balmart-location">
            📍 ${item.location}
          </p>

          <span class="balmart-view-details">
            View details →
          </span>

        </div>
      </a>
    </article>
  `;
}

/* =========================================
   SHARED LISTING RENDERER
========================================= */

function renderListings(container, items) {
  if (!container) return;

  container.innerHTML = items.length
    ? items.map(card).join("")
    : '<p class="muted">No listings found.</p>';
}

/* HOMEPAGE */

const homeGrid = document.querySelector("#home-listings");

if (homeGrid) {
  renderListings(homeGrid, listings);
}

/* =========================================
   BROWSE AND SEARCH
========================================= */

const browseGrid = document.querySelector("#browse-listings");

if (browseGrid) {
  const params = new URLSearchParams(location.search);

  const initialQuery = (params.get("q") || "").toLowerCase();
  const initialCategory = params.get("category") || "";

  const searchInput = document.querySelector("#search-input");
  const categoryFilter = document.querySelector("#category-filter");
  const locationFilter = document.querySelector("#location-filter");

  if (searchInput) searchInput.value = initialQuery;
  if (categoryFilter) categoryFilter.value = initialCategory;

  function renderBrowse() {
    const query = (searchInput?.value || "").toLowerCase().trim();
    const category = categoryFilter?.value || "";
    const locationValue = (locationFilter?.value || "").toLowerCase();

    const results = listings.filter(item => {
      const searchable = (
        item.title + " " +
        item.category + " " +
        item.location + " " +
        item.description + " " +
        Object.values(item.specs).join(" ")
      ).toLowerCase();

      return (
        (!query || searchable.includes(query)) &&
        (!category || item.category.toLowerCase() === category.toLowerCase()) &&
        (!locationValue || item.location.toLowerCase().includes(locationValue))
      );
    });

    renderListings(browseGrid, results);
  }

  document.querySelector("#filter-form")?.addEventListener("submit", event => {
    event.preventDefault();
    renderBrowse();
  });

  searchInput?.addEventListener("input", renderBrowse);
  categoryFilter?.addEventListener("change", renderBrowse);
  locationFilter?.addEventListener("input", renderBrowse);

  renderBrowse();
}

/* =========================================
   INDIVIDUAL PRODUCT DETAILS
========================================= */

const detailContainer = document.querySelector("#product-detail");

if (detailContainer) {
  const params = new URLSearchParams(location.search);
  const productId = params.get("id");

  const item = listings.find(product => product.id === productId);

  if (!item) {
    detailContainer.innerHTML = `
      <div class="empty-saved">
        <h2>Listing not found</h2>
        <p>This sample listing may no longer be available.</p>
        <a class="button" href="browse.html">Explore listings</a>
      </div>
    `;
  } else {
    const specifications = Object.entries(item.specs)
      .map(([key, value]) => `
        <div class="balmart-spec-row">
          <strong>${key}</strong>
          <span>${value}</span>
        </div>
      `).join("");

    detailContainer.innerHTML = `
      <div class="balmart-detail-layout">

        <div class="balmart-detail-image"
          style="background-image:url('${item.image}')">
        </div>

        <div class="balmart-detail-information">

          <span class="eyebrow">${item.category}</span>

          <h1>${item.title}</h1>

          <div class="price balmart-detail-price">
            ${item.price}
          </div>

          <p>📍 ${item.location}</p>

          <p>${item.condition}</p>

          <div class="balmart-detail-description">
            <h2>Description</h2>
            <p>${item.description}</p>
          </div>

          <div class="balmart-specifications">
            <h2>Specifications</h2>
            ${specifications}
          </div>

          <div class="balmart-detail-actions">
            <button class="button" data-save="${item.id}">
              ${isSaved(item.id) ? "♥ Saved" : "♡ Save listing"}
            </button>

            <a class="button" href="login.html">
              Contact seller
            </a>
          </div>

          <p class="notice">
            Demonstration listing only. This is not a live seller offer.
            Specifications marked "Not specified" must be supplied
            and confirmed by the seller.
          </p>

        </div>
      </div>
    `;
  }
}

/* =========================================
   SAVED PRODUCTS PAGE
========================================= */

function renderSavedPage() {
  const savedGrid = document.querySelector("#saved-listings");
  if (!savedGrid) return;

  const items = listings.filter(item => isSaved(item.id));

  savedGrid.innerHTML = items.length
    ? items.map(card).join("")
    : `
      <div class="empty-saved">
        <h3>No saved listings yet</h3>
        <p>Tap the heart on a listing to keep it here for later.</p>
        <a class="button" href="browse.html">Explore listings</a>
      </div>
    `;
}

renderSavedPage();

/* SAVE / UNSAVE EVENT */

document.addEventListener("click", event => {
  const button = event.target.closest("[data-save]");
  if (!button) return;

  event.preventDefault();
  event.stopPropagation();

  const id = button.dataset.save;
  const current = getSaved();

  const next = current.includes(id)
    ? current.filter(value => value !== id)
    : [...current, id];

  localStorage.setItem(savedKey, JSON.stringify(next));

  document.querySelectorAll(`[data-save="${id}"]`).forEach(element => {
    const saved = next.includes(id);

    element.classList.toggle("is-saved", saved);

    element.textContent =
      element.closest(".balmart-detail-actions")
        ? (saved ? "♥ Saved" : "♡ Save listing")
        : (saved ? "♥" : "♡");
  });

  renderSavedPage();
});

/* =========================================
   SELLER APPLICATION WIZARD
========================================= */

const sellerForm = document.querySelector("#seller-form");

if (sellerForm) {
  let step = 0;
  const draftKey = "balmart-seller-draft-v1";

  function setStep(number) {
    step = Math.max(0, Math.min(2, number));

    document.querySelectorAll(".wizard-step").forEach(element => {
      element.classList.toggle(
        "active",
        Number(element.dataset.step) === step
      );
    });

    const progress = document.querySelector("#progress-fill");

    if (progress) {
      progress.style.width = ((step + 1) / 3 * 100) + "%";
    }

    if (step === 2) review();
  }

  function saveDraft() {
    const data = Object.fromEntries(new FormData(sellerForm).entries());

    localStorage.setItem(draftKey, JSON.stringify(data));
  }

  function restoreDraft() {
    try {
      const data = JSON.parse(localStorage.getItem(draftKey) || "{}");

      Object.entries(data).forEach(([name, value]) => {
        const element = sellerForm.elements[name];
        if (!element) return;

        if (element.length && element[0]?.type === "radio") {
          [...element].forEach(radio => {
            radio.checked = radio.value === value;
          });
        } else {
          element.value = value;
        }
      });
    } catch (error) {}
  }

  function review() {
    const data = Object.fromEntries(new FormData(sellerForm).entries());

    const summary = document.querySelector("#review-summary");
    if (!summary) return;

    const fields = {
      "Seller type": data.sellerType,
      "Full name": data.fullName,
      "Phone": data.phone,
      "Email": data.email || "Not provided",
      "Location": data.location,
      "Business": data.businessName || "Not applicable",
      "Description": data.description || "Not provided"
    };

    summary.innerHTML = Object.entries(fields).map(([key, value]) => `
      <div class="review-row">
        <b>${key}</b>
        <span>${String(value || "—").replace(/[<>]/g, "")}</span>
      </div>
    `).join("");
  }

  restoreDraft();

  sellerForm.addEventListener("input", saveDraft);

  sellerForm.addEventListener("change", () => {
    saveDraft();

    document.querySelectorAll(".business-field").forEach(element => {
      element.classList.toggle(
        "hidden",
        sellerForm.elements.sellerType?.value !== "Registered business"
      );
    });
  });

  document.querySelectorAll("[data-next]").forEach(button => {
    button.addEventListener("click", () => {
      if (step === 0 &&
          !sellerForm.querySelector('[name="sellerType"]:checked')) {
        alert("Please choose an account type.");
        return;
      }

      if (step === 1) {
        const required = sellerForm.querySelectorAll(
          '[data-step="1"] [required]'
        );

        for (const element of required) {
          if (!element.reportValidity()) return;
        }
      }

      saveDraft();
      setStep(step + 1);
    });
  });

  document.querySelectorAll("[data-back]").forEach(button => {
    button.addEventListener("click", () => {
      saveDraft();
      setStep(step - 1);
    });
  });

  document.querySelector("#save-draft")?.addEventListener("click", () => {
    saveDraft();

    const message = document.querySelector("#save-message");

    if (message) {
      message.textContent =
        "Your application draft has been saved on this device. It has not been submitted.";
    }
  });

  setStep(0);
}

/* =========================================
   LOGIN PLACEHOLDER
========================================= */

document.querySelector("#login-form")?.addEventListener("submit", event => {
  event.preventDefault();

  const message = document.querySelector("#login-message");

  if (message) {
    message.textContent =
      "Sign-in is not active yet. Account authentication will be connected after backend setup.";
  }
});

/* =========================================
   SHARED MOBILE NAVIGATION
========================================= */

(function addBottomNavigation() {
  if (!document.querySelector('link[data-balmart-upgrade]')) {
    const stylesheet = document.createElement("link");

    stylesheet.rel = "stylesheet";
    stylesheet.href = "balmart-upgrade.css";
    stylesheet.dataset.balmartUpgrade = "true";

    document.head.appendChild(stylesheet);
  }

  if (document.querySelector(".balmart-bottom-nav")) return;

  const path = location.pathname.split("/").pop() || "index.html";

  const items = [
    ["index.html", "Home",
      '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'],

    ["saved.html", "Saved",
      '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"/>'],

    ["sell.html", "Sell",
      '<path d="M12 5v14M5 12h14"/>'],

    ["messages.html", "Messages",
      '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/>'],

    ["dashboard.html", "Profile",
      '<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>']
  ];

  const nav = document.createElement("nav");

  nav.className = "balmart-bottom-nav";
  nav.setAttribute("aria-label", "Main mobile navigation");

  nav.innerHTML = items.map(([href, label, shape]) => {
    const active = path === href ||
      (href === "index.html" && path === "");

    const sell = label === "Sell";

    return `
      <a href="${href}"
         class="${active ? "active " : ""}${sell ? "sell-tab" : ""}">
        <span class="${sell ? "nav-icon" : ""}">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            ${shape}
          </svg>
        </span>
        <span>${label}</span>
      </a>
    `;
  }).join("");

  document.body.appendChild(nav);
})();
