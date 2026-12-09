(function () {
  document.querySelectorAll('[data-fa-playlist]').forEach(function (container) {
    var items = Array.prototype.slice.call(
      container.querySelectorAll('[data-fa-slide]')
    );
    var btns = Array.prototype.slice.call(
      container.querySelectorAll('[data-fa-slide-btn]')
    );
    if (items.length < 2) return;

    var current = 0;
    var imgTimer = null;

    function clearImgTimer() {
      if (imgTimer) {
        clearTimeout(imgTimer);
        imgTimer = null;
      }
    }

    function showSlide(index) {
      clearImgTimer();
      current = (index + items.length) % items.length;

      items.forEach(function (el, i) {
        var active = i === current;
        el.classList.toggle('is-active', active);
        el.setAttribute('aria-hidden', active ? 'false' : 'true');
        if (el.tagName === 'VIDEO') {
          if (active) {
            el.currentTime = 0;
            el.play().catch(function () {});
          } else {
            el.pause();
          }
        }
      });

      btns.forEach(function (btn, i) {
        var active = i === current;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      var activeEl = items[current];
      if (activeEl && activeEl.tagName !== 'VIDEO') {
        imgTimer = setTimeout(function () {
          showSlide(current + 1);
        }, 4500);
      }
    }

    items.forEach(function (el, i) {
      if (el.tagName === 'VIDEO') {
        el.addEventListener('ended', function () {
          if (i === current) {
            showSlide(current + 1);
          }
        });
      }
    });

    btns.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        showSlide(i);
      });
    });

    showSlide(0);
  });
})();
