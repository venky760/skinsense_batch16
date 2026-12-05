// Knowledge base: edit freely. "query" is what gets searched on Amazon / Flipkart / Meesho.
// Only common over-the-counter care items are listed. This is NOT a prescription.
const INFO = {
  Acne: {
    baseRisk: "low",
    about: "Clogged pores and inflamed pimples, common on the face, chest and back.",
    care: ["Wash the face twice a day with a gentle cleanser", "Do not squeeze or pick pimples", "Use oil-free, non-comedogenic products", "Change pillow covers weekly"],
    products: [
      { name: "Salicylic acid face wash", type: "Soap / cleanser", note: "Unclogs pores", query: "salicylic acid face wash 2%" },
      { name: "Benzoyl peroxide gel", type: "Cream / gel", note: "Spot treatment for pimples", query: "benzoyl peroxide 2.5% gel" },
      { name: "Oil-free moisturizer", type: "Moisturizer", note: "Prevents dryness from acne products", query: "oil free non comedogenic moisturizer" },
      { name: "Gel sunscreen SPF 50", type: "Sunscreen", note: "Protects healing skin", query: "gel sunscreen spf 50 oily skin" },
    ],
  },
  Eczema: {
    baseRisk: "medium",
    about: "Dry, itchy, inflamed patches that flare up and settle repeatedly.",
    care: ["Moisturize 2-3 times a day, best right after a bath", "Use lukewarm water, not hot", "Avoid scratching and harsh, scented soaps", "Wear soft cotton clothes"],
    products: [
      { name: "Ceramide moisturizing cream", type: "Moisturizer", note: "Repairs the skin barrier", query: "ceramide moisturizing cream eczema" },
      { name: "Hydrocortisone 1% cream", type: "Cream", note: "Short-term itch relief, ask a pharmacist first", query: "hydrocortisone 1% cream" },
      { name: "Fragrance-free syndet bar", type: "Soap", note: "Gentle cleansing", query: "fragrance free soap sensitive skin eczema" },
      { name: "Colloidal oatmeal bath powder", type: "Bath", note: "Soothes itching", query: "colloidal oatmeal bath eczema" },
    ],
  },
  "Fungal Infection": {
    baseRisk: "low",
    about: "Ring-shaped or itchy red patches (ringworm, tinea) that spread in warm, moist areas.",
    care: ["Keep the area clean and completely dry", "Do not share towels or clothes", "Wear loose cotton clothing", "Continue the cream 1-2 weeks after the rash clears"],
    products: [
      { name: "Clotrimazole 1% cream", type: "Cream", note: "Antifungal, apply twice daily", query: "clotrimazole 1% cream" },
      { name: "Ketoconazole medicated soap", type: "Soap", note: "Helps stop spread", query: "ketoconazole soap" },
      { name: "Antifungal dusting powder", type: "Powder", note: "Keeps skin folds dry", query: "antifungal dusting powder" },
    ],
  },
  Psoriasis: {
    baseRisk: "medium",
    about: "Thick, scaly, red patches caused by fast skin-cell turnover. A long-term condition.",
    care: ["Moisturize heavily every day", "Short lukewarm baths, pat dry", "Manage stress and avoid skin injury", "A dermatologist can plan long-term treatment"],
    products: [
      { name: "Salicylic acid + urea cream", type: "Cream", note: "Softens and lifts scales", query: "urea 10% salicylic acid cream psoriasis" },
      { name: "Heavy emollient moisturizer", type: "Moisturizer", note: "Reduces dryness and itch", query: "emollient cream dry scaly skin" },
      { name: "Coal tar medicated shampoo", type: "Shampoo", note: "For scalp patches", query: "coal tar shampoo psoriasis" },
    ],
  },
  Rosacea: {
    baseRisk: "low",
    about: "Persistent facial redness, flushing and small bumps, often on cheeks and nose.",
    care: ["Avoid triggers: spicy food, alcohol, heat, strong sun", "Use only gentle, fragrance-free products", "Apply sunscreen daily"],
    products: [
      { name: "Gentle non-foaming cleanser", type: "Soap / cleanser", note: "Does not irritate", query: "gentle cleanser rosacea sensitive skin" },
      { name: "Mineral sunscreen SPF 50", type: "Sunscreen", note: "Sun is a major trigger", query: "mineral sunscreen spf 50 sensitive skin" },
      { name: "Azelaic acid 10% cream", type: "Cream", note: "Calms redness and bumps", query: "azelaic acid 10% cream" },
    ],
  },
  Vitiligo: {
    baseRisk: "medium",
    about: "Loss of skin colour in patches. It is not contagious, and treatment can slow or reverse it.",
    care: ["Protect pale patches from sun - they burn easily", "See a dermatologist to discuss treatment options", "Cosmetic camouflage is safe if you want it"],
    products: [
      { name: "Broad-spectrum sunscreen SPF 50+", type: "Sunscreen", note: "Prevents sunburn on pale patches", query: "sunscreen spf 50 pa++++" },
      { name: "Gentle daily moisturizer", type: "Moisturizer", note: "Keeps skin healthy", query: "fragrance free moisturizer" },
    ],
  },
  Melanoma: {
    baseRisk: "high",
    about: "A serious type of skin cancer that can spread if not treated early. Early diagnosis saves lives.",
    care: ["See a dermatologist or oncologist as soon as possible", "Do not apply creams or home remedies", "Take clear photos to show the doctor", "Stay out of strong sun until examined"],
    products: [],
  },
};

const ORDER = ["low", "medium", "high"];

// Risk = condition severity, raised one level to at least "medium" when the model is unsure.
function riskFor(condition, confidence) {
  let risk = INFO[condition]?.baseRisk || "medium";
  if (confidence < 0.5 && risk === "low") risk = "medium";
  return ORDER.includes(risk) ? risk : "medium";
}

module.exports = { INFO, riskFor };
