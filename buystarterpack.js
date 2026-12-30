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
    setCookie("promoDismissed", "true", 7); // remembers for 7 days
    promoBanner.classList.add("d-none");
  });

  // Check if user previously picked a product edition
  const savedEdition = getCookie("preferredEdition");
  if (savedEdition) {
    savedChoiceMsg.textContent = `Welcome back! Your saved edition: ${savedEdition}`;
    savedChoiceMsg.classList.remove("d-none");

    // Pre-select the matching radio button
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
    promoBanner.classList.remove("d-none");
    savedChoiceMsg.classList.add("d-none");
    editionRadios.forEach((radio) => (radio.checked = false));
  });
});