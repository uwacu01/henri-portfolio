
// Shared JavaScript for all portfolio pages.
// Plain vanilla JavaScript, no libraries.

document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", function () {

  // 1. Mobile site navigation
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }


  // 2. Footer year
  var year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }


  // 3. Public speaking: newest sessions first
  var sessionList = document.getElementById("session-list");

  if (sessionList) {
    var sessions = Array.prototype.slice.call(
      sessionList.querySelectorAll(".session")
    );

    sessions.sort(function (a, b) {
      var dateA = a.getAttribute("data-date") || "";
      var dateB = b.getAttribute("data-date") || "";

      if (dateA === dateB) return 0;
      if (!dateA) return 1;
      if (!dateB) return -1;

      return dateA < dateB ? 1 : -1;
    });

    sessions.forEach(function (session) {
      sessionList.appendChild(session);
    });
  }


  // 4. Fade-in on scroll
  var revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealItems.forEach(function (item) {
      observer.observe(item);
    });

  } else {
    revealItems.forEach(function (item) {
      item.classList.add("visible");
    });
  }


  // 5. Shared image viewer for display-only assignment images

  var imageTriggers = Array.prototype.slice.call(
    document.querySelectorAll(".doc-layout .shot-frame")
  ).filter(function (trigger) {
    return !trigger.closest("a") && trigger.querySelector("img");
  });

  if (imageTriggers.length) {

    var dialog = document.createElement("dialog");

    dialog.className = "image-dialog";
    dialog.setAttribute("aria-label", "Expanded image");

    dialog.innerHTML =
      '<div class="image-dialog-bar">' +
        '<p class="image-dialog-caption"></p>' +
        '<button class="image-dialog-close" type="button">' +
          'Close' +
        '</button>' +
      '</div>' +
      '<img alt="">';

    document.body.appendChild(dialog);

    var dialogImage = dialog.querySelector("img");
    var dialogCaption = dialog.querySelector(".image-dialog-caption");
    var closeButton = dialog.querySelector(".image-dialog-close");

    var lastTrigger = null;


    function closeImageViewer() {
      if (dialog.open) {
        dialog.close();
      }
    }


    function openImageViewer(trigger) {
      var image = trigger.querySelector("img");

      if (!image) return;

      lastTrigger = trigger;

      dialogImage.src = image.currentSrc || image.src;
      dialogImage.alt = image.alt || "Expanded image";

      var figure = trigger.closest("figure");
      var caption = figure
        ? figure.querySelector("figcaption")
        : null;

      dialogCaption.textContent = caption
        ? caption.textContent.trim()
        : image.alt;

      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }

      closeButton.focus();
    }


    imageTriggers.forEach(function (trigger) {

      trigger.setAttribute("tabindex", "0");
      trigger.setAttribute("role", "button");

      var image = trigger.querySelector("img");

      trigger.setAttribute(
        "aria-label",
        "Expand image: " + (image.alt || "View image")
      );

      trigger.addEventListener("click", function () {
        openImageViewer(trigger);
      });

      trigger.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openImageViewer(trigger);
        }
      });

    });


    // Close button
    closeButton.addEventListener("click", closeImageViewer);


    // Close when clicking outside the image
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        closeImageViewer();
      }
    });


    // Restore focus and clear the image after closing
    dialog.addEventListener("close", function () {
      if (lastTrigger) {
        lastTrigger.focus();
      }

      dialogImage.removeAttribute("src");
    });

  }


  // 6. Code Editor page enhancements

  var editorPage = document.querySelector(".code-editor-page");

  if (!editorPage) return;


  // 6.1. Table of contents
  var toc = editorPage.querySelector(".code-editor-toc");
  var tocToggle = editorPage.querySelector(".toc-toggle");
  var tocList = editorPage.querySelector("#editor-toc-list");

  var tocLinks = Array.prototype.slice.call(
    editorPage.querySelectorAll("#editor-toc-list a")
  );

  var sections = tocLinks.map(function (link) {
    return editorPage.querySelector(link.getAttribute("href"));
  }).filter(Boolean);


  function setTocCollapsed(collapsed) {
    if (!toc || !tocToggle || !tocList) return;

    toc.classList.toggle("is-collapsed", collapsed);

    tocToggle.setAttribute(
      "aria-expanded",
      String(!collapsed)
    );

    tocToggle.textContent = collapsed
      ? "Show contents"
      : "Hide contents";
  }


  if (toc && tocToggle && tocList) {
    var mobileLayout = window.matchMedia("(max-width: 960px)");

    setTocCollapsed(mobileLayout.matches);

    tocToggle.addEventListener("click", function () {
      setTocCollapsed(
        !toc.classList.contains("is-collapsed")
      );
    });

    mobileLayout.addEventListener("change", function (event) {
      setTocCollapsed(event.matches);
    });

    tocLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        if (mobileLayout.matches) {
          setTocCollapsed(true);
        }
      });
    });
  }


  // 6.2. Active section indication while reading
  if (sections.length && tocLinks.length) {

    var activeSectionId = "";

    var updateActiveSection = function () {
      var activationLine = Math.min(
        180,
        window.innerHeight * 0.28
      );

      var current = sections[0];
      var bestDistance = -Infinity;

      sections.forEach(function (section) {
        var top = section.getBoundingClientRect().top;

        if (top <= activationLine && top > bestDistance) {
          current = section;
          bestDistance = top;
        }
      });

      if (window.scrollY < 80) {
        current = sections[0];
      }

      if (!current || current.id === activeSectionId) return;

      activeSectionId = current.id;

      tocLinks.forEach(function (link) {
        if (
          link.getAttribute("href") === "#" + activeSectionId
        ) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };


    var activeUpdatePending = false;

    var requestActiveUpdate = function () {
      if (activeUpdatePending) return;

      activeUpdatePending = true;

      window.requestAnimationFrame(function () {
        updateActiveSection();
        activeUpdatePending = false;
      });
    };

    window.addEventListener(
      "scroll",
      requestActiveUpdate,
      { passive: true }
    );

    window.addEventListener("resize", requestActiveUpdate);
    window.addEventListener("hashchange", requestActiveUpdate);

    updateActiveSection();
  }


  // 6.3. Copy buttons for code samples

  editorPage.querySelectorAll("pre").forEach(function (pre) {

    var code = pre.querySelector("code");

    if (!code || pre.querySelector(".code-copy")) return;

    var copyButton = document.createElement("button");

    copyButton.type = "button";
    copyButton.className = "code-copy";
    copyButton.textContent = "Copy";

    copyButton.setAttribute(
      "aria-label",
      "Copy code sample"
    );

    copyButton.addEventListener("click", async function () {

      var textToCopy = code.textContent;

      try {
        if (
          !navigator.clipboard ||
          !navigator.clipboard.writeText
        ) {
          throw new Error("Clipboard API unavailable");
        }

        await navigator.clipboard.writeText(textToCopy);

        copyButton.textContent = "Copied";

        copyButton.setAttribute(
          "aria-label",
          "Code copied"
        );

      } catch (error) {

        copyButton.textContent = "Unavailable";

        copyButton.setAttribute(
          "aria-label",
          "Clipboard access unavailable; select the code to copy it"
        );
      }

      window.setTimeout(function () {
        copyButton.textContent = "Copy";

        copyButton.setAttribute(
          "aria-label",
          "Copy code sample"
        );
      }, 2200);

    });

    pre.appendChild(copyButton);

  });

});
