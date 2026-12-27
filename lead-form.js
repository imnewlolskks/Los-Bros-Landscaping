(() => {
  "use strict";
  const form = document.getElementById("contactQuoteForm");
  if (!form) return;
  const endpoint = String(window.LOS_BROS_LEADS?.endpoint || "").trim();
  const validEndpoint = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint);
  const preview = window.LOS_BROS_LEADS?.preview === true;
  const notice = document.getElementById("leadNotice");
  const submit = document.getElementById("quoteSubmit");
  const result = document.getElementById("leadResult");
  const status = document.getElementById("leadStatus");
  const smsDraft = document.getElementById("smsDraft");
  const copy = document.getElementById("copyQuote");
  const service = document.getElementById("serviceNeeded");
  const frequency = document.getElementById("frequencyField");
  const address = document.getElementById("propertyAddress");
  const params = new URLSearchParams(location.search);
  const aliases = {
    "lawn-mowing":"Lawn mowing","weed-pulling":"Weed pulling","hedge-trimming":"Hedge trimming",
    "weed-control":"Weed control","mulch-installation":"Mulch installation","yard-cleanup":"Yard cleanup",
    "plant-installation":"Plant installation or removal","irrigation-systems":"Irrigation repair or installation",
    "light-installation":"Landscape lighting"
  };
  const requested = (params.get("service") || "").toLowerCase();
  const match = aliases[requested] || Array.from(service.options).find(o => o.value.toLowerCase() === requested)?.value;
  if (match) service.value = match;
  try {
    const selected = sessionStorage.getItem("quoteAddress");
    if (selected) address.value = selected.slice(0,250);
    sessionStorage.removeItem("quoteAddress");
  } catch (_) {}
  if (!address.value && params.has("address")) address.value = (params.get("address") || "").slice(0,250);
  if (params.has("address")) {
    params.delete("address");
    history.replaceState(null, "", location.pathname + (params.toString() ? "?" + params.toString() : "") + location.hash);
  }
  const syncFrequency = () => {
    const recurring = service.value === "Lawn mowing";
    const extra=document.getElementById("extraServices");
    if(extra){const multiple=service.value==="Several services";extra.hidden=!multiple;extra.querySelectorAll("input").forEach(i=>i.disabled=!multiple);}
    frequency.hidden = !recurring;
    frequency.querySelector("select").disabled = !recurring;
  };
  syncFrequency();
  service.addEventListener("change", syncFrequency);
  if (validEndpoint) {
    notice.textContent = preview ? "Private preview only: use fictional details. Requests create a test row in the owner’s Google Sheet." : "Submit your request once and we'll take it from there. No separate text message is required.";
    submit.textContent = "Request my free estimate";
  }
  let message = "", lastKey = "", requestId = "", recorded = false, pending = false;
  const clean = (v,n) => String(v || "").trim().slice(0,n);
  function payload() {
    const fd = new FormData(form);
    const data=Object.fromEntries(fd);
    const extras=fd.getAll("extraService");
    if(extras.length) data.details="Requested services: "+extras.join(", ")+(data.details ? "\n"+data.details : "");
    return {name:clean(data.name,100), phone:clean(data.phone,25), address:clean(data.address,250), service:clean(data.service,100), frequency:clean(data.frequency,60), details:clean(data.details,1000), website:clean(data.website,200), origin:location.origin, source:preview ? "preview-test" : clean(params.get("utm_source") || params.get("source") || window.LOS_BROS_CAMPAIGN?.utm_source || window.LOS_BROS_CAMPAIGN?.source || "website",100), campaign:clean(params.get("utm_campaign") || window.LOS_BROS_CAMPAIGN?.utm_campaign,100)};
  }
  function prepareText(data) {
    message = ["Hello Los Bros Landscaping! I'd like a free estimate.", "", "Name: " + data.name, "Phone: " + data.phone, "Property: " + data.address, "Service: " + data.service, data.frequency && "Frequency: " + data.frequency, data.details && "Details: " + data.details].filter(Boolean).join("\n");
    const apple = /iPhone|iPad|iPod|Macintosh/i.test(navigator.userAgent);
    smsDraft.href = "sms:+12566385396" + (apple ? "&body=" : "?body=") + encodeURIComponent(message);
    result.hidden = false;
  }
  // A simple native form POST works across origins; Apps Script acknowledges with
  // a nonce-matched postMessage. Never display "saved" without that acknowledgment.
  function saveToSheet(data, id) {
    return new Promise((resolve) => {
      const iframe = document.createElement("iframe");
      iframe.name = "lead-receipt-" + id; iframe.hidden = true;
      iframe.title = "Quote submission receipt";
      const post = document.createElement("form");
      post.method = "POST"; post.action = endpoint; post.target = iframe.name; post.hidden = true;
      for (const [key,value] of Object.entries({...data, requestId:id})) {
        const field = document.createElement("input");
        field.type = "hidden"; field.name = key; field.value = value; post.append(field);
      }
      let timeout;
      const done = (saved) => { clearTimeout(timeout); window.removeEventListener("message", receive); iframe.remove(); post.remove(); resolve(saved); };
      function receive(event) {
        let host;
        try { host = new URL(event.origin).hostname; } catch (_) { return; }
        if (!(host === "script.google.com" || host.endsWith(".googleusercontent.com"))) return;
        if (event.data?.type !== "los-bros-lead" || event.data.requestId !== id) return;
        done(event.data.ok === true);
      }
      window.addEventListener("message", receive);
      document.body.append(iframe,post);
      timeout = setTimeout(() => done(false), 18000);
      try { post.submit(); } catch (_) { done(false); }
    });
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (pending || !form.reportValidity()) return;
    const data = payload();
    if (!data.name || !data.address || !data.service || data.phone.replace(/\D/g,"").length < 7) {
      status.textContent = "Please check your name, phone number, property and service.";
      result.hidden = false; smsDraft.hidden = true; copy.hidden = true; return;
    }
    if (data.website) return;
    const key = JSON.stringify(data);
    if (recorded && key === lastKey) return;
    if (key !== lastKey) {
      lastKey = key; recorded = false;
      requestId = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
    }
    prepareText(data); smsDraft.hidden = preview; copy.hidden = preview;
    if (!validEndpoint) {
      status.textContent = "Online submission is unavailable. Please text or call us using the options below.";
      return;
    }
    pending = true; submit.disabled = true; form.setAttribute("aria-busy","true");
    status.textContent = "Submitting your request…";
    smsDraft.hidden = true; copy.hidden = true;
    try {
      recorded = await saveToSheet(data, requestId);
      status.textContent = recorded
        ? (preview ? "Test request received! Check your Google Sheet for the row marked Test." : "Thanks for reaching out! We got your request and will contact you soon.")
        : (preview ? "We could not confirm the test submission. Check the Sheet and try again if needed." : "We could not confirm receipt. Try again or contact us directly by text or phone.");
      smsDraft.hidden = preview || recorded; copy.hidden = preview || recorded;
      if (recorded) submit.textContent = "Request received";
    } finally {
      pending = false; form.removeAttribute("aria-busy");
      const unchanged = JSON.stringify(payload()) === lastKey;
      submit.disabled = recorded && unchanged;
      if (!submit.disabled) submit.textContent = "Request my free estimate";
    }
  });
  form.addEventListener("input", () => {
    if (pending) return;
    if (recorded) {
      const unchanged = JSON.stringify(payload()) === lastKey;
      submit.disabled = unchanged;
      submit.textContent = unchanged ? "Request received" : "Request free estimate";
      if (!unchanged) result.hidden = true;
    }
  });
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(message); copy.textContent = "Copied"; }
    catch (_) { status.textContent = "Copy unavailable. Open the text message or call 256-638-5396."; }
  });
})();
