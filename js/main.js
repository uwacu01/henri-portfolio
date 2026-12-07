// Shared JavaScript for all six pages. Plain vanilla JS, no libraries.

// Let the CSS know JavaScript is running (used by the fade-in effect).
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", function () {
  // 1. Mobile navigation toggle
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Close the menu after choosing a link
    nav.addEventListener("click", function (event) {
      if (event.target.tagName === "A") {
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

  // 3. Public speaking: show session entries newest first.
  //    Each entry carries its date in a data-date="YYYY-MM-DD" attribute.
  //    Entries without a real date stay at the bottom.
  var list = document.getElementById("session-list");
  if (list) {
    var sessions = Array.prototype.slice.call(list.querySelectorAll(".session"));
    sessions.sort(function (a, b) {
      var dateA = a.getAttribute("data-date") || "";
      var dateB = b.getAttribute("data-date") || "";
      if (dateA === dateB) return 0;
      if (dateA === "") return 1;
      if (dateB === "") return -1;
      return dateA < dateB ? 1 : -1; // larger (newer) date first
    });
    sessions.forEach(function (session) {
      list.appendChild(session);
    });
  }

  // 4. Fade-in on scroll
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    items.forEach(function (item) {
      item.classList.add("visible");
    });
  }
});
