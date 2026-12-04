---
title: Download FiberArt
description: Download the latest FiberArt AFP software installer
hide:
  - navigation
  - toc
comments: false
---

# Download FiberArt

Choose the version that suits you: the **stable release** is fully tested and recommended for daily use; the **beta release** includes the latest features but may be unstable.

!!! note "Upgrade notice for software-licensed users"
    Starting with v0.25.5, software licensing uses the new license hub and device ID binding. If you experience an authorization failure after upgrading from an older version, please go directly to the [Zen License Hub FiberArt Application](https://zen-license-hub.myshawn.com/client/requestLicense/FiberArt) page and follow the v2.0.0 tool instructions to re-apply (re-sign your license), see [License Application](trial/index.en.md), or contact [fiberart@myshawn.com](mailto:fiberart@myshawn.com).

<p class="fa-status" id="fa-status">Fetching latest version info...</p>

<div class="grid cards" markdown>

- :material-tag-check: **Latest Stable**

    Version [<span class="fa-version" data-channel="stable">--</span>](user_guides/changelog.md)

    License key

    [Download :material-download:](#){ .md-button .md-button--primary .fa-dl data-channel="stable" data-kind="zenlicense" }

- :material-tag-check: **Latest Stable**

    Version [<span class="fa-version" data-channel="stable">--</span>](user_guides/changelog.md)

    Hardware dongle

    [Download :material-download:](#){ .md-button .fa-dl data-channel="stable" data-kind="sentinel" }

- :material-tag: **Latest Beta** <span class="fa-badge">Beta</span>

    Version [<span class="fa-version" data-channel="beta">--</span>](user_guides/changelog.md)

    License key

    [Download :material-download:](#){ .md-button .fa-dl data-channel="beta" data-kind="zenlicense" }

- :material-tag: **Latest Beta** <span class="fa-badge">Beta</span>

    Version [<span class="fa-version" data-channel="beta">--</span>](user_guides/changelog.md)

    Hardware dongle

    [Download :material-download:](#){ .md-button .fa-dl data-channel="beta" data-kind="sentinel" }

</div>

<style>
  .fa-status { color: var(--md-default-fg-color--light); }
  .fa-version { color: var(--md-primary-fg-color); font-weight: 600; }
  .md-typeset .grid.cards {
    grid-template-columns: repeat(2, 1fr) !important;
  }
  @media screen and (max-width: 620px) {
    .md-typeset .grid.cards {
      grid-template-columns: 1fr !important;
    }
  }
  .fa-badge {
    display: inline-block;
    font-size: 0.7rem;
    font-weight: 600;
    padding: 1px 8px;
    border-radius: 999px;
    background: #ffb300;
    color: #5a4200;
    vertical-align: middle;
  }
  [data-md-color-scheme="slate"] .fa-badge {
    background: #ffca28;
    color: #3a2d00;
  }
</style>

<script>
(function () {
  var TEXT = {
    error: 'Failed to fetch the latest version info. Please try again later.',
    passwordPrompt: 'Enter this week\'s download password:',
    passwordError: 'Incorrect password. Please try again.'
  };

  var statusEl = document.getElementById('fa-status');
  var data = null;

  function weeklyPassword() {
    var d = new Date();
    var date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var day = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - day);
    var yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
    var week = Math.ceil(((date - yearStart) / 86400000 + 1) / 7);
    var s = date.getUTCFullYear().toString() + ('0' + week).slice(-2);
    var n = 0x45d9f3b ^ 0x2a6f31;
    for (var i = 0; i < s.length; i++) {
      n = Math.imul(n ^ s.charCodeAt(i), 0x27d4eb2d);
      n = (n ^ (n >>> 15)) >>> 0;
    }
    n = Math.imul(n ^ (n >>> 16), 0x85ebca6b) >>> 0;
    n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35) >>> 0;
    return String(((n ^ (n >>> 16)) >>> 0) % 1000000).padStart(6, '0');
  }

  function guardedDownload(url) {
    for (;;) {
      var value = window.prompt(TEXT.passwordPrompt);
      if (value === null) return;
      if (value.trim() === weeklyPassword()) {
        window.location.href = url;
        return;
      }
      window.alert(TEXT.passwordError);
    }
  }

  document.querySelectorAll('.fa-dl').forEach(function (btn) {
    btn.addEventListener('click', function (event) {
      event.preventDefault();
      var url = btn.getAttribute('data-url');
      if (!url) {
        window.alert(TEXT.error);
        return;
      }
      guardedDownload(url);
    });
  });

  fetch('../latest_version.json')
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (json) {
      data = json;
      statusEl.hidden = true;
      document.querySelectorAll('.fa-version').forEach(function (verEl) {
        var ch = data[verEl.getAttribute('data-channel')] || {};
        verEl.textContent = ch.version || '-';
      });
      document.querySelectorAll('.fa-dl').forEach(function (btn) {
        var ch = data[btn.getAttribute('data-channel')] || {};
        var url = ch['download_url_' + btn.getAttribute('data-kind')];
        if (url) btn.setAttribute('data-url', url);
      });
    })
    .catch(function () {
      statusEl.textContent = TEXT.error;
    });
})();
</script>
