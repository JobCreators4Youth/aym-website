// Google Analytics 4 — replace the ID below with your own, then leave it alone.
(function () {
  "use strict";

  var MEASUREMENT_ID = "G-RVPCPC1DV8";
  var enabled = /^G-[A-Z0-9]{8,}$/.test(MEASUREMENT_ID);

  if (enabled) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", MEASUREMENT_ID, { send_page_view: true });
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(MEASUREMENT_ID);
    document.head.appendChild(script);
  }

  window.aymTrack = function (name, params) {
    if (!enabled || typeof window.gtag !== "function") return;
    window.gtag("event", name, params || {});
  };
})();

// AYM site — small progressive enhancements (no dependencies)
(function () {
  "use strict";

  function gaPage() {
    return window.location.pathname.split("/").pop() || "index.html";
  }

  function gaLabel(element) {
    var text = (element.textContent || element.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim();
    return text.slice(0, 80) || "(no label)";
  }

  window.aymTrack("page_ready", { page: gaPage() });

  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!target || !target.closest) return;
    var link = target.closest("a");
    if (link) {
      var href = link.getAttribute("href") || "";
      var type = "internal";
      if (/^mailto:/i.test(href)) type = "email";
      else if (/^tel:/i.test(href)) type = "phone";
      else if (href.charAt(0) === "#") type = "anchor";
      else if (/^https?:\/\//i.test(href) && link.hostname !== window.location.hostname) type = "external";
      window.aymTrack("link_click", {
        page: gaPage(),
        link_type: type,
        link_text: gaLabel(link),
        link_url: href.slice(0, 120)
      });
    }
    var button = target.closest("button");
    if (button) {
      window.aymTrack("button_click", {
        page: gaPage(),
        button_text: gaLabel(button)
      });
    }
  });

  var scrollMarks = [25, 50, 75, 90];
  var scrollSeen = {};
  window.addEventListener("scroll", function () {
    var height = document.documentElement.scrollHeight - window.innerHeight;
    if (height <= 0) return;
    var percent = Math.round((window.pageYOffset / height) * 100);
    scrollMarks.forEach(function (mark) {
      if (percent >= mark && !scrollSeen[mark]) {
        scrollSeen[mark] = true;
        window.aymTrack("scroll_depth", { page: gaPage(), percent: mark });
      }
    });
  }, { passive: true });

  // Mobile navigation toggle
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Focus-area chips -> switch the displayed focus panel (landing page)
  var chips = document.querySelectorAll("[data-focus]");
  if (chips.length) {
    var panels = document.querySelectorAll("[data-focus-panel]");
    function activateFocusTab(chip, moveFocus) {
      var key = chip.getAttribute("data-focus");
      window.aymTrack("focus_tab_select", { page: gaPage(), tab: key });
      chips.forEach(function (c) {
        var active = c === chip;
        c.classList.toggle("is-active", active);
        c.setAttribute("aria-selected", active ? "true" : "false");
        c.tabIndex = active ? 0 : -1;
      });
      panels.forEach(function (p) {
        p.hidden = p.getAttribute("data-focus-panel") !== key;
      });
      if (moveFocus) chip.focus();
    }

    chips.forEach(function (chip, index) {
      chip.addEventListener("click", function () {
        activateFocusTab(chip, false);
      });
      chip.addEventListener("keydown", function (event) {
        var nextIndex = index;
        if (event.key === "ArrowRight") nextIndex = (index + 1) % chips.length;
        else if (event.key === "ArrowLeft") nextIndex = (index - 1 + chips.length) % chips.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = chips.length - 1;
        else return;
        event.preventDefault();
        activateFocusTab(chips[nextIndex], true);
      });
    });
  }

  // Homepage hero carousel: each slide has one clear action.
  var heroCarousel = document.querySelector(".hero-carousel");
  if (heroCarousel) {
    var heroSlides = Array.prototype.slice.call(heroCarousel.querySelectorAll("[data-hero-slide]"));
    var heroDots = Array.prototype.slice.call(heroCarousel.querySelectorAll("[data-hero-to]"));
    var heroRotationButton = heroCarousel.querySelector("[data-hero-rotation]");
    var heroIndex = 0;
    var heroRotation = true;
    var heroTimer = null;

    function updateHeroRotationButton() {
      if (!heroRotationButton) return;
      heroRotationButton.textContent = heroRotation ? "Ⅱ" : "▶";
      heroRotationButton.setAttribute("aria-label", heroRotation ? "Pause automatic slide rotation" : "Start automatic slide rotation");
    }

    function scheduleHeroAdvance() {
      window.clearTimeout(heroTimer);
      if (!heroRotation || document.hidden) return;
      heroTimer = window.setTimeout(function () {
        showHeroSlide(heroIndex + 1);
        scheduleHeroAdvance();
      }, 6500);
    }

    function showHeroSlide(nextIndex) {
      heroIndex = (nextIndex + heroSlides.length) % heroSlides.length;
      heroSlides.forEach(function (slide, index) {
        var active = index === heroIndex;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", active ? "false" : "true");
        slide.toggleAttribute("inert", !active);
      });
      heroDots.forEach(function (dot, index) {
        var active = index === heroIndex;
        dot.classList.toggle("is-active", active);
        if (active) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
      scheduleHeroAdvance();
    }

    heroRotationButton.addEventListener("click", function () {
      heroRotation = !heroRotation;
      window.aymTrack("hero_control", { page: gaPage(), action: heroRotation ? "play" : "pause" });
      updateHeroRotationButton();
      scheduleHeroAdvance();
    });
    heroCarousel.querySelector("[data-hero-prev]").addEventListener("click", function () {
      window.aymTrack("hero_control", { page: gaPage(), action: "previous" });
      showHeroSlide(heroIndex - 1);
    });
    heroCarousel.querySelector("[data-hero-next]").addEventListener("click", function () {
      window.aymTrack("hero_control", { page: gaPage(), action: "next" });
      showHeroSlide(heroIndex + 1);
    });
    heroDots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        window.aymTrack("hero_control", { page: gaPage(), action: "dot", slide: Number(dot.getAttribute("data-hero-to")) + 1 });
        showHeroSlide(Number(dot.getAttribute("data-hero-to")));
      });
    });
    heroCarousel.addEventListener("focusin", function (event) {
      if (event.target !== heroRotationButton && heroRotation) {
        heroRotation = false;
        updateHeroRotationButton();
        window.clearTimeout(heroTimer);
      }
    });
    document.addEventListener("visibilitychange", scheduleHeroAdvance);
    heroCarousel.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showHeroSlide(heroIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showHeroSlide(heroIndex + 1);
      }
    });
    updateHeroRotationButton();
    scheduleHeroAdvance();
  }

  // ---- Donation: amount + payment method -------------------------------
  var tierInput = document.querySelector("[data-tier-input]");
  var methodCta = document.querySelector("[data-method-cta]");
  var ctaNote = document.querySelector("[data-cta-note]");
  var tiers = document.querySelectorAll("[data-tier]");

  function selectedAmount() {
    if (tierInput && tierInput.value) {
      return { label: "$" + tierInput.value, isMonthly: false };
    }
    var sel = document.querySelector("[data-tier].is-active");
    if (!sel) return { label: "", isMonthly: false };
    var a = sel.getAttribute("data-amount") || "";
    if (a.toLowerCase() === "monthly") return { label: "", isMonthly: true };
    if (!a) return { label: "", isMonthly: false };
    return { label: a.charAt(0) === "$" ? a : "$" + a, isMonthly: false };
  }

  function paymentHref(m, amt) {
    var href = m ? (m.getAttribute("data-href") || "#") : "#";
    if (!href || href === "#") return href;
    if (m.getAttribute("data-method") !== "paypal") return href;
    var numeric = amt.label.replace(/[^0-9.]/g, "");
    if (!/^\d+(\.\d{1,2})?$/.test(numeric)) return href;
    var sep = href.indexOf("?") === -1 ? "?" : "&";
    return href + sep + "amount=" + encodeURIComponent(numeric) + "&currency_code=USD";
  }

  function refreshCta() {
    if (!methodCta) return;
    var m = document.querySelector("[data-method].is-active");
    var name = m ? m.getAttribute("data-name") : "";
    var amt = selectedAmount();
    var part = amt.isMonthly ? "monthly " : (amt.label ? amt.label + " " : "");
    methodCta.textContent = ("Donate " + part + "with " + name).replace(/\s+/g, " ").trim();
    methodCta.setAttribute("data-href", paymentHref(m, amt));
    if (ctaNote) ctaNote.hidden = true;
  }

  tiers.forEach(function (t) {
    t.addEventListener("click", function () {
      var a = t.getAttribute("data-amount") || "";
      window.aymTrack("donate_amount_select", { page: gaPage(), amount: a || "custom" });
      // Keep every tier with the same amount highlighted (hero picker + full list)
      tiers.forEach(function (x) {
        x.classList.toggle("is-active", x.getAttribute("data-amount") === a);
      });
      if (tierInput) tierInput.value = (a.toLowerCase() === "monthly") ? "" : a.replace(/[^0-9.]/g, "");
      refreshCta();
    });
  });

  if (tierInput) {
    tierInput.addEventListener("input", function () {
      if (tierInput.value) {
        tiers.forEach(function (x) { x.classList.remove("is-active"); });
      }
      refreshCta();
    });
    tierInput.addEventListener("change", function () {
      if (tierInput.value) {
        window.aymTrack("donate_amount_select", { page: gaPage(), amount: "custom" });
      }
    });
  }

  var methodBtns = document.querySelectorAll("[data-method]");
  var paymentDialog = document.querySelector("[data-payment-dialog]");
  var paymentBody = paymentDialog && paymentDialog.querySelector("[data-payment-body]");
  var paymentTitle = paymentDialog && paymentDialog.querySelector("[data-payment-title]");
  var paymentAction = paymentDialog && paymentDialog.querySelector("[data-payment-action]");

  function openPaymentDetails() {
    var method = document.querySelector("[data-method].is-active");
    if (!method || !paymentDialog || !paymentBody) return;
    var key = method.getAttribute("data-method");
    var panel = document.querySelector('[data-method-panel="' + key + '"]');
    var amount = selectedAmount();
    var amountText = amount.isMonthly ? "Monthly gift" : (amount.label || "Your chosen amount");
    paymentTitle.textContent = method.getAttribute("data-name") + " donation";
    paymentBody.replaceChildren();
    var amountLine = document.createElement("p");
    amountLine.className = "payment-dialog__amount";
    amountLine.textContent = amountText;
    paymentBody.appendChild(amountLine);
    if (panel) paymentBody.appendChild(panel.cloneNode(true));

    var href = method.getAttribute("data-href") || "#";
    var hasLink = href !== "#";
    paymentAction.hidden = !hasLink;
    paymentAction.href = hasLink ? paymentHref(method, amount) : "mailto:info@aym-inc.org?subject=" + encodeURIComponent("AYM donation - " + method.getAttribute("data-name"));
    paymentAction.textContent = hasLink ? (key === "crypto" ? "Open in wallet" : "Continue with " + method.getAttribute("data-name")) : "Email AYM about giving";
    if (!hasLink) paymentAction.hidden = false;
    if (paymentDialog.showModal) paymentDialog.showModal();
    else paymentDialog.setAttribute("open", "");
  }

  if (methodBtns.length) {
    var methodPanels = document.querySelectorAll("[data-method-panel]");
    methodBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-method");
        window.aymTrack("donate_method_select", { page: gaPage(), method: key });
        methodBtns.forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        methodPanels.forEach(function (p) {
          p.hidden = p.getAttribute("data-method-panel") !== key;
        });
        refreshCta();
        openPaymentDetails();
      });
    });
  }

  if (methodCta) {
    methodCta.addEventListener("click", function (e) {
      e.preventDefault();
      var method = document.querySelector("[data-method].is-active");
      window.aymTrack("donate_cta_click", {
        page: gaPage(),
        method: method ? method.getAttribute("data-method") : "none",
        amount: selectedAmount().label || (selectedAmount().isMonthly ? "monthly" : "none")
      });
      openPaymentDetails();
    });
  }

  if (paymentDialog) {
    paymentDialog.querySelectorAll("[data-payment-close]").forEach(function (button) {
      button.addEventListener("click", function () { paymentDialog.close ? paymentDialog.close() : paymentDialog.removeAttribute("open"); });
    });
    paymentDialog.addEventListener("click", function (event) {
      if (event.target === paymentDialog) {
        if (paymentDialog.close) paymentDialog.close();
        else paymentDialog.removeAttribute("open");
      }
      var continueLink = event.target.closest("[data-payment-action]");
      if (continueLink) {
        var chosen = document.querySelector("[data-method].is-active");
        var chosenAmount = selectedAmount();
        window.aymTrack("donate_continue_click", {
          page: gaPage(),
          method: chosen ? chosen.getAttribute("data-method") : "none",
          amount: chosenAmount.label || (chosenAmount.isMonthly ? "monthly" : "none")
        });
      }
      var copy = event.target.closest("[data-copy]");
      if (copy) {
        var value = copy.getAttribute("data-copy") || "";
        var note = paymentDialog.querySelector("[data-copy-note]");
        function copied(ok) {
          if (note) { note.hidden = false; note.textContent = ok ? "Address copied." : "Copy failed. You can select and copy the address above."; }
          if (ok) copy.textContent = "Copied";
        }
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(value).then(function () { copied(true); }, function () { copied(false); });
        else {
          var field = document.createElement("textarea"); field.value = value; field.style.position = "fixed"; field.style.opacity = "0"; document.body.appendChild(field); field.select();
          var ok = false; try { ok = document.execCommand("copy"); } catch (err) {} document.body.removeChild(field); copied(ok);
        }
      }
    });
  }

  refreshCta();

  // Tabs (generic) — group defaults to the ungrouped set
  var tabButtons = document.querySelectorAll("[data-tab]");
  if (tabButtons.length) {
    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        window.aymTrack("tab_select", { page: gaPage(), tab: btn.getAttribute("data-tab") });
        var group = btn.getAttribute("data-tab-group");
        var btns = group
          ? document.querySelectorAll('[data-tab][data-tab-group="' + group + '"]')
          : document.querySelectorAll("[data-tab]:not([data-tab-group])");
        var pnls = group
          ? document.querySelectorAll('[data-tab-panel][data-tab-group="' + group + '"]')
          : document.querySelectorAll("[data-tab-panel]:not([data-tab-group])");
        btns.forEach(function (b) { b.classList.remove("is-active"); });
        pnls.forEach(function (p) {
          p.hidden = p.getAttribute("data-tab-panel") !== btn.getAttribute("data-tab");
        });
        btn.classList.add("is-active");
      });
    });
  }

  // Demo forms: prevent real submission, show a friendly confirmation
  document.querySelectorAll("form[data-demo]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      window.aymTrack("form_submit", { page: gaPage(), form: "demo", status: "submitted" });
      var note = form.querySelector("[data-form-note]");
      if (note) {
        note.hidden = false;
        note.textContent = "Thanks — this is a demo form. In the live build this sends through your chosen form service.";
      }
    });
  });

  // Web3Forms: send enquiries without leaving the page
  document.querySelectorAll("form[data-web3forms]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var formName = form.getAttribute("data-form-name") || form.id || gaPage();
      window.aymTrack("form_submit", { page: gaPage(), form: formName, status: "attempt" });
      var note = form.querySelector("[data-form-note]");
      var button = form.querySelector('button[type="submit"]');
      var original = button ? button.textContent : "";
      var payload = {};
      new FormData(form).forEach(function (value, key) {
        payload[key] = value;
      });
      if (note) {
        note.hidden = false;
        note.textContent = "Sending your message…";
      }
      if (button) {
        button.disabled = true;
        button.textContent = "Sending…";
      }
      fetch(form.getAttribute("action"), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (response) {
          return response.json().catch(function () { return {}; }).then(function (json) {
            return { ok: response.ok, json: json };
          });
        })
        .then(function (result) {
          if (!result.ok || !result.json.success) {
            throw new Error(result.json.message || "Submission failed");
          }
          form.reset();
          window.aymTrack("form_submit", { page: gaPage(), form: formName, status: "success" });
          window.aymTrack("form_submit_success", { page: gaPage(), form: formName });
          if (note) {
            note.textContent = form.getAttribute("data-success-note") || "Thanks! Your message has been sent. We'll get back to you soon.";
          }
        })
        .catch(function () {
          window.aymTrack("form_submit", { page: gaPage(), form: formName, status: "error" });
          if (note) {
            note.textContent = "Sorry, something went wrong. Please email info@aym-inc.org directly.";
          }
        })
        .finally(function () {
          if (button) {
            button.disabled = false;
            button.textContent = original;
          }
        });
    });
  });

  // Chip filters: reveal cards whose data-role tag matches the chosen filter
  document.querySelectorAll("[data-filters]").forEach(function (group) {
    var scope = group.closest("section") || document;
    var list = scope.querySelector("[data-filter-list]");
    var btns = group.querySelectorAll("[data-filter]");
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        btns.forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
        var f = b.getAttribute("data-filter");
        window.aymTrack("filter_select", { page: gaPage(), filter: f });
        if (!list) return;
        list.querySelectorAll("[data-role]").forEach(function (card) {
          var tags = (card.getAttribute("data-role") || "").split(/\s+/);
          card.hidden = !(f === "all" || tags.indexOf(f) !== -1);
        });
      });
    });
  });

  // Demo actions (store cart / load-more): explain instead of a dead click
  document.querySelectorAll("[data-demo-msg]").forEach(function (b) {
    b.addEventListener("click", function () {
      window.aymTrack("demo_action", { page: gaPage(), action: (b.getAttribute("data-demo-msg") || "").slice(0, 80) });
      var scope = b.closest("section") || document;
      var note = scope.querySelector("[data-demo-note]");
      if (note) {
        note.hidden = false;
        note.textContent = b.getAttribute("data-demo-msg");
      }
    });
  });

  // Copy-to-clipboard buttons (crypto address)
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      window.aymTrack("copy_click", { page: gaPage(), item: "donation_address" });
      var text = btn.getAttribute("data-copy") || "";
      var panel = btn.closest("[data-method-panel]") || document;
      var note = panel.querySelector("[data-copy-note]");
      function done(ok) {
        if (note) {
          note.hidden = false;
          note.textContent = ok
            ? "Address copied."
            : "Copy failed - select the address and copy it manually.";
        }
        if (ok) {
          var label = btn.textContent;
          btn.textContent = "Copied";
          setTimeout(function () { btn.textContent = label; }, 1800);
        }
      }
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-1000px";
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta);
        done(ok);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
      } else {
        fallback();
      }
    });
  });

  // ---- Multi-step application form (volunteer) --------------------------
  document.querySelectorAll("form[data-apply]").forEach(function (form) {
    var panels = Array.prototype.slice.call(form.querySelectorAll(".apply__panel[data-step]"));
    var indicators = Array.prototype.slice.call(form.querySelectorAll("[data-step-indicator]"));
    var bar = form.querySelector("[data-apply-bar]");
    var back = form.querySelector("[data-apply-back]");
    var next = form.querySelector("[data-apply-next]");
    var submit = form.querySelector("[data-apply-submit]");
    var errorBox = form.querySelector("[data-apply-error]");
    var saved = form.querySelector("[data-apply-saved]");
    var review = form.querySelector("[data-review]");
    var done = document.querySelector("[data-apply-done]");
    var card = form.closest(".container") || document;
    var total = panels.length;
    var current = 0;
    var storeKey = "aym-volunteer-application";
    var saveTimer = null;

    if (!total) return;

    function escapeHtml(s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }

    function ageFrom(v) {
      var d = new Date(v);
      if (isNaN(d)) return null;
      var t = new Date();
      var age = t.getFullYear() - d.getFullYear();
      var m = t.getMonth() - d.getMonth();
      if (m < 0 || (m === 0 && t.getDate() < d.getDate())) age--;
      return age;
    }

    function clearError(wrapper) {
      wrapper.classList.remove("is-invalid");
      var e = wrapper.querySelector(".field__error");
      if (e) e.remove();
    }

    function appendError(wrapper, msg) {
      if (wrapper.querySelector(".field__error")) return;
      var span = document.createElement("span");
      span.className = "field__error";
      span.textContent = msg;
      wrapper.appendChild(span);
    }

    function validatePanel(panel) {
      var ok = true;
      var firstBad = null;
      var nodes = panel.querySelectorAll("input, select, textarea");
      Array.prototype.forEach.call(nodes, function (el) {
        var wrapper = el.closest("label") || el.closest(".choice-group") || el.parentNode;
        if (el.type !== "radio") clearError(wrapper);
        if (el.type === "radio") return;
        var val = (el.value || "").trim();
        var msg = "";
        if (el.type === "checkbox") {
          if (el.required && !el.checked) msg = "This box is required.";
        } else if (el.required && !val) {
          msg = "This field is required.";
        } else if (val && el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          msg = "Enter a valid email address.";
        } else if (val && el.type === "url" && !/^https?:\/\/.+/i.test(val)) {
          msg = "Enter a valid URL starting with http:// or https://.";
        } else if (val && el.getAttribute("data-minchars") && val.length < (+el.getAttribute("data-minchars"))) {
          msg = el.getAttribute("data-error") || ("Please write at least " + el.getAttribute("data-minchars") + " characters.");
        } else if (val && el.getAttribute("data-minage") && ageFrom(val) < (+el.getAttribute("data-minage"))) {
          msg = el.getAttribute("data-error") || ("You must be at least " + el.getAttribute("data-minage") + " years old.");
        }
        if (msg) { wrapper.classList.add("is-invalid"); appendError(wrapper, msg); ok = false; firstBad = firstBad || el; }
      });
      // required radio groups
      Array.prototype.forEach.call(panel.querySelectorAll(".choice-group"), function (grp) {
        var radios = grp.querySelectorAll('input[type="radio"]');
        if (!radios.length) return;
        var required = Array.prototype.some.call(radios, function (r) { return r.required; });
        if (!required) return;
        var checked = Array.prototype.some.call(radios, function (r) { return r.checked; });
        if (!checked) { grp.classList.add("is-invalid"); appendError(grp, "Please choose an option."); ok = false; firstBad = firstBad || radios[0]; }
      });
      if (firstBad && !firstBad.closest("[hidden]")) firstBad.focus();
      return ok;
    }

    function show(index, opts) {
      opts = opts || {};
      current = Math.max(0, Math.min(total - 1, index));
      panels.forEach(function (p, i) { p.hidden = i !== current; p.classList.toggle("is-active", i === current); });
      indicators.forEach(function (ind, i) {
        ind.classList.toggle("is-active", i === current);
        ind.classList.toggle("is-done", i < current);
      });
      if (bar) bar.style.width = Math.round(((current + 1) / total) * 100) + "%";
      if (back) back.hidden = current === 0;
      if (next) next.hidden = current === total - 1;
      if (submit) submit.hidden = current !== total - 1;
      if (errorBox) errorBox.hidden = true;
      if (current === total - 1) buildReview();
      if (opts.scroll !== false) {
        var top = form.getBoundingClientRect().top + window.pageYOffset - 90;
        window.scrollTo({ top: top, behavior: "smooth" });
      }
    }

    function updateCounts() {
      Array.prototype.forEach.call(form.querySelectorAll("textarea[data-minchars]"), function (t) {
        var out = form.querySelector('[data-count-for="' + t.name + '"]');
        if (out) out.textContent = t.value.length + " characters";
      });
    }

    function collect() {
      var data = {};
      Array.prototype.forEach.call(form.querySelectorAll("input, select, textarea"), function (el) {
        if (!el.name) return;
        if (el.type === "checkbox") {
          if (form.querySelectorAll('[name="' + el.name + '"]').length > 1) {
            if (!Array.isArray(data[el.name])) data[el.name] = [];
            if (el.checked) data[el.name].push(el.value);
          } else {
            data[el.name] = el.checked;
          }
        } else if (el.type === "radio") {
          if (el.checked) data[el.name] = el.value;
        } else {
          data[el.name] = el.value;
        }
      });
      return data;
    }

    function buildReview() {
      if (!review) return;
      var data = collect();
      var map = {
        first: "First name", last: "Last name", email: "Email", phone: "Phone",
        country: "Country", city: "City / region", dob: "Date of birth",
        role: "Preferred role", experience: "Experience", portfolio: "Portfolio",
        commitment: "Time commitment", mode: "Volunteer type", start: "Start date", timezone: "Time zone",
        why: "Motivation", heard: "Heard about us", refname: "Reference name", refemail: "Reference email"
      };
      var html = "";
      Object.keys(map).forEach(function (k) {
        var v = data[k];
        if (v === undefined || v === "" || v === false) return;
        html += '<div class="review__row"><dt>' + escapeHtml(map[k]) + "</dt><dd>" + escapeHtml(String(v)) + "</dd></div>";
      });
      var skills = Array.prototype.slice.call(form.querySelectorAll('[name="skills"]:checked')).map(function (c) { return c.value; });
      if (skills.length) html += '<div class="review__row"><dt>Skills</dt><dd>' + escapeHtml(skills.join(", ")) + "</dd></div>";
      html += '<div class="review__row"><dt>Consents</dt><dd>' +
        (data.consent_bg && data.consent_coc ? "Background check &amp; code of conduct accepted" : "Not yet accepted") +
        "</dd></div>";
      review.innerHTML = html;
    }

    function persist() {
      try { localStorage.setItem(storeKey, JSON.stringify(collect())); } catch (e) { return; }
      if (saved) { saved.hidden = false; saved.textContent = "Draft saved"; }
    }

    function restore() {
      var raw = null;
      try { raw = localStorage.getItem(storeKey); } catch (e) { return; }
      if (!raw) return;
      var data;
      try { data = JSON.parse(raw); } catch (e) { return; }
      Object.keys(data).forEach(function (k) {
        var el = form.querySelector('[name="' + k + '"]');
        if (!el) return;
        if (el.type === "checkbox") {
          if (Array.isArray(data[k])) {
            Array.prototype.forEach.call(form.querySelectorAll('[name="' + k + '"]'), function (c) {
              c.checked = data[k].indexOf(c.value) !== -1;
            });
          } else {
            el.checked = !!data[k];
          }
        } else if (el.type === "radio") {
          var val = data[k];
          Array.prototype.forEach.call(form.querySelectorAll('[name="' + k + '"]'), function (rr) {
            if (rr.value === val) rr.checked = true;
          });
        } else { el.value = data[k]; }
      });
      if (saved) { saved.hidden = false; saved.textContent = "Draft restored"; }
      updateCounts();
    }

    function schedulePersist() {
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(persist, 350);
    }

    // events
    if (next) next.addEventListener("click", function () {
      if (validatePanel(panels[current])) {
        window.aymTrack("volunteer_step", { page: gaPage(), step: current + 2, total: total });
        show(current + 1);
      } else {
        window.aymTrack("volunteer_validation_error", { page: gaPage(), step: current + 1 });
        if (errorBox) { errorBox.hidden = false; errorBox.textContent = "Please fix the highlighted fields before continuing."; }
      }
    });
    if (back) back.addEventListener("click", function () {
      window.aymTrack("volunteer_step", { page: gaPage(), step: current, total: total });
      show(current - 1);
    });
    indicators.forEach(function (ind, i) {
      ind.addEventListener("click", function () {
        if (i < current) {
          window.aymTrack("volunteer_step", { page: gaPage(), step: i + 1, total: total });
          show(i);
        }
      });
    });

    form.addEventListener("input", function (e) {
      if (e.target.tagName === "TEXTAREA") updateCounts();
      schedulePersist();
    });
    form.addEventListener("change", schedulePersist);
    form.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && e.target.tagName !== "TEXTAREA" && current < total - 1) {
        e.preventDefault();
        if (next) next.click();
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var badIndex = -1;
      for (var i = 0; i < total; i++) {
        if (!validatePanel(panels[i])) { badIndex = i; break; }
      }
      if (badIndex > -1) {
        window.aymTrack("volunteer_validation_error", { page: gaPage(), step: badIndex + 1 });
        show(badIndex, { scroll: true });
        if (errorBox) { errorBox.hidden = false; errorBox.textContent = "Please fix the highlighted fields before submitting."; }
        var bad = panels[badIndex].querySelector(".is-invalid input, .is-invalid select, .is-invalid textarea");
        if (bad) bad.focus();
        return;
      }
      var data = collect();
      var reference = "AYM-VOL-" + Date.now().toString(36).toUpperCase();
      var payload = {};
      Object.keys(data).forEach(function (key) {
        var value = data[key];
        if (key === "botcheck") {
          if (value) payload[key] = "on";
          return;
        }
        if (Array.isArray(value)) value = value.join(", ");
        else if (value === true) value = "Yes";
        else if (value === false) value = "No";
        payload[key] = value;
      });
      payload.reference = reference;
      window.aymTrack("volunteer_application_submit", { page: gaPage(), status: "attempt", steps: total });
      var originalLabel = submit ? submit.textContent : "";
      if (submit) { submit.disabled = true; submit.textContent = "Sending…"; }
      if (errorBox) errorBox.hidden = true;
      fetch(form.getAttribute("action") || "https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (response) {
          return response.json().catch(function () { return {}; }).then(function (json) {
            if (!response.ok || !json.success) throw new Error(json.message || "Submission failed");
            return json;
          });
        })
        .then(function () {
          try { localStorage.removeItem(storeKey); } catch (err) {}
          window.aymTrack("volunteer_application_submit", { page: gaPage(), status: "success", steps: total });
          window.aymTrack("volunteer_application_success", { page: gaPage(), steps: total });
          if (done) {
            form.hidden = true;
            done.hidden = false;
            var nameEl = done.querySelector("[data-apply-name]");
            if (nameEl) nameEl.textContent = data.first || "friend";
            var emailEl = done.querySelector("[data-apply-email]");
            if (emailEl) emailEl.textContent = data.email || "your email";
            var refEl = done.querySelector("[data-apply-ref]");
            if (refEl) refEl.textContent = reference;
            var top = done.getBoundingClientRect().top + window.pageYOffset - 90;
            window.scrollTo({ top: top, behavior: "smooth" });
          }
        })
        .catch(function () {
          window.aymTrack("volunteer_application_submit", { page: gaPage(), status: "error", steps: total });
          if (submit) { submit.disabled = false; submit.textContent = originalLabel; }
          if (errorBox) {
            errorBox.hidden = false;
            errorBox.textContent = "Sorry, we couldn't send your application. Please try again or email info@aym-inc.org directly.";
          }
        });
    });

    restore();
    updateCounts();
    show(0, { scroll: false });
  });

  // Year in footer
  var y = document.querySelector("[data-year]");
  if (y) { y.textContent = new Date().getFullYear(); }
})();
