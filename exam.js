// 1. HELPER FUNCTIONS TO SET, GET, AND DELETE COOKIES
function setCookie(name, value, days) {
  const date = new Date();
  date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
  const expires = "expires=" + date.toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; ${expires}; path=/; SameSite=Lax`;
}

function getCookie(name) {
  const target = name + "=";
  const cookies = document.cookie.split(";");
  for (let c of cookies) {
    c = c.trim();
    if (c.indexOf(target) === 0) {
      return decodeURIComponent(c.substring(target.length));
    }
  }
  return null;
}

function deleteCookie(name) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax`;
}

// 2. RUN WHEN THE PAGE LOADS
document.addEventListener("DOMContentLoaded", () => {
  const promoBanner = document.getElementById("promoBanner");
  const acceptPromoBtn = document.getElementById("acceptPromoBtn");
  const editionRadios = document.querySelectorAll('input[name="editionChoice"]');
  const savedChoiceMsg = document.getElementById("savedChoiceMsg");
  const resetCookieBtn = document.getElementById("resetCookieBtn");

  // Check if user already dismissed the promo banner
  if (getCookie("promoDismissed") === "true") {
    promoBanner.classList.add("d-none");
  }

  // Save cookie when user clicks "Got it"
  acceptPromoBtn.addEventListener("click", () => {
    setCookie("promoDismissed", "true", 7);
    promoBanner.classList.add("d-none");
  });

  // Check if user previously picked a product edition
  const savedEdition = getCookie("preferredEdition");
  if (savedEdition) {
    savedChoiceMsg.textContent = `Welcome back! Your saved edition: ${savedEdition}`;
    savedChoiceMsg.classList.remove("d-none");

    editionRadios.forEach((radio) => {
      if (radio.value === savedEdition) {
        radio.checked = true;
      }
    });
  }

  // Save a cookie whenever the user selects a radio button
  editionRadios.forEach((radio) => {
    radio.addEventListener("change", (e) => {
      const chosen = e.target.value;
      setCookie("preferredEdition", chosen, 30);
      savedChoiceMsg.textContent = `Saved preference: ${chosen} (stored in cookie)`;
      savedChoiceMsg.classList.remove("d-none");
    });
  });

  // Button to clear cookies easily during testing or live demo
  resetCookieBtn.addEventListener("click", () => {
    deleteCookie("promoDismissed");
    deleteCookie("preferredEdition");
    deleteCookie("prontoCart");
    cart = [];
    promoBanner.classList.remove("d-none");
    savedChoiceMsg.classList.add("d-none");
    editionRadios.forEach((radio) => (radio.checked = false));
    renderCart();
  });

  // --- SHOPPING BASKET (STARTER PACK + EXTRAS, SAVED IN COOKIE) ---
  const extraCards = document.querySelectorAll(".extra-card");
  const floatingCartBtn = document.getElementById("floatingCartBtn");
  const floatingCartText = document.getElementById("floatingCartText");
  const cartItemsList = document.getElementById("cartItemsList");
  const cartTotalPrice = document.getElementById("cartTotalPrice");
  const clearCartBtn = document.getElementById("clearCartBtn");
  const packButtons = document.querySelectorAll(".choose-pack-btn");
  const selectedPackBanner = document.getElementById("selectedPackBanner");

  // Load saved cart from cookie if it exists
  let cart = [];
  const savedCartCookie = getCookie("prontoCart");
  if (savedCartCookie) {
    try {
      cart = JSON.parse(savedCartCookie);
    } catch (e) {
      cart = [];
    }
  }

  function saveCart() {
  setCookie("prontoCart", JSON.stringify(cart), 7);
  localStorage.setItem("prontoCart", JSON.stringify(cart));
}

  function renderCart() {
    // Update extra cards UI (pink border + checkmark)
    extraCards.forEach((card) => {
      const id = card.getAttribute("data-id");
      const btn = card.querySelector(".extra-add-btn");
      const isInCart = cart.some((item) => item.id === id);

      if (isInCart) {
        card.classList.add("selected");
        btn.textContent = "✓";
      } else {
        card.classList.remove("selected");
        btn.textContent = "+";
      }
    });

    // Update floating pill & drawer list
    cartItemsList.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
      floatingCartBtn.classList.add("d-none");
      cartItemsList.innerHTML = '<li class="list-group-item text-muted text-center py-4">Your basket is empty.</li>';
    } else {
      floatingCartBtn.classList.remove("d-none");
      cart.forEach((item) => {
        total += item.price;
        const li = document.createElement("li");
        li.className = "list-group-item d-flex justify-content-between align-items-center px-0";
        li.innerHTML = `
          <span>${item.name}</span>
          <div class="d-flex align-items-center gap-2">
            <strong>€${item.price.toFixed(2)}</strong>
            <button type="button" class="btn btn-sm btn-outline-danger py-0 px-2 remove-item-btn" data-id="${item.id}">&times;</button>
          </div>
        `;
        cartItemsList.appendChild(li);
      });

      const label = cart.length === 1 ? "item" : "items";
      floatingCartText.textContent = `${cart.length} ${label} · €${total.toFixed(2)}`;
    }

    cartTotalPrice.textContent = `€${total.toFixed(2)}`;

    // Attach remove button handlers inside drawer
    document.querySelectorAll(".remove-item-btn").forEach((rmBtn) => {
      rmBtn.addEventListener("click", () => {
        const id = rmBtn.getAttribute("data-id");
        cart = cart.filter((item) => item.id !== id);
        saveCart();
        renderCart();
      });
    });
  }

  // Toggle extra item in/out of cart when clicking + or ✓
  extraCards.forEach((card) => {
    const btn = card.querySelector(".extra-add-btn");
    btn.addEventListener("click", () => {
      const id = card.getAttribute("data-id");
      const name = card.getAttribute("data-name");
      const price = parseFloat(card.getAttribute("data-price"));

      const exists = cart.some((item) => item.id === id);
      if (exists) {
        cart = cart.filter((item) => item.id !== id);
      } else {
        cart.push({ id, name, price });
      }
      saveCart();
      renderCart();
    });
  });

  // Add Starter Pack to cart when clicking any "Choose..." button
  packButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const packName = btn.getAttribute("data-pack");
      const packPrice = parseFloat(btn.getAttribute("data-price"));

      // Replace any previous starter pack so the user only has one pack at a time
      cart = cart.filter((item) => item.id !== "starter-pack");

      // Add the newly chosen starter pack to the front of the cart
      cart.unshift({
        id: "starter-pack",
        name: `Starter Pack: ${packName}`,
        price: packPrice
      });

      setCookie("preferredEdition", packName, 30);
      saveCart();
      renderCart();

      selectedPackBanner.textContent = `Added ${packName} (€${packPrice}) to your basket!`;
      selectedPackBanner.classList.remove("d-none");

      const extrasSection = document.getElementById("extras");
      if (extrasSection) {
        extrasSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // Clear entire basket
  clearCartBtn.addEventListener("click", () => {
    cart = [];
    saveCart();
    renderCart();
  });

  // Initial render on page load
  renderCart();
});