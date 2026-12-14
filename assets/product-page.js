
document.addEventListener("DOMContentLoaded", function () {
  // ==========================================
  // 1. GET PRODUCT PAGE ELEMENTS
  // ==========================================

  const availabilityElement = document.getElementById(
    "SoleFlowAvailability"
  );

  const addButton = document.getElementById(
    "SoleFlowAddButton"
  );

  const quantityInput = document.getElementById(
    "SoleFlowQuantity"
  );

  const variantSelect = document.getElementById(
    "SoleFlowVariant"
  );

  const priceElement = document.getElementById(
    "SoleFlowPrice"
  );

  // ==========================================
  // 2. A/B TEST CONFIGURATION
  // ==========================================

  const experimentName = "product_cta_test";
  const storageKey = "soleflow_product_cta_variant";

  const buttonLabels = {
    A: "Add to cart",
    B: "Get yours today"
  };

  let assignedVariant = "A";

  const testParams = new URLSearchParams(
    window.location.search
  );

  const forcedVariant = testParams.get("cta");

  if (forcedVariant === "A" || forcedVariant === "B") {
    assignedVariant = forcedVariant;
  } else {
    try {
      const savedVariant = localStorage.getItem(storageKey);

      if (savedVariant === "A" || savedVariant === "B") {
        assignedVariant = savedVariant;
      } else {
        assignedVariant = Math.random() < 0.5 ? "A" : "B";

        localStorage.setItem(storageKey, assignedVariant);
      }
    } catch (error) {
      assignedVariant = "A";
    }
  }

  console.log("SoleFlow assigned variant:", assignedVariant);
  
  // ==========================================
  // 3. SHOPIFY EXPERIMENT EVENT TRACKING
  // ==========================================

  function trackExperimentEvent(eventName) {
    const eventData = {
      experiment_name: experimentName,
      experiment_variant: assignedVariant,
      page_type: "product",
      page_url: window.location.href
    };

    if (
      window.Shopify &&
      window.Shopify.analytics &&
      typeof window.Shopify.analytics.publish === "function"
    ) {
      const published = window.Shopify.analytics.publish(
        eventName,
        eventData
      );

      console.log(
        "SoleFlow event published:",
        eventName,
        assignedVariant,
        published
      );

      return published;
    }

    console.warn(
      "Shopify Customer Events publishing is unavailable."
    );

    return false;
  }



  // ==========================================
  // 4. DISPLAY THE ASSIGNED BUTTON VERSION
  // ==========================================

  if (addButton) {
    addButton.textContent = buttonLabels[assignedVariant];

    addButton.dataset.experiment = experimentName;
    addButton.dataset.variant = assignedVariant;

    setTimeout(function () {
  trackExperimentEvent("soleflow:experiment_view");
}, 1500);

    addButton.addEventListener("click", function () {
      if (addButton.disabled) return;

      trackExperimentEvent("soleflow:experiment_click");
    });
  }

  // ==========================================
  // 5. QUANTITY VALIDATION
  // ==========================================

  if (quantityInput) {
    function validateQuantity() {
      const quantity = Number(quantityInput.value);

      const valid =
        Number.isInteger(quantity) && quantity >= 1;

      quantityInput.setCustomValidity(
        valid
          ? ""
          : "Enter a whole number of at least 1."
      );
    }

    quantityInput.addEventListener("input", validateQuantity);
    quantityInput.addEventListener("change", validateQuantity);
  }

  // ==========================================
  // 6. VARIANT SELECTION SUPPORT
  // ==========================================

  if (
    variantSelect &&
    availabilityElement &&
    addButton
  ) {
    function updateVariant() {
      const selectedOption =
        variantSelect.options[variantSelect.selectedIndex];

      if (!selectedOption) return;

      const available =
        selectedOption.dataset.available === "true";

      if (priceElement) {
        priceElement.textContent =
          selectedOption.dataset.price || "";
      }

      availabilityElement.textContent = available
        ? "Available to add to cart"
        : "Currently unavailable";

      addButton.disabled = !available;

      addButton.textContent = available
        ? buttonLabels[assignedVariant]
        : "Sold out";
    }

    variantSelect.addEventListener("change", updateVariant);
    updateVariant();
  }
});
