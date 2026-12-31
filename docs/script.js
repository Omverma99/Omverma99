/* ==========================================================================
   CREW SITE — INTERACTIONS
   Gate · config rendering · copy-to-clipboard · live server status ·
   mobile nav · scroll reveal · scroll spy · rule-card glow
   ========================================================================== */

(function () {
  "use strict";

  var CFG = window.CREW_CONFIG || {};
  var SERVER = CFG.server || {};
  var ADDRESS = SERVER.address || "Omverma44.aternos.me";

  var AUTH_KEY = "crew_site_auth_v1";
  var NAME_KEY = "crew_site_name_v1";
  var STATUS_API = "https://api.mcsrvstat.us/3/" + encodeURIComponent(ADDRESS);

  /* ---------- Tiny helpers ---------- */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function setText(sel, text) {
    var el = $(sel);
    if (el) { el.textContent = text == null ? "" : String(text); }
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function decodeEntities(str) {
    var ta = document.createElement("textarea");
    ta.innerHTML = String(str || "");
    return ta.value;
  }

  function storageGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function storageSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* private mode */ }
  }
  function storageRemove(key) {
    try { window.localStorage.removeItem(key); } catch (e) { /* ignore */ }
  }

  /* ---------- Render content from config.js ---------- */

  function renderConfig() {
    var crew = CFG.crewName || "Our Crew";

    document.title = crew + " — Private Crew Site";
    $all("[data-config='crewName']").forEach(function (el) { el.textContent = crew; });

    setText("#heroTagline", CFG.tagline || "");
    setText("#heroIp", ADDRESS);
    setText("#metaAddress", ADDRESS);
    setText("#joinAddress", ADDRESS);
    setText("#detailAddress", ADDRESS);
    setText("#statusName", SERVER.name || ADDRESS);
    setText("#metaEdition", SERVER.edition || "Java Edition");
    setText("#year", String(new Date().getFullYear()));

    var panelUrl = SERVER.panelUrl || "https://aternos.org/";
    $all(".js-panel-link").forEach(function (a) { a.href = panelUrl; });

    var discordBtn = $("#discordBtn");
    if (discordBtn) {
      if (SERVER.discordInvite) {
        discordBtn.href = SERVER.discordInvite;
        discordBtn.hidden = false;
      } else {
        discordBtn.hidden = true;
      }
    }

    var versionNote = $("#versionNote");
    if (versionNote) {
      versionNote.textContent = SERVER.versionNote
        ? " The crew is running version " + SERVER.versionNote + "."
        : "";
    }

    renderRules();
  }

  function renderRules() {
    var grid = $("#rulesGrid");
    if (!grid) { return; }
    var rules = Array.isArray(CFG.rules) ? CFG.rules : [];

    grid.innerHTML = rules.map(function (rule) {
      return (
        '<article class="rule-card glass reveal">' +
          '<div class="rule-icon" aria-hidden="true">' + escapeHtml(rule.icon || "✨") + "</div>" +
          "<h3>" + escapeHtml(rule.title || "") + "</h3>" +
          "<p>" + escapeHtml(rule.text || "") + "</p>" +
        "</article>"
      );
    }).join("");
  }

  /* ---------- Toast ---------- */

  var toastEl = $("#toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) { return; }
    toastEl.textContent = message;
    toastEl.classList.add("show");
    if (toastTimer) { clearTimeout(toastTimer); }
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2400);
  }

  /* ---------- Copy to clipboard ---------- */

  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  function copyAddress(triggerEl) {
    var done = function () {
      showToast("Server address copied — see you in-game! ⛏️");
      if (triggerEl) {
        var original = triggerEl.classList.contains("copy-field-btn");
        if (original) {
          triggerEl.classList.add("copied");
          var label = triggerEl.childNodes;
          // Swap the text label briefly without touching the icon.
          var textNode = null;
          for (var i = 0; i < label.length; i++) {
            if (label[i].nodeType === Node.TEXT_NODE && label[i].textContent.trim()) {
              textNode = label[i];
              break;
            }
          }
          var oldText = textNode ? textNode.textContent : "";
          if (textNode) { textNode.textContent = " Copied!"; }
          setTimeout(function () {
            triggerEl.classList.remove("copied");
            if (textNode) { textNode.textContent = oldText; }
          }, 1600);
        }
      }
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ADDRESS).then(done).catch(function () {
        legacyCopy(ADDRESS); done();
      });
    } else {
      legacyCopy(ADDRESS); done();
    }
  }

  function initCopy() {
    $all("[data-copy='address']").forEach(function (btn) {
      btn.addEventListener("click", function () { copyAddress(btn); });
    });
  }

  /* ---------- Crew gate ---------- */

  var gate = $("#gate");
  var site = $("#site");
  var gateTitle = $("#gateTitle");
  var gateSub = $("#gateSub");
  var codeForm = $("#codeForm");
  var codeInput = $("#codeInput");
  var codeError = $("#codeError");
  var nameForm = $("#nameForm");
  var nameInput = $("#nameInput");

  function showCodeStep() {
    if (!codeForm || !nameForm) { return; }
    codeForm.hidden = false;
    nameForm.hidden = true;
    if (gateTitle) { gateTitle.textContent = "Crew members only 🔒"; }
    if (gateSub) { gateSub.textContent = "Type the secret crew code to come in."; }
    setTimeout(function () { try { codeInput.focus(); } catch (e) {} }, 60);
  }

  function showNameStep() {
    if (!codeForm || !nameForm) { return; }
    codeForm.hidden = true;
    nameForm.hidden = false;
    if (gateTitle) { gateTitle.textContent = "What should we call you?"; }
    if (gateSub) { gateSub.textContent = "Pick a nickname the whole crew will recognize."; }
    var savedName = storageGet(NAME_KEY);
    if (nameInput && savedName) { nameInput.value = savedName; }
    setTimeout(function () { try { nameInput.focus(); } catch (e) {} }, 60);
  }

  function showGate() {
    if (site) { site.hidden = true; }
    if (gate) {
      gate.hidden = false;
      gate.classList.remove("hide");
    }
    document.body.classList.add("gate-open");
    if (CFG.accessCode && String(CFG.accessCode).trim()) {
      showCodeStep();
    } else {
      showNameStep();
    }
  }

  function setGreeting(name) {
    var display = (name || "crew").trim() || "crew";
    setText("#heroName", display);
    var avatar = $("#navAvatar");
    if (avatar) { avatar.textContent = display.charAt(0).toUpperCase(); }
    var userChip = $("#navUser");
    if (userChip) { userChip.title = "Signed in as " + display; }
  }

  function enterSite(name, instant) {
    storageSet(AUTH_KEY, "yes");
    if (name) { storageSet(NAME_KEY, name); }
    setGreeting(name || storageGet(NAME_KEY) || "crew");

    document.body.classList.remove("gate-open");
    if (site) { site.hidden = false; }

    if (gate) {
      if (instant) {
        gate.classList.add("hide");
        gate.hidden = true;
      } else {
        gate.classList.add("hide");
        setTimeout(function () { gate.hidden = true; }, 480);
      }
    }
    fetchStatus();
  }

  function lockSite() {
    storageRemove(AUTH_KEY);
    if (site) { site.hidden = true; }
    if (gate) {
      gate.hidden = false;
      gate.classList.remove("hide");
    }
    document.body.classList.add("gate-open");
    if (CFG.accessCode && String(CFG.accessCode).trim()) {
      showCodeStep();
    } else {
      showNameStep();
    }
  }

  function initGate() {
    var savedAuth = storageGet(AUTH_KEY) === "yes";
    var savedName = storageGet(NAME_KEY) || "";
    var hasCode = CFG.accessCode && String(CFG.accessCode).trim();

    if (savedAuth && (savedName || !hasCode)) {
      // Returning crew member — straight in, no gate flash.
      setGreeting(savedName);
      document.body.classList.remove("gate-open");
      if (site) { site.hidden = false; }
      if (gate) { gate.classList.add("hide"); gate.hidden = true; }
      fetchStatus();
    } else {
      showGate();
    }

    if (codeForm) {
      codeForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var expected = String(CFG.accessCode || "").trim();
        var value = codeInput.value.trim();

        if (!expected) { showNameStep(); return; }

        if (value.toLowerCase() === expected.toLowerCase()) {
          if (codeError) { codeError.hidden = true; }
          var remembered = storageGet(NAME_KEY);
          if (remembered) {
            enterSite(remembered);
          } else {
            showNameStep();
          }
        } else {
          if (codeError) { codeError.hidden = false; }
          codeInput.classList.remove("shake");
          // Restart the shake animation.
          void codeInput.offsetWidth;
          codeInput.classList.add("shake");
          codeInput.select();
        }
      });
    }

    if (nameForm) {
      nameForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var name = (nameInput.value || "").trim().slice(0, 20) || "Crew member";
        enterSite(name);
      });
    }

    $all(".js-lock").forEach(function (btn) {
      btn.addEventListener("click", lockSite);
    });
  }

  /* ---------- Navigation ---------- */

  function initNav() {
    var nav = $("#nav");
    var burger = $("#burger");
    var mobileMenu = $("#mobileMenu");

    function onScroll() {
      if (nav) { nav.classList.toggle("scrolled", window.scrollY > 10); }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (burger && nav) {
      burger.addEventListener("click", function () {
        var open = nav.classList.toggle("nav-open");
        burger.setAttribute("aria-expanded", String(open));
        burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      });
    }

    if (mobileMenu && nav) {
      $all("a, button", mobileMenu).forEach(function (el) {
        el.addEventListener("click", function () {
          nav.classList.remove("nav-open");
          if (burger) { burger.setAttribute("aria-expanded", "false"); }
        });
      });
    }

    // Scroll spy for the desktop nav.
    var navAnchors = $all(".nav-links a[href^='#']");
    var linkById = {};
    navAnchors.forEach(function (a) {
      var id = a.getAttribute("href").slice(1);
      (linkById[id] = linkById[id] || []).push(a);
    });

    if ("IntersectionObserver" in window) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) { return; }
          navAnchors.forEach(function (a) { a.classList.remove("active"); });
          (linkById[entry.target.id] || []).forEach(function (a) {
            a.classList.add("active");
          });
        });
      }, { rootMargin: "-42% 0px -52% 0px" });

      ["home", "join", "rules"].forEach(function (id) {
        var section = document.getElementById(id);
        if (section) { spy.observe(section); }
      });
    }
  }

  /* ---------- Scroll reveal ---------- */

  function initReveal() {
    var els = $all(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });

    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Rule-card pointer glow ---------- */

  function initCardGlow() {
    var grid = $("#rulesGrid");
    if (!grid) { return; }
    grid.addEventListener("pointermove", function (e) {
      var card = e.target.closest ? e.target.closest(".rule-card") : null;
      if (!card) { return; }
      var rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - rect.left) + "px");
      card.style.setProperty("--my", (e.clientY - rect.top) + "px");
    });
  }

  /* ---------- Live server status (mcsrvstat.us) ---------- */

  var statusPill = $("#statusPill");
  var statusHint = $("#statusHint");
  var statusRefresh = $("#statusRefresh");
  var statusIcon = $("#serverIcon");
  var lastStatusState = "checking";

  function setPill(state, label) {
    if (!statusPill) { return; }
    statusPill.className = "status-pill is-" + state;
    statusPill.innerHTML = '<span class="dot"></span><span class="pill-text">' + escapeHtml(label) + "</span>";
  }

  function setMeta(state, text) {
    var meta = $("#metaStatus");
    if (!meta) { return; }
    meta.setAttribute("data-state", state);
    meta.textContent = text;
  }

  function setHint(text, tone) {
    if (!statusHint) { return; }
    statusHint.textContent = text || "";
    statusHint.className = "status-hint" + (tone ? " " + tone : "");
  }

  function setIcon(iconData) {
    if (!statusIcon || !iconData) { return; }
    statusIcon.classList.add("has-img");
    statusIcon.innerHTML = '<img src="' + iconData + '" alt="' + escapeHtml(SERVER.name || "Server") + ' icon" />';
  }

  function renderStatus(json) {
    var motd = (json.motd && json.motd.clean && json.motd.clean.length)
      ? decodeEntities(json.motd.clean.join(" "))
      : "";
    var version = json.version ? String(json.version) : "";
    var players = json.players || {};

    var saysNotFound = /server not found|server offline|can't connect|connection refused/i.test(motd);
    var versionBroken = !version || /error/i.test(version);
    var protocolBroken = json.protocol && json.protocol.version === -1;
    var zeroSlots = players.max === 0;

    var sleeping = json.online && (saysNotFound || protocolBroken || (versionBroken && zeroSlots));

    if (json.online && !sleeping) {
      // Real, live server.
      lastStatusState = "online";
      setPill("online", "Online");
      setMeta("online", "Online · " + (players.online || 0) + " playing");
      setText("#statusMotd", motd || "Server is up — come join!");
      setText("#statusPlayers", (players.online != null ? players.online : "?") + " / " + (players.max != null ? players.max : "?"));
      setText("#statusVersion", version || "Java Edition");
      setHint("Server is live right now. Copy the address and jump in!", "good");
      if (json.icon) { setIcon(json.icon); }
    } else if (sleeping) {
      // Aternos proxy answers, but the actual server is stopped.
      lastStatusState = "sleeping";
      setPill("sleeping", "Asleep");
      setMeta("sleeping", "Asleep — start on Aternos");
      setText("#statusMotd", "The server is stopped in the panel.");
      setText("#statusPlayers", "—");
      setText("#statusVersion", "Offline");
      setHint("Our free server sleeps when empty. Press “Start” in the Aternos panel, wait 1–2 minutes, then hit the refresh button above.", "warn");
      if (json.icon) { setIcon(json.icon); }
    } else if (json.online === false) {
      lastStatusState = "offline";
      setPill("offline", "Offline");
      setMeta("offline", "Offline");
      setText("#statusMotd", motd || "The server isn't responding.");
      setText("#statusPlayers", "—");
      setText("#statusVersion", "—");
      setHint("The address can't be reached right now. It may be starting up — check the Aternos panel, or refresh in a minute.");
    } else {
      lastStatusState = "unknown";
      setPill("unknown", "Unknown");
      setMeta("error", "Status unavailable");
      setText("#statusMotd", "Couldn't read the server status.");
      setText("#statusPlayers", "—");
      setText("#statusVersion", "—");
      setHint("The status service didn't respond — the server itself may still be fine. Copy the address and try joining directly.");
    }
  }

  function renderStatusError() {
    lastStatusState = "error";
    setPill("unknown", "Unknown");
    setMeta("error", "Status unavailable");
    setText("#statusMotd", "Status check unavailable.");
    setText("#statusPlayers", "—");
    setText("#statusVersion", "—");
    setHint("The live-status service is unreachable from this network. The server may still be up — copy the address and try in Minecraft.");
  }

  function fetchStatus() {
    if (statusRefresh) { statusRefresh.classList.add("spinning"); }
    setPill("checking", "Checking");
    setMeta("checking", "Checking…");
    setText("#statusMotd", "Pinging the server…");

    var controller = ("AbortController" in window) ? new AbortController() : null;
    var timeout = controller ? setTimeout(function () { controller.abort(); }, 9000) : null;

    fetch(STATUS_API, controller ? { signal: controller.signal, cache: "no-store" } : { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) { throw new Error("Status API responded " + res.status); }
        return res.json();
      })
      .then(function (json) { renderStatus(json); })
      .catch(function () { renderStatusError(); })
      .then(function () {
        if (timeout) { clearTimeout(timeout); }
        if (statusRefresh) {
          setTimeout(function () { statusRefresh.classList.remove("spinning"); }, 500);
        }
      });
  }

  function initStatus() {
    if (statusRefresh) {
      statusRefresh.addEventListener("click", fetchStatus);
    }
    // Gentle auto-refresh every minute while the page is open.
    setInterval(function () {
      if (!document.hidden && site && !site.hidden) { fetchStatus(); }
    }, 60000);
  }

  /* ---------- Boot ---------- */

  function init() {
    renderConfig();
    initCopy();
    initNav();
    initCardGlow();
    initReveal();
    initStatus();
    initGate(); // Gate decides whether fetchStatus() runs for the visitor.
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
