(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-fa-tab]'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('[data-fa-panel]'));
  var caption = document.getElementById('fa-preview-caption');
  if (!tabs.length || !panels.length) return;

  var isEn = document.documentElement.lang === 'en';
  var captions = isEn
    ? {
        plan: 'C-Spar Ply Planning · Tow coverage and trajectory preview',
        sim: 'C-Spar Motion Simulation · Head orientation and motion verification',
      }
    : {
        plan: 'C 型梁零件铺层规划 · 铺丝路径与丝束覆盖预览',
        sim: 'C 型梁零件运动仿真 · 铺丝头姿态与运动轨迹验证',
      };

  var current = 0;

  function activate(index) {
    current = (index + tabs.length) % tabs.length;
    var target = tabs[current].getAttribute('data-fa-tab');

    tabs.forEach(function (t, i) {
      var active = i === current;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    panels.forEach(function (p) {
      var show = p.getAttribute('data-fa-panel') === target;
      p.classList.toggle('is-active', show);
      p.setAttribute('aria-hidden', show ? 'false' : 'true');
      if (p.tagName === 'VIDEO') {
        if (show) {
          p.currentTime = 0;
          p.play().catch(function () {});
        } else {
          p.pause();
        }
      }
    });

    if (caption && captions[target]) caption.textContent = captions[target];
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () {
      activate(i);
    });
  });

  panels.forEach(function (p) {
    if (p.tagName === 'VIDEO') {
      p.addEventListener('ended', function () {
        if (p.classList.contains('is-active')) {
          activate(current + 1);
        }
      });
    }
  });
})();
