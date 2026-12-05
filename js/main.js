(function () {
  "use strict";

  // Footer year
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile menu toggle
  var menuToggle = document.getElementById("menuToggle");
  var mobileNav = document.getElementById("mobileNav");

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", function () {
      var isOpen = mobileNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mobileNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Header shadow once the page has scrolled
  var header = document.getElementById("siteHeader");
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 8) header.classList.add("is-scrolled");
      else header.classList.remove("is-scrolled");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Scroll-reveal animations
  var revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && revealEls.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
  }

  // Safety net: a fast scroll, a restored tab, or any observer edge case
  // should never leave real content permanently invisible — anything still
  // unrevealed shortly after load gets shown regardless.
  window.setTimeout(function () {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
  }, 1800);

  // Render Lucide icons once the library has loaded
  function renderIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }
  if (window.lucide) renderIcons();
  else window.addEventListener("load", renderIcons);

  // Hero background video(s) — play quietly behind the doctor's photo and
  // intro copy. With more than one clip, they crossfade into each other
  // once the active one finishes, looping through the set forever; with
  // just one, it simply loops as before. Either way, playback pauses
  // whenever the hero scrolls off-screen so it never burns battery or
  // bandwidth for a visitor who has scrolled past it.
  var heroVideos = Array.prototype.slice.call(document.querySelectorAll(".hero-video-bg"));
  if (heroVideos.length > 1) {
    heroVideos.forEach(function (v) { v.loop = false; });
    var heroIndex = heroVideos.findIndex(function (v) { return v.classList.contains("is-active"); });
    if (heroIndex < 0) heroIndex = 0;

    function showHeroVideo(i) {
      heroVideos.forEach(function (v, vi) {
        if (vi === i) {
          v.classList.add("is-active");
          v.currentTime = 0;
          v.play().catch(function () {});
        } else {
          v.classList.remove("is-active");
        }
      });
    }

    heroVideos.forEach(function (v) {
      v.addEventListener("ended", function () {
        heroIndex = (heroIndex + 1) % heroVideos.length;
        showHeroVideo(heroIndex);
      });
    });
  }

  if (heroVideos.length && "IntersectionObserver" in window) {
    var heroVideoObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          heroVideos.forEach(function (v) {
            if (!entry.isIntersecting) { v.pause(); return; }
            if (heroVideos.length === 1 || v.classList.contains("is-active")) {
              v.play().catch(function () {});
            }
          });
        });
      },
      { rootMargin: "100px" }
    );
    heroVideoObserver.observe(heroVideos[0].closest(".hero"));
  }
})();
