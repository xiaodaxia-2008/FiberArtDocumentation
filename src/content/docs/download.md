---
title: 下载 FiberArt
description: 下载 FiberArt 自动铺丝软件最新安装包
template: splash
---

<div class="fa-page not-content">
  <header class="fa-page-hero">
    <div class="fa-eyebrow"><span class="fa-eyebrow-dot"></span> DOWNLOADS</div>
    <h1>获取 FiberArt 安装包</h1>
    <p class="fa-page-lead">请选择适合您的通道与授权类型：<strong>稳定版</strong>经过完整测试，推荐用于日常生产与教学；<strong>测试版</strong>包含最新特性，适合提前体验。</p>
    <div class="fa-status-pill is-error" id="fa-status" hidden></div>
  </header>

  <div class="fa-dl-grid">
    <article class="fa-dl-card">
      <div class="fa-dl-card-head">
        <h2 class="fa-dl-card-title">
          <span class="fa-dl-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg></span>
          最新稳定版
        </h2>
        <span class="fa-badge fa-badge-stable">稳定推荐</span>
      </div>
      <p class="fa-dl-meta">
        <span>版本：<a href="/user_guides/changelog/"><span class="fa-version" data-channel="stable">--</span></a></span>
        <span>授权方式：非加密狗（软件授权）</span>
      </p>
      <div class="fa-dl-actions">
        <a href="#" class="fa-button fa-button-primary fa-dl" data-channel="stable" data-kind="zenlicense">下载安装包 <span aria-hidden="true">↓</span></a>
      </div>
    </article>
    <article class="fa-dl-card">
      <div class="fa-dl-card-head">
        <h2 class="fa-dl-card-title">
          <span class="fa-dl-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></span>
          最新稳定版
        </h2>
        <span class="fa-badge fa-badge-stable">稳定推荐</span>
      </div>
      <p class="fa-dl-meta">
        <span>版本：<a href="/user_guides/changelog/"><span class="fa-version" data-channel="stable">--</span></a></span>
        <span>授权方式：加密狗授权</span>
      </p>
      <div class="fa-dl-actions">
        <a href="#" class="fa-button fa-button-quiet fa-dl" data-channel="stable" data-kind="sentinel">下载安装包 <span aria-hidden="true">↓</span></a>
      </div>
    </article>
    <article class="fa-dl-card">
      <div class="fa-dl-card-head">
        <h2 class="fa-dl-card-title">
          <span class="fa-dl-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg></span>
          最新测试版
        </h2>
        <span class="fa-badge fa-badge-beta">测试版</span>
      </div>
      <p class="fa-dl-meta">
        <span>版本：<a href="/user_guides/changelog/"><span class="fa-version" data-channel="beta">--</span></a></span>
        <span>授权方式：非加密狗（软件授权）</span>
      </p>
      <div class="fa-dl-actions">
        <a href="#" class="fa-button fa-button-primary fa-dl" data-channel="beta" data-kind="zenlicense">下载安装包 <span aria-hidden="true">↓</span></a>
      </div>
    </article>
    <article class="fa-dl-card">
      <div class="fa-dl-card-head">
        <h2 class="fa-dl-card-title">
          <span class="fa-dl-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></span>
          最新测试版
        </h2>
        <span class="fa-badge fa-badge-beta">测试版</span>
      </div>
      <p class="fa-dl-meta">
        <span>版本：<a href="/user_guides/changelog/"><span class="fa-version" data-channel="beta">--</span></a></span>
        <span>授权方式：加密狗授权</span>
      </p>
      <div class="fa-dl-actions">
        <a href="#" class="fa-button fa-button-quiet fa-dl" data-channel="beta" data-kind="sentinel">下载安装包 <span aria-hidden="true">↓</span></a>
      </div>
    </article>
  </div>

  <div class="fa-cta-panel">
    <div>
      <h2>还没有下载口令或授权？</h2>
      <p>提交 30 天试用申请后，我们将通过邮件向您发送下载链接与本周下载口令。</p>
    </div>
    <div class="fa-cta-panel-actions">
      <a class="fa-button fa-button-dark" href="/trial/">申请试用与口令 <span aria-hidden="true">↗</span></a>
      <a class="fa-button fa-button-quiet" href="/user_guides/changelog/">查看更新日志</a>
    </div>
  </div>
</div>

<div class="fa-modal-backdrop not-content" id="fa-pw-modal" role="dialog" aria-modal="true" aria-labelledby="fa-pw-title" hidden>
  <form class="fa-modal" id="fa-pw-form">
    <h3 id="fa-pw-title">输入下载口令</h3>
    <p>请输入本周下载口令以开始下载安装包（口令随试用审批邮件发送）。</p>
    <input type="text" id="fa-pw-input" autocomplete="off" placeholder="请输入 6 位下载口令" />
    <p class="fa-modal-error" id="fa-pw-error" aria-live="polite"></p>
    <div class="fa-modal-actions">
      <button type="button" class="fa-button fa-button-quiet" id="fa-pw-cancel">取消</button>
      <button type="submit" class="fa-button fa-button-primary">确认下载</button>
    </div>
  </form>
</div>

<script>
(function () {
  var TEXT = {
    error: '获取最新版本信息失败，请稍后重试。',
    passwordEmpty: '请输入下载口令。',
    passwordError: '口令不正确，请核对后重试。'
  };

  var statusEl = document.getElementById('fa-status');
  var modal = document.getElementById('fa-pw-modal');
  var form = document.getElementById('fa-pw-form');
  var input = document.getElementById('fa-pw-input');
  var errorEl = document.getElementById('fa-pw-error');
  var cancelBtn = document.getElementById('fa-pw-cancel');
  var pendingUrl = '';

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

  function openModal(url) {
    pendingUrl = url;
    input.value = '';
    errorEl.textContent = '';
    modal.hidden = false;
    setTimeout(function () { input.focus(); }, 20);
  }

  function closeModal() {
    modal.hidden = true;
    pendingUrl = '';
  }

  cancelBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var val = input.value.trim();
    if (!val) {
      errorEl.textContent = TEXT.passwordEmpty;
      input.focus();
      return;
    }
    if (val === weeklyPassword()) {
      var targetUrl = pendingUrl;
      closeModal();
      window.location.href = targetUrl;
      return;
    }
    errorEl.textContent = TEXT.passwordError;
    input.select();
  });

  document.querySelectorAll('.fa-dl').forEach(function (btn) {
    btn.addEventListener('click', function (event) {
      event.preventDefault();
      var url = btn.getAttribute('data-url');
      if (!url) {
        statusEl.textContent = TEXT.error;
        statusEl.hidden = false;
        return;
      }
      openModal(url);
    });
  });

  fetch('/latest_version.json')
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (data) {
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
      statusEl.hidden = false;
    });
})();
</script>
