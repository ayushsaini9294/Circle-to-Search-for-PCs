(() => {
  if (window.__selectionActive) return;
  window.__selectionActive = true;

  // ── Styles ─────────────────────────────────────────────────────────────────
  if (!document.getElementById("__vs-style")) {
    const s = document.createElement("style");
    s.id = "__vs-style";
    s.textContent = `
      @keyframes vsIn { from{opacity:0;transform:translateY(12px) scale(0.97)} to{opacity:1;transform:none} }
      #__vc{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
      #__vc *{box-sizing:border-box}
      #__vc button{font-family:inherit;cursor:pointer}
    `;
    document.head.appendChild(s);
  }

  // ── Selection overlay ──────────────────────────────────────────────────────
  const overlay = document.createElement("div");
  Object.assign(overlay.style, {
    position:"fixed", top:"0", left:"0", width:"100vw", height:"100vh",
    background:"rgba(0,0,0,0.38)", cursor:"crosshair", zIndex:"2147483647"
  });

  const label = mk("div", {}, {
    position:"absolute", top:"16px", left:"50%", transform:"translateX(-50%)",
    background:"rgba(15,15,15,0.9)", backdropFilter:"blur(10px)",
    color:"#fff", fontSize:"13px", fontWeight:"500",
    padding:"8px 20px", borderRadius:"20px",
    border:"1px solid rgba(255,255,255,0.12)", whiteSpace:"nowrap", pointerEvents:"none"
  });
  label.textContent = "Drag to select an area → search with Google Lens";
  overlay.appendChild(label);

  const selBox = mk("div", {}, {
    position:"fixed", border:"2px solid #4285f4",
    background:"rgba(66,133,244,0.1)", boxShadow:"0 0 0 2px rgba(66,133,244,0.2)"
  });
  overlay.appendChild(selBox);
  document.body.appendChild(overlay);

  let x0=0, y0=0, drawing=false;

  const onDown = e => {
    drawing=true; x0=e.clientX; y0=e.clientY;
    Object.assign(selBox.style,{left:x0+"px",top:y0+"px",width:"0",height:"0",display:"block"});
    label.style.display="none";
  };
  const onMove = e => {
    if(!drawing) return;
    const w=e.clientX-x0, h=e.clientY-y0;
    Object.assign(selBox.style,{
      width:Math.abs(w)+"px", height:Math.abs(h)+"px",
      left:(w<0?e.clientX:x0)+"px", top:(h<0?e.clientY:y0)+"px"
    });
  };
  const onUp = e => {
    if(!drawing) return; drawing=false;
    const rect={x:Math.min(x0,e.clientX),y:Math.min(y0,e.clientY),width:Math.abs(e.clientX-x0),height:Math.abs(e.clientY-y0)};
    cleanup();
    if(rect.width<5||rect.height<5) return;
    window.__vsCropStart = performance.now();
    console.log(`[METRICS] Interaction step: Drag-to-select completed.`);
    console.log(`[METRICS] Message passed: CAPTURE_SCREEN (1/2 async events in content script)`);
    chrome.runtime.sendMessage({type:"CAPTURE_SCREEN"}, r => {
      if(chrome.runtime.lastError||!r?.screenshot) return toast("❌ Screenshot failed.");
      crop(r.screenshot, rect);
    });
  };
  const onKey = e => { if(e.key==="Escape") cleanup(); };

  function cleanup() {
    window.removeEventListener("mousedown", onDown);
    window.removeEventListener("mousemove", onMove);
    window.removeEventListener("mouseup",   onUp);
    window.removeEventListener("keydown",   onKey);
    requestAnimationFrame(() => overlay.remove());
    window.__selectionActive=false;
  }

  // ── Crop captured screenshot to selection ──────────────────────────────────
  function crop(dataUrl, rect) {
    const img = new Image();
    img.src = dataUrl;
    img.onload = () => {
      const renderStart = performance.now();
      const s = window.devicePixelRatio||1;
      const c = document.createElement("canvas");
      c.width=rect.width*s; c.height=rect.height*s;
      c.getContext("2d").drawImage(img, rect.x*s, rect.y*s, rect.width*s, rect.height*s, 0, 0, c.width, c.height);
      const cropped = c.toDataURL("image/png");
      const cropTime = performance.now() - renderStart;
      const totalTime = performance.now() - window.__vsCropStart;
      const payloadSize = Math.round(cropped.length * 0.75 / 1024);
      console.log(`[METRICS] Image processing time (crop & render preview): ${cropTime.toFixed(2)}ms`);
      console.log(`[METRICS] Total capture workflow time: ${totalTime.toFixed(2)}ms`);
      console.log(`[METRICS] Image Payload Size: ${payloadSize} KB`);
      showCard(cropped);
    };
    img.onerror = () => toast("❌ Failed to process screenshot.");
  }

  // ── Card ───────────────────────────────────────────────────────────────────
  function showCard(cropped) {
    document.getElementById("__vc")?.remove();

    const card = mk("div",{id:"__vc"},{
      position:"fixed", bottom:"20px", right:"20px", width:"320px",
      background:"#1a1a1a", borderRadius:"18px", zIndex:"2147483646",
      boxShadow:"0 16px 56px rgba(0,0,0,0.75), 0 0 0 1px rgba(255,255,255,0.07)",
      overflow:"hidden", animation:"vsIn 0.25s cubic-bezier(0.34,1.2,0.64,1)"
    });

    // Image preview (full width, already loaded — no drag needed)
    const imgWrap = mk("div",{},{position:"relative"});
    const preview = mk("img",{src:cropped},{
      width:"100%", maxHeight:"180px", objectFit:"contain",
      background:"#111", display:"block"
    });
    imgWrap.appendChild(preview);

    // Close button
    const closeBtn = mk("button",{},{
      position:"absolute", top:"8px", right:"8px",
      width:"28px", height:"28px", borderRadius:"50%",
      background:"rgba(0,0,0,0.65)", backdropFilter:"blur(4px)",
      border:"none", color:"#ccc", fontSize:"13px",
      display:"flex", alignItems:"center", justifyContent:"center"
    });
    closeBtn.textContent="✕";
    closeBtn.onclick=()=>card.remove();
    imgWrap.appendChild(closeBtn);
    card.appendChild(imgWrap);

    // Body
    const body = mk("div",{},{padding:"14px 14px 12px"});

    // Google Lens branding row
    const brand = mk("div",{},{display:"flex", alignItems:"center", gap:"8px", marginBottom:"12px"});
    const gIcon = mk("div",{},{
      width:"28px", height:"28px", borderRadius:"50%", flexShrink:"0",
      background:"linear-gradient(135deg,#ea4335 0%,#fbbc05 33%,#34a853 66%,#4285f4 100%)",
      display:"flex", alignItems:"center", justifyContent:"center", fontSize:"14px"
    });
    gIcon.textContent="🔍";
    const brandTxt = mk("div",{},{flex:"1"});
    const bt1=mk("div",{},{fontSize:"13px",fontWeight:"600",color:"#e8eaed"});
    bt1.textContent="Ready to search";
    const bt2=mk("div",{},{fontSize:"11px",color:"#5f6368",marginTop:"1px"});
    bt2.textContent="Image captured — click to open Google Lens";
    brandTxt.append(bt1,bt2);
    brand.append(gIcon,brandTxt);
    body.appendChild(brand);

    // Chips
    const chips = mk("div",{},{display:"flex",flexWrap:"wrap",gap:"6px",marginBottom:"12px"});
    [
      "🔍 What is this?",
      "🛒 Where to buy?",
      "📝 Read the text",
      "🌍 Translate",
      "🖼 Find similar"
    ].forEach(label => {
      const chip = mk("button",{},{
        background:"#2a2a2a", border:"1px solid #333", borderRadius:"16px",
        color:"#aaa", fontSize:"11px", padding:"5px 11px",
        transition:"all 0.15s", whiteSpace:"nowrap"
      });
      chip.textContent=label;
      chip.onmouseenter=()=>{chip.style.background="#3a3a3a";chip.style.borderColor="#4285f455";chip.style.color="#e8eaed";};
      chip.onmouseleave=()=>{chip.style.background="#2a2a2a";chip.style.borderColor="#333";chip.style.color="#aaa";};
      chip.onclick=()=>doSearch(cropped, card, label.replace(/^[\S]+\s*/, ""));
      chips.appendChild(chip);
    });
    body.appendChild(chips);

    // Text input
    const inputRow = mk("div",{},{display:"flex",gap:"8px",marginBottom:"12px"});
    const inputEl = mk("input",{placeholder:"Ask a question about this image..."},{
      flex:"1",background:"#2a2a2a",border:"1px solid #333",borderRadius:"16px",
      color:"#e8eaed",fontSize:"12px",padding:"8px 12px",outline:"none",fontFamily:"inherit"
    });
    inputEl.onfocus = () => inputEl.style.borderColor = "#4285f455";
    inputEl.onblur = () => inputEl.style.borderColor = "#333";
    inputEl.onkeydown = e => { if(e.key === "Enter") doSearch(cropped, card, inputEl.value); };
    inputRow.appendChild(inputEl);
    body.appendChild(inputRow);

    // Main search button
    const searchBtn = mk("button",{},{
      width:"100%", padding:"10px",
      background:"#4285f4", border:"none", borderRadius:"22px",
      color:"#fff", fontSize:"13px", fontWeight:"600",
      display:"flex", alignItems:"center", justifyContent:"center", gap:"8px",
      transition:"background 0.2s, transform 0.1s"
    });
    searchBtn.innerHTML=`<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg> Search with Google Lens`;
    searchBtn.onmouseenter=()=>{searchBtn.style.background="#5a95f5";};
    searchBtn.onmouseleave=()=>{searchBtn.style.background="#4285f4";};
    searchBtn.onclick=()=>doSearch(cropped, card, inputEl.value);
    body.appendChild(searchBtn);

    card.appendChild(body);
    requestAnimationFrame(() => {
      document.body.appendChild(card);
      setTimeout(() => inputEl.focus(), 50);
    });
  }

  // ── Upload to Google Lens → new tab with results already loaded ────────────
  function doSearch(cropped, card, promptText = "") {
    // Show loading overlay on card
    const loadOverlay = mk("div",{},{
      position:"absolute", inset:"0", background:"rgba(0,0,0,0.6)",
      backdropFilter:"blur(6px)", display:"flex",
      alignItems:"center", justifyContent:"center",
      flexDirection:"column", gap:"8px", zIndex:"9"
    });
    loadOverlay.style.borderRadius="18px";

    const spinner = mk("div",{},{
      width:"28px", height:"28px", borderRadius:"50%",
      border:"3px solid rgba(255,255,255,0.15)",
      borderTopColor:"#4285f4",
      animation:"vsSpin 0.7s linear infinite"
    });
    if(!document.getElementById("__vs-spin")){
      const sp=document.createElement("style");
      sp.id="__vs-spin";
      sp.textContent="@keyframes vsSpin{to{transform:rotate(360deg)}}";
      document.head.appendChild(sp);
    }

    const loadTxt = mk("div",{},{color:"#e8eaed", fontSize:"13px", fontWeight:"500"});
    loadTxt.textContent="Uploading to Google Lens…";
    loadOverlay.append(spinner, loadTxt);
    card.style.position="fixed";
    card.appendChild(loadOverlay);

    console.log(`[METRICS] Message passed: SEARCH_LENS (2/2 async events in content script)`);
    chrome.runtime.sendMessage({type:"SEARCH_LENS", image:cropped, text:promptText}, (res) => {
      loadOverlay.remove();
      if(res?.error) {
        toast("❌ "+res.error);
      } else {
        // Results opened in new tab — show brief success then close card
        loadTxt.textContent="✅ Opened in Google Lens!";
        const successOverlay = mk("div",{},{
          position:"absolute", inset:"0", background:"rgba(0,0,0,0.5)",
          backdropFilter:"blur(6px)", display:"flex",
          alignItems:"center", justifyContent:"center",
          color:"#34a853", fontSize:"15px", fontWeight:"600",
          borderRadius:"18px"
        });
        successOverlay.textContent="✅ Results opened in new tab";
        requestAnimationFrame(() => {
          card.appendChild(successOverlay);
          setTimeout(() => {
            requestAnimationFrame(() => card.remove());
          }, 1200);
        });
      }
    });
  }

  // ── Helpers ────────────────────────────────────────────────────────────────
  function toast(msg) {
    const t=mk("div",{},{
      position:"fixed", bottom:"24px", left:"50%", transform:"translateX(-50%)",
      background:"#1a0808", color:"#ff6b6b", border:"1px solid #ff6b6b33",
      borderRadius:"20px", padding:"10px 20px", fontSize:"13px",
      fontFamily:"sans-serif", zIndex:"2147483647", whiteSpace:"nowrap"
    });
    t.textContent=msg;
    document.body.appendChild(t);
    setTimeout(()=>t.remove(), 4000);
  }

  function mk(tag, attrs={}, styles={}) {
    const e=document.createElement(tag);
    Object.assign(e, attrs); Object.assign(e.style, styles); return e;
  }

  window.addEventListener("mousedown", onDown);
  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup",   onUp);
  window.addEventListener("keydown",   onKey);
})();
