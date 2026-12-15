/*
 * Click & Fly - Video card per JoomCookies + YOOtheme
 * Si attiva SOLO dentro gli elementi con classe .cf-video-gallery (o .cf-video-card).
 *
 * Cosa fa:
 *  - prende il poster del Video element di YOOtheme e lo usa come sfondo del placeholder bloccato;
 *  - nasconde il poster duplicato che YOOtheme mostra sotto il riquadro;
 *  - mostra un grande pulsante Play, il titolo e una nota privacy compatta;
 *  - per YouTube senza poster usa la miniatura LOCALE di JoomCookies (nessuna richiesta a Google prima del consenso).
 *
 * Dove incollarlo: YOOtheme > Customizer > Custom Code > JavaScript
 * (oppure Impostazioni > Scripts, categoria "Functional", racchiuso in <script>...</script>).
 */
(function () {
  'use strict';

  var SCOPE = '.cf-video-gallery, .cf-video-card';
  var DONE = 'data-cf-card';
  var timer = null;

  function config() {
    var node = document.getElementById('joomcookies-config');
    try { return node ? JSON.parse(node.textContent || '{}') : {}; } catch (e) { return {}; }
  }

  function payload(embed) {
    try { return JSON.parse(embed.getAttribute('data-jck-iframe') || '{}'); } catch (e) { return {}; }
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function localThumb(videoId) {
    var cfg = config();
    var endpoint = cfg.youtube && cfg.youtube.thumbnailEndpoint;
    if (!endpoint || !videoId) { return ''; }
    return endpoint + (endpoint.indexOf('?') === -1 ? '?' : '&') + 'id=' + encodeURIComponent(videoId);
  }

  // Poster del Video element YOOtheme: qualsiasi <img> del contenitore fuori dal placeholder.
  function findPoster(scope, embed) {
    var imgs = scope.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i += 1) {
      if (!embed.contains(imgs[i]) && (imgs[i].currentSrc || imgs[i].getAttribute('src') || imgs[i].getAttribute('data-src'))) {
        return imgs[i];
      }
    }
    return null;
  }

  function scopeTitle(scope) {
    var t = scope.querySelector('.el-title, h1, h2, h3, h4');
    return t ? t.textContent.trim() : '';
  }

  function build(embed, scope) {
    if (embed.getAttribute(DONE) === '1' || embed.getAttribute('data-jck-loaded') === '1') { return; }
    var data = payload(embed);
    var texts = (config().texts) || {};
    var poster = findPoster(scope, embed);
    var posterSrc = poster ? (poster.currentSrc || poster.getAttribute('src') || poster.getAttribute('data-src')) : '';
    var thumb = posterSrc || localThumb(data.videoId);
    var title = (data.title || scopeTitle(scope) || '').trim();
    var surface = embed.querySelector('.jck-embed__surface');

    if (!surface) {
      surface = document.createElement('div');
      surface.className = 'jck-embed__surface';
      embed.innerHTML = '';
      embed.appendChild(surface);
    }

    var label = texts.youtubeLoad || texts.embedLoad || 'Guarda il video';
    var help = texts.youtubeHelp || texts.embedHelp || '';

    surface.innerHTML = ''
      + (thumb ? '<img class="jck-embed__thumbnail" src="' + esc(thumb) + '" alt="" loading="lazy" decoding="async">' : '')
      + '<div class="jck-embed__panel cf-video-card__panel">'
      + '<button type="button" class="cf-video-card__play" data-jck-load-embed="1" aria-label="' + esc(label + (title ? ': ' + title : '')) + '">'
      + '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>'
      + '</button>'
      + (title ? '<p class="jck-embed__title cf-video-card__title">' + esc(title) + '</p>' : '')
      + (help ? '<p class="cf-video-card__note">' + esc(help) + '</p>' : '')
      + '</div>';

    embed.classList.add('cf-video-card');
    embed.setAttribute(DONE, '1');

    if (poster) {
      // Nasconde il poster duplicato (e il suo wrapper se contiene solo l'immagine).
      var holder = poster.closest('picture') || poster;
      holder.classList.add('cf-video-card__poster-used');
    }
  }

  function run() {
    document.querySelectorAll(SCOPE).forEach(function (scope) {
      scope.querySelectorAll('.jck-embed[data-jck-embed="1"]').forEach(function (embed) {
        build(embed, scope);
      });
    });
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(run, 60);
  }

  function init() {
    run();
    document.addEventListener('joomcookies:ready', schedule);
    document.addEventListener('joomcookies:change', schedule);
    if (window.MutationObserver) {
      new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
