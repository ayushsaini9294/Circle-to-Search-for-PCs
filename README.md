# Vision Select — AI Screen Analyser

Vision Select is a powerful browser extension that brings "Circle to Search" functionality to your desktop browser. It allows you to select any area of a web page and instantly search it using Google Lens, completely free, with no API keys required.

It even supports multimodal queries—you can draw a selection on your screen, type a question (e.g., *"Where can I buy this?"* or *"Translate this to English"*), and Vision Select will pass both your image and your text directly into Google Lens.

## ✨ Features

- **No API Keys Needed**: Operates 100% free by securely integrating with Google Lens. No quotas, no subscriptions.
- **Multimodal Search**: Capture a screenshot and ask a specific text question in the same prompt.
- **Instant Overlay UX**: Draw directly over the page without breaking your flow.
- **Quick Action Chips**: One-click buttons for common tasks like "What is this?", "Where to buy?", and "Read the text".
- **Zero Friction**: The extension builds the image payload locally and uploads it directly to the Lens results page, saving you clicks.

## 🚀 Installation (for Users)

### From Chrome Web Store
*(Link to Chrome Web Store goes here once published)*

### Manual Installation (Developer Mode)

1. Download or clone this repository to your computer.
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode** using the toggle in the top right corner.
4. Click the **Load unpacked** button.
5. Select the `vision-extension` folder.
6. The extension is now installed! Pin it to your toolbar for quick access.

## 💡 How to Use

1. **Activate**: Click the Vision Select icon in your browser toolbar, or use the popup to click **"Select Area"**.
2. **Draw**: Click and drag your mouse over any image, text, or element on the page.
3. **Ask (Optional)**: A floating card will appear with your captured image. You can type a question like *"What breed of dog is this?"* in the text box.
4. **Search**: Press `Enter` or click **"Search with Google Lens"**.
5. **Results**: A new tab will instantly open with Google Lens analyzing your image and answering your text query.

## 🛠️ Project Architecture

This extension is built with vanilla JavaScript and follows Manifest V3 standards:

- `manifest.json`: Configuration, permissions (`activeTab`, `scripting`, `storage`), and host permissions for Google Lens.
- `src/background.js`: Service worker handling the message routing, screenshot capture, and triggering the upload sequence.
- `src/content.js`: Injected script that provides the screen selection overlay, the cropping logic, and the interactive floating card UI.
- `src/lens_submit.html` & `src/lens_submit.js`: An ingenious background form mechanism. It converts your cropped base64 image into a binary `File`, attaches it to a hidden HTML form along with your text query, and auto-submits it to `https://lens.google.com/v3/upload`. This bypasses the need for API keys while perfectly simulating a native user upload.
- `src/popup/`: The minimalist toolbar popup to initialize the capture.

## 🔒 Privacy & Security

- All image cropping is done locally inside your browser.
- The extension does not collect, store, or transmit your screenshots to any third-party servers other than Google Lens itself when you explicitly click "Search".
- There is no tracking or analytics embedded in this extension.

## 📜 License

MIT License. Do whatever you want with it!
