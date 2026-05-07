const start = performance.now();
chrome.storage.local.get(["lensImageToSubmit", "lensTextToSubmit"], async ({ lensImageToSubmit, lensTextToSubmit }) => {
  console.log(`[METRICS] chrome.storage.local.get took: ${(performance.now() - start).toFixed(2)}ms`);
  if (!lensImageToSubmit) {
    document.body.innerHTML = "<h2 style='color: #ea4335;'>Error: No image found. Please try again.</h2>";
    return;
  }

  try {
    const processStart = performance.now();
    // 1. Convert base64 Data URL back to a Blob
    const res = await fetch(lensImageToSubmit);
    const blob = await res.blob();
    
    // 2. Create a File object from the Blob
    const file = new File([blob], "screenshot.png", { type: "image/png" });

    // 3. Create a DataTransfer to programmatically attach the File to the hidden file input
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file);

    const fileInput = document.getElementById("file-input");
    fileInput.files = dataTransfer.files;

    // 4. If there's text, add it to the form
    if (lensTextToSubmit) {
      const qInput = document.createElement("input");
      qInput.type = "hidden";
      qInput.name = "text_query";
      qInput.value = lensTextToSubmit;
      document.getElementById("lens-form").appendChild(qInput);
      
      const qInput2 = document.createElement("input");
      qInput2.type = "hidden";
      qInput2.name = "q";
      qInput2.value = lensTextToSubmit;
      document.getElementById("lens-form").appendChild(qInput2);
    }

    // 5. Clean up storage so we don't waste local space
    await chrome.storage.local.remove(["lensImageToSubmit", "lensTextToSubmit"]);

    console.log(`[METRICS] lens_submit setup and Blob conversion took: ${(performance.now() - processStart).toFixed(2)}ms`);
    console.log(`[METRICS] Total proxy page workflow complete! Submit triggered.`);

    // 6. Submit the form directly to Google Lens
    document.getElementById("lens-form").submit();
  } catch (err) {
    console.error(err);
    document.body.innerHTML = "<h2 style='color: #ea4335;'>Error uploading image. Check console.</h2>";
  }
});
