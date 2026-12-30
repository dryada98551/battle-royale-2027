(function () {
  var root = document.documentElement;
  var reveals = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  var hint = document.getElementById("scroll-hint");
  var ending = document.getElementById("ending");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  root.classList.add("js");

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function updateProgress() {
    var maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    var progress = clamp(window.scrollY / maxScroll, 0, 1);
    var ruins = clamp(progress / 0.58, 0, 1);
    var battle = 0;

    if (ending) {
      var rect = ending.getBoundingClientRect();
      var start = window.innerHeight * 0.92;
      var end = window.innerHeight * 0.38;
      battle = clamp((start - rect.top) / (start - end), 0, 1);
    }

    root.style.setProperty("--ruins", ruins.toFixed(4));
    root.style.setProperty("--battle", battle.toFixed(4));

    if (hint) {
      hint.classList.toggle("is-hidden", window.scrollY > 24);
    }
  }

  function showAll() {
    reveals.forEach(function (node) {
      node.classList.add("is-visible");
    });
  }

  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);

  if (reduceMotion || !("IntersectionObserver" in window)) {
    showAll();
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.2,
      rootMargin: "0px 0px -18% 0px",
    }
  );

  reveals.forEach(function (node, index) {
    if (index === 0) {
      node.classList.add("is-visible");
      return;
    }
    observer.observe(node);
  });
})();
