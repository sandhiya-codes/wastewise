# WasteWise – AI-Powered Waste Identification and Disposal Assistant

WasteWise is a complete, browser-based web app built with **HTML, CSS, and vanilla JavaScript**. It uses **TensorFlow.js + MobileNet v2** to identify waste items directly inside your browser — **no backend server, no API key, and no npm required**.

## Features
1. **Smart Scanner** – Upload a photo, drag-and-drop, or capture using your camera (with automatic fallback to upload if the camera is blocked).
2. **AI Result** – Shows MobileNet's **top 3 predictions** with confidence bars. You confirm the right match or pick manually from the list. WasteWise never invents fake results.
3. **Disposal Card** – Displays item name, category, suggested bin colour, step-by-step disposal instructions, reuse ideas, safety warning (for Hazardous & E-waste), eco tip, and a local-rules note.
4. **Waste Library** – **36 everyday waste items** with live search and category filter buttons.
5. **Dashboard** – Shows total confirmed scans, Eco Points, best quiz score, a **CSS bar chart** by category, and recent activity.
6. **Eco Points & 4 Badges** – Earn `+10` points per confirmed scan and `+5` points per correct quiz answer to unlock *First Sort*, *Green Explorer*, *Quiz Whiz*, and *Eco Champion*.
7. **Sorting Quiz** – 10 random questions with instant explanations and score tracking.
8. **History** – Saves compressed thumbnails, item name, category, and date in `localStorage`, with category filter, delete-one, and clear-all controls.
9. **Eco Tips** – Rotating Tip of the Day plus habits for reducing plastic, recycling, composting, and reuse.

## File Structure

```text
wastewise/
├── index.html    # App shell, 7 views, and TensorFlow.js / MobileNet script tags
├── style.css     # Modern green-and-white responsive dashboard theme
├── wasteData.js  # 36 waste items, real MobileNet labels, badges, and eco tips
├── ai.js         # Loads MobileNet v2 and matches top 3 predictions honestly
├── app.js        # Navigation, scanner, camera, history, dashboard, quiz & badges
└── README.md     # Documentation, limitations, and viva questions
```

## How to Run
1. Make sure you have internet access the **first time** so the browser can download TensorFlow.js and MobileNet from jsDelivr.
2. Double-click **`index.html`** to open it in Chrome, Edge, or Firefox.
3. Go to **Scanner**, upload or capture an image, and click **Identify Waste**.

## How It Works
- `index.html` loads `@tensorflow/tfjs@4.22.0` and `@tensorflow-models/mobilenet@2.1.1` using normal `<script>` tags (no ES modules).
- `ai.js` calls `mobilenet.load({ version: 2, alpha: 1.0 })` once and runs `model.classify(imageElement, 3)` on the selected `<img>`.
- `matchLabelToWasteItem()` compares each real MobileNet `className` against verified ImageNet keywords inside `wasteData.js`. If nothing matches, it honestly asks the user to choose manually.
- `app.js` resizes history thumbnails to 96×96 JPEG via `<canvas>` before saving them in `localStorage` under `wastewise_app_state_v1`, and handles `QuotaExceededError` cleanly.

## Known Limits
- **ImageNet label coverage:** MobileNet v2 knows 1,000 general objects (like *banana*, *water bottle*, *laptop*, *syringe*), not specialized waste items like *chip packet* or *expired medicine*. That is why WasteWise lets the user confirm or pick manually.
- **First load needs internet:** The TensorFlow.js scripts and MobileNet weights are loaded from `cdn.jsdelivr.net`. After they are loaded, image classification runs locally on your device.
- **Browser `localStorage` limit:** Most browsers allow about 5 MB per origin. Thumbnails are compressed to 96×96 JPEG to save space.
- **Local rules vary:** Bin colours and recycling rules differ by city/municipality.

## Likely Viva Questions & Answers

**Q1. Why is there no API key or backend server?**  
A. TensorFlow.js runs the pre-trained MobileNet v2 neural network right inside the user's browser, so no images leave the device and no paid API key is needed.

**Q2. Why do you ask the user to confirm the AI guess?**  
A. MobileNet is a general-purpose image classifier and can be wrong on cluttered photos or items outside its 1,000 classes. Asking the user to confirm prevents wrong disposal advice and avoids inventing fake results.

**Q3. How are the thumbnails stored without quickly filling `localStorage`?**  
A. When a scan is confirmed, `createThumbnailDataUrl()` draws the photo onto a tiny 96×96 `<canvas>` and saves a compressed JPEG data URL. If storage still fills up, `saveState()` catches `QuotaExceededError` and shows a friendly message.

**Q4. How is the Dashboard bar chart drawn without a chart library?**  
A. Each category row uses a CSS `div` track and a coloured inner fill whose `width` percentage is calculated relative to the highest category count.

**Q5. What happens if the user denies camera access?**  
A. `startCamera()` catches the error inside a `try/catch` block, shows a clear warning message, and leaves the Upload Image / drag-and-drop flow working normally.

**Q6. What happens if the AI model fails to load (e.g., offline)?**  
A. `runAiIdentification()` catches the error, shows a Retry Loading AI button in the status bar, and lets the user still select the waste item manually from the dropdown.
