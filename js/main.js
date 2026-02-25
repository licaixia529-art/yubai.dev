// Fade-in animation on scroll & page load
(function () {
  var elements = document.querySelectorAll('.fade-in');

  function checkVisibility() {
    var windowHeight = window.innerHeight;
    elements.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < windowHeight - 40) {
        el.classList.add('visible');
      }
    });
  }

  // Run on load
  checkVisibility();

  // Run on scroll (throttled)
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        checkVisibility();
        ticking = false;
      });
      ticking = true;
    }
  });
})();
