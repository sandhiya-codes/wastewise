/*
  ai.js
  Loads TensorFlow.js MobileNet v2 in the browser and classifies waste images.
  Runs 100% locally — no API key, no backend, no images uploaded anywhere.
*/

let mobileNetModel = null;
let modelLoadingPromise = null;

/**
 * Loads MobileNet once and reuses it for every future scan.
 */
async function loadWasteModel() {
  if (mobileNetModel) {
    return mobileNetModel;
  }

  if (modelLoadingPromise) {
    return modelLoadingPromise;
  }

  if (typeof mobilenet === "undefined") {
    throw new Error(
      "MobileNet library failed to load. Check your internet connection and try again."
    );
  }

  modelLoadingPromise = mobilenet
    .load({ version: 2, alpha: 1.0 })
    .then(function (loaded) {
      mobileNetModel = loaded;
      return loaded;
    })
    .catch(function (err) {
      modelLoadingPromise = null;
      throw err;
    });

  return modelLoadingPromise;
}

/**
 * Runs MobileNet on an HTML <img> element and returns the top 3 predictions.
 * Each result includes the raw MobileNet label, confidence %, and optional match from WASTE_ITEMS.
 */
async function classifyWasteImage(imageElement) {
  const model = await loadWasteModel();
  const predictions = await model.classify(imageElement, 3);

  return predictions.map(function (pred) {
    const matchedItem = matchLabelToWasteItem(pred.className);
    return {
      rawLabel: pred.className,
      confidence: Math.round(pred.probability * 100),
      matchedItem: matchedItem
    };
  });
}

/**
 * Matches a real MobileNet className string (e.g. "banana" or "water bottle, jug")
 * to an item in WASTE_ITEMS using exact keyword matching.
 * Returns null if there is no honest match (never invents a category).
 */
function matchLabelToWasteItem(className) {
  const lowerLabel = String(className || "").toLowerCase();

  for (let i = 0; i < WASTE_ITEMS.length; i++) {
    const item = WASTE_ITEMS[i];
    if (!item.keywords || item.keywords.length === 0) {
      continue;
    }

    for (let j = 0; j < item.keywords.length; j++) {
      const kw = item.keywords[j].toLowerCase();
      if (lowerLabel.includes(kw)) {
        return item;
      }
    }
  }

  return null;
}
