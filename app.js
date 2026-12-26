/* TouchpadSlider — logica della pagina di prova
   Nessuna chiave, nessun dato personale, nessuna richiesta di rete oltre al video. */

(function () {
  'use strict';

  function $(id) {
    return document.getElementById(id);
  }

  // ---------- Costanti ----------
  var PAD_EDGE_X = 0.17;      // larghezza delle zone laterali (uguale al CSS)
  var PAD_EDGE_Y = 0.22;      // altezza della zona inferiore (uguale al CSS)
  var VOLUME_DEFAULT = 0.70;
  var BRIGHTNESS_MIN = 30;    // percentuale minima
  var BRIGHTNESS_MAX = 140;   // percentuale massima
  var BRIGHTNESS_DEFAULT = 100;
  var INITIAL_TIME = 3;       // il video parte dal secondo 3: il primo fotogramma è nero

  var ZONE_NAME = { volume: 'Volume', brightness: 'Luminosità', seek: 'Video' };
  var ZONE_COLOR = { volume: '#2dd4bf', brightness: '#fbbf24', seek: '#a78bfa' };

  // ---------- Elementi ----------
  var screen = $('screen');
  var pad = $('touchpad');
  var knob = $('padKnob');
  var hud = $('padHud');

  var zoneEls = {
    brightness: pad.querySelector('.zone-brightness'),
    volume: pad.querySelector('.zone-volume'),
    seek: pad.querySelector('.zone-seek')
  };

  var ui = {
    brightnessValue: $('brightnessValue'),
    brightnessBar: $('brightnessBar'),
    brightnessRange: $('brightnessRange'),
    volumeValue: $('volumeValue'),
    volumeBar: $('volumeBar'),
    volumeRange: $('volumeRange'),
    seekValue: $('seekValue'),
    seekBar: $('seekBar'),
    seekRange: $('seekRange'),
    video: $('video'),
    playBtn: $('playBtn'),
    videoState: $('videoState'),
    videoTime: $('videoTime'),
    resetBtn: $('resetBtn')
  };

  // ---------- Stato ----------
  var state = {
    volume: VOLUME_DEFAULT,
    brightness: BRIGHTNESS_DEFAULT / 100
  };
  var duration = 0;
  var initialSeekDone = false;
  var dragging = null;
  var seekRangeDragging = false;

  // ---------- Funzioni di supporto ----------
  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) {
      seconds = 0;
    }
    var total = Math.floor(seconds);
    var minutes = Math.floor(total / 60);
    var secs = total % 60;
    return String(minutes).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  }

  function percentText(ratio) {
    return Math.round(ratio * 100) + '%';
  }

  // ---------- Applicare i valori ----------
  function setVolume(value, syncRange) {
    var v = clamp(value, 0, 1);
    state.volume = v;
    var pct = Math.round(v * 100);

    try {
      ui.video.volume = v;
    } catch (error) {
      // Alcuni browser (per esempio Safari su iPhone) ignorano il volume.
    }

    ui.volumeValue.textContent = pct + '%';
    ui.volumeBar.style.width = pct + '%';
    zoneEls.volume.style.setProperty('--fill', pct + '%');
    if (syncRange !== false) {
      ui.volumeRange.value = String(pct);
    }
  }

  function setBrightness(percent, syncRange) {
    var p = clamp(Math.round(percent), BRIGHTNESS_MIN, BRIGHTNESS_MAX);
    state.brightness = p / 100;
    var ratio = (p - BRIGHTNESS_MIN) / (BRIGHTNESS_MAX - BRIGHTNESS_MIN);

    // La luminosità agisce su tutta la pagina, come una vera luminosità dello schermo.
    screen.style.filter = 'brightness(' + (p / 100).toFixed(2) + ')';

    ui.brightnessValue.textContent = p + '%';
    ui.brightnessBar.style.width = (ratio * 100).toFixed(1) + '%';
    zoneEls.brightness.style.setProperty('--fill', (ratio * 100).toFixed(1) + '%');
    if (syncRange !== false) {
      ui.brightnessRange.value = String(p);
    }
  }

  function renderTime(seconds, syncRange) {
    var t = clamp(seconds, 0, duration);
    var ratio = duration > 0 ? clamp(t / duration, 0, 1) : 0;

    ui.videoTime.textContent = formatTime(t) + ' / ' + formatTime(duration);
    ui.seekValue.textContent = formatTime(t) + ' / ' + formatTime(duration);
    ui.seekBar.style.width = (ratio * 100).toFixed(1) + '%';
    zoneEls.seek.style.setProperty('--fill', (ratio * 100).toFixed(1) + '%');

    if (syncRange !== false && !seekRangeDragging) {
      ui.seekRange.value = String(Math.round(ratio * 1000));
    }
  }

  function setTime(seconds, syncRange) {
    if (!(duration > 0)) {
      return;
    }
    var t = clamp(seconds, 0, duration);
    if (Math.abs(ui.video.currentTime - t) > 0.04) {
      ui.video.currentTime = t;
    }
    renderTime(t, syncRange);
  }

  function zoneLabel(zone) {
    if (zone === 'volume') {
      return percentText(state.volume);
    }
    if (zone === 'brightness') {
      return Math.round(state.brightness * 100) + '%';
    }
    return formatTime(ui.video.currentTime) + ' / ' + formatTime(duration);
  }

  // ---------- Video ----------
  function readDuration() {
    duration = Number.isFinite(ui.video.duration) && ui.video.duration > 0 ? ui.video.duration : 0;
    ui.seekRange.disabled = !(duration > 0);

    // Al primo caricamento sposta il video di qualche secondo, cosi si vede subito un fotogramma.
    if (!initialSeekDone && duration > INITIAL_TIME && ui.video.currentTime === 0) {
      initialSeekDone = true;
      setTime(INITIAL_TIME, true);
      return;
    }

    renderTime(ui.video.currentTime, true);
  }

  ui.video.addEventListener('loadedmetadata', readDuration);
  ui.video.addEventListener('durationchange', readDuration);

  ui.video.addEventListener('timeupdate', function () {
    renderTime(ui.video.currentTime, true);
  });

  ui.video.addEventListener('seeked', function () {
    renderTime(ui.video.currentTime, true);
  });

  ui.video.addEventListener('play', function () {
    ui.playBtn.classList.add('is-playing');
    ui.playBtn.setAttribute('aria-label', 'Metti in pausa il video');
    ui.videoState.textContent = 'In riproduzione';
  });

  ui.video.addEventListener('pause', function () {
    ui.playBtn.classList.remove('is-playing');
    ui.playBtn.setAttribute('aria-label', 'Riproduci il video');
    ui.videoState.textContent = 'In pausa';
  });

  ui.video.addEventListener('error', function () {
    ui.videoState.textContent = 'Video non disponibile';
  });

  ui.playBtn.addEventListener('click', function () {
    if (ui.video.paused) {
      var promise = ui.video.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(function () {
          ui.videoState.textContent = 'Video non disponibile';
        });
      }
    } else {
      ui.video.pause();
    }
  });

  // ---------- Barre (cursori veri) ----------
  ui.volumeRange.addEventListener('input', function () {
    setVolume(Number(ui.volumeRange.value) / 100, false);
  });

  ui.brightnessRange.addEventListener('input', function () {
    setBrightness(Number(ui.brightnessRange.value), false);
  });

  ui.seekRange.addEventListener('pointerdown', function () {
    seekRangeDragging = true;
  });

  window.addEventListener('pointerup', function () {
    seekRangeDragging = false;
  });

  window.addEventListener('pointercancel', function () {
    seekRangeDragging = false;
  });

  ui.seekRange.addEventListener('input', function () {
    if (!(duration > 0)) {
      return;
    }
    setTime((Number(ui.seekRange.value) / 1000) * duration, false);
  });

  ui.resetBtn.addEventListener('click', function () {
    setVolume(VOLUME_DEFAULT, true);
    setBrightness(BRIGHTNESS_DEFAULT, true);
    if (duration > 0) {
      setTime(INITIAL_TIME, true);
    }
  });

  // ---------- Touchpad: tre cursori sui bordi ----------
  function zoneAt(clientX, clientY) {
    var rect = pad.getBoundingClientRect();
    var x = clientX - rect.left;
    var y = clientY - rect.top;

    if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
      return null;
    }

    var edgeX = rect.width * PAD_EDGE_X;
    var edgeY = rect.height * PAD_EDGE_Y;

    // Il bordo inferiore ha la priorità sugli angoli in basso.
    if (y > rect.height - edgeY) {
      return 'seek';
    }
    if (x < edgeX) {
      return 'brightness';
    }
    if (x > rect.width - edgeX) {
      return 'volume';
    }
    return null;
  }

  function moveKnob(x, y) {
    knob.style.left = x + 'px';
    knob.style.top = y + 'px';
  }

  function updateHud() {
    if (!dragging) {
      return;
    }
    hud.textContent = ZONE_NAME[dragging.zone] + ' · ' + zoneLabel(dragging.zone);
  }

  pad.addEventListener('pointerdown', function (event) {
    if (dragging) {
      return;
    }
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }

    var zone = zoneAt(event.clientX, event.clientY);
    if (!zone) {
      // Tocco al centro: piccola scossa al suggerimento.
      pad.classList.remove('nudge');
      void pad.offsetWidth;
      pad.classList.add('nudge');
      return;
    }

    event.preventDefault();

    try {
      pad.setPointerCapture(event.pointerId);
    } catch (error) {
      // Il browser potrebbe non supportare la cattura: il trascinamento funziona lo stesso.
    }

    var rect = pad.getBoundingClientRect();
    dragging = {
      pointerId: event.pointerId,
      zone: zone,
      rect: rect,
      startX: event.clientX,
      startY: event.clientY,
      startVolume: state.volume,
      startBrightness: state.brightness * 100,
      startTime: duration > 0 ? ui.video.currentTime : 0
    };

    pad.dataset.active = zone;
    pad.classList.add('is-dragging');
    knob.style.color = ZONE_COLOR[zone];
    moveKnob(event.clientX - rect.left, event.clientY - rect.top);
    updateHud();

    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(8);
      } catch (error) {
        // Vibrazione non disponibile: nessun problema.
      }
    }
  });

  pad.addEventListener('pointermove', function (event) {
    if (!dragging) {
      if (event.pointerType === 'mouse') {
        var hoverZone = zoneAt(event.clientX, event.clientY);
        pad.style.cursor = hoverZone === 'seek' ? 'ew-resize' : (hoverZone ? 'ns-resize' : 'default');
      }
      return;
    }

    if (event.pointerId !== dragging.pointerId) {
      return;
    }
    event.preventDefault();

    var rect = dragging.rect;
    var edgeY = rect.height * PAD_EDGE_Y;
    var verticalRange = Math.max(1, rect.height - edgeY);
    var horizontalRange = Math.max(1, rect.width);
    var dx = event.clientX - dragging.startX;
    var dy = event.clientY - dragging.startY;

    if (dragging.zone === 'volume') {
      // Su aumenta il volume, giù lo diminuisce.
      setVolume(dragging.startVolume + (-dy / verticalRange), false);
    } else if (dragging.zone === 'brightness') {
      // Su aumenta la luminosità, giù la diminuisce.
      var delta = (-dy / verticalRange) * (BRIGHTNESS_MAX - BRIGHTNESS_MIN);
      setBrightness(dragging.startBrightness + delta, false);
    } else if (dragging.zone === 'seek') {
      // Destra va avanti nel video, sinistra torna indietro.
      if (duration > 0) {
        setTime(dragging.startTime + (dx / horizontalRange) * duration, true);
      }
    }

    moveKnob(
      clamp(event.clientX - rect.left, 0, rect.width),
      clamp(event.clientY - rect.top, 0, rect.height)
    );
    updateHud();
  });

  function endDrag(event) {
    if (!dragging) {
      return;
    }
    if (event && event.pointerId !== dragging.pointerId) {
      return;
    }

    try {
      pad.releasePointerCapture(dragging.pointerId);
    } catch (error) {
      // Già rilasciata: va bene.
    }

    dragging = null;
    delete pad.dataset.active;
    pad.classList.remove('is-dragging');
    pad.style.cursor = 'default';
  }

  pad.addEventListener('pointerup', endDrag);
  pad.addEventListener('pointercancel', endDrag);
  pad.addEventListener('lostpointercapture', endDrag);

  pad.addEventListener('contextmenu', function (event) {
    event.preventDefault();
  });

  // ---------- Avvio ----------
  setVolume(VOLUME_DEFAULT, true);
  setBrightness(BRIGHTNESS_DEFAULT, true);
  renderTime(0, true);

  if (ui.video.readyState >= 1) {
    readDuration();
  }
})();
