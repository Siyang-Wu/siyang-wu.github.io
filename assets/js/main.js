/**
 * Progressive enhancements for Siyang Wu's Academic Homepage & future subpages:
 * 1. Palette switcher (UST Blue / UST Gold / SDU Red) + Light/Dark mode toggle
 * 2. Topbar scrollspy (highlights current section while scrolling on main page;
 *    safely skips scrollspy on standalone subpages without in-page #anchors)
 * 3. BibTeX collapsible drawer & one-click email copy helper
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var STORAGE_PALETTE = "sw_palette";
  var STORAGE_THEME = "sw_theme";

  function safeGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch (e) {
      /* ignore storage errors in strict privacy modes */
    }
  }

  /* ------------------------------------------------------------------
     1. Appearance: Palette & Light/Dark Theme
     ------------------------------------------------------------------ */
  var swatches = document.querySelectorAll("[data-set-palette]");
  var themeBtn = document.getElementById("theme-toggle");
  var themeLabel = document.getElementById("theme-toggle-label");

  function normalizePalette(p) {
    if (p === "sdu") return "sdu-red";
    var valid = ["ust-blue", "ust-gold", "sdu-red"];
    return valid.indexOf(p) !== -1 ? p : "ust-blue";
  }

  function applyPalette(palette, persist) {
    var chosen = normalizePalette(palette);
    root.setAttribute("data-palette", chosen);
    swatches.forEach(function (btn) {
      var isMatch = btn.getAttribute("data-set-palette") === chosen;
      btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
    });
    if (persist) {
      safeSet(STORAGE_PALETTE, chosen);
    }
  }

  function applyTheme(theme, persist) {
    var chosen = theme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", chosen);
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", chosen === "dark" ? "true" : "false");
    }
    if (themeLabel) {
      themeLabel.textContent = chosen === "dark" ? "Light" : "Dark";
    }
    if (persist) {
      safeSet(STORAGE_THEME, chosen);
    }
  }

  applyPalette(safeGet(STORAGE_PALETTE) || root.getAttribute("data-palette") || "ust-blue", false);
  applyTheme(safeGet(STORAGE_THEME) || root.getAttribute("data-theme") || "light", false);

  swatches.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyPalette(btn.getAttribute("data-set-palette"), true);
    });
  });

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next, true);
    });
  }

  /* ------------------------------------------------------------------
     2. Topbar Scrollspy (Active Section Highlighting on Main Page)
     ------------------------------------------------------------------ */
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll(".topbar-nav a[href^='#']")
  );
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href").slice(1);
      return document.getElementById(id);
    })
    .filter(Boolean);

  function setActiveSection(id) {
    navLinks.forEach(function (link) {
      var match = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", match);
      if (match) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function updateScrollspy() {
    if (!sections.length) return;
    var scrollPos = window.scrollY + 115;
    var reachedBottom =
      window.innerHeight + Math.ceil(window.scrollY) >=
      document.documentElement.scrollHeight - 24;

    if (reachedBottom) {
      setActiveSection(sections[sections.length - 1].id);
      return;
    }

    var currentId = sections[0].id;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= scrollPos) {
        currentId = sections[i].id;
      }
    }
    setActiveSection(currentId);
  }

  if (sections.length) {
    var ticking = false;
    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(function () {
            updateScrollspy();
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", updateScrollspy, { passive: true });
    updateScrollspy();
  }

  /* ------------------------------------------------------------------
     3. BibTeX Toggle & Clipboard Copy Helpers
     ------------------------------------------------------------------ */
  document.addEventListener("click", function (event) {
    var bibBtn = event.target.closest(".bib-toggle");
    if (bibBtn) {
      var article = bibBtn.closest("article");
      var box = article ? article.querySelector(".bibtex-box") : null;
      if (box) {
        var willShow = box.hasAttribute("hidden");
        if (willShow) {
          box.removeAttribute("hidden");
        } else {
          box.setAttribute("hidden", "");
        }
        bibBtn.setAttribute("aria-expanded", willShow ? "true" : "false");
      }
      return;
    }

    var copyBtn = event.target.closest("[data-copy]");
    if (copyBtn && navigator.clipboard) {
      var text = copyBtn.getAttribute("data-copy");
      var original = copyBtn.textContent;
      navigator.clipboard.writeText(text).then(function () {
        copyBtn.textContent = "Copied";
        window.setTimeout(function () {
          copyBtn.textContent = original;
        }, 1600);
      });
    }
  });
})();
