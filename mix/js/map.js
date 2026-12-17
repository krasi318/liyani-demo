/* Burial plots map (grobni-mesta.html). Needs Leaflet (vendor/leaflet). Map data: OpenStreetMap. */
(function () {
  'use strict';
  var el = document.getElementById('cem-map');
  var dataEl = document.getElementById('cem-data');
  if (!el || !dataEl || typeof L === 'undefined') return;

  var data = JSON.parse(dataEl.textContent);
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var map = L.map(el, {
    scrollWheelZoom: false,           // page scroll is never trapped by the map
    dragging: !L.Browser.mobile,      // on phones: pinch to zoom, page still scrolls
    zoomSnap: 0.5
  });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map);
  map.attributionControl.setPrefix(false);

  var markers = {};
  var buttons = {};
  var active = null;

  function setActive(id) {
    if (active && active !== id) {
      buttons[active] && buttons[active].classList.remove('is-active');
      var prevEl = markers[active].getElement();
      prevEl && prevEl.classList.remove('is-active');
      if (!markers[active].options.free) markers[active].closeTooltip();
    }
    active = id;
    if (!id) return;
    buttons[id] && buttons[id].classList.add('is-active');
    var mEl = markers[id].getElement();
    mEl && mEl.classList.add('is-active');
    markers[id].openTooltip();
  }

  var bounds = [];
  data.forEach(function (c) {
    var size = c.free ? 30 : 22;
    var marker = L.marker([c.lat, c.lon], {
      icon: L.divIcon({
        className: 'cem-marker' + (c.free ? ' cem-marker--free' : ''),
        html: '<span class="cem-pin"></span>',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2]
      }),
      keyboard: true,
      riseOnHover: true,
      zIndexOffset: c.free ? 1000 : 0,
      free: c.free
    }).addTo(map);
    marker.bindTooltip(
      '<strong>' + c.name + '</strong><span>' + c.area + '</span><em>' + c.tip + '</em>',
      { direction: 'top', offset: [0, -size / 2 - 4], className: 'cem-tip' + (c.free ? ' cem-tip--free' : ''), permanent: c.free }
    );
    var mEl = marker.getElement();
    var on = function () { setActive(c.id); };
    var off = function () { if (active === c.id) setActive(null); };
    marker.on('mouseover click', on);
    marker.on('mouseout', off);
    if (mEl) {
      mEl.setAttribute('aria-label', c.name + ' – ' + c.tip);
      mEl.addEventListener('focus', on);
      mEl.addEventListener('blur', off);
    }
    markers[c.id] = marker;
    bounds.push([c.lat, c.lon]);
  });

  map.fitBounds(bounds, { paddingTopLeft: [36, 96], paddingBottomRight: [36, 36] });

  Array.prototype.forEach.call(document.querySelectorAll('[data-cem]'), function (btn) {
    var id = btn.getAttribute('data-cem');
    if (!markers[id]) return;
    buttons[id] = btn;
    btn.addEventListener('mouseenter', function () { setActive(id); });
    btn.addEventListener('mouseleave', function () { if (active === id) setActive(null); });
    btn.addEventListener('click', function () {
      var ll = markers[id].getLatLng();
      if (reduce) map.setView(ll, 14); else map.flyTo(ll, 14, { duration: 0.8 });
      setActive(id);
      // on narrow screens the list sits under the map: bring the map into view
      if (window.innerWidth < 1025) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
  });
})();
