// Renders menu cards (menu page + homepage featured row) and the item popup.
// Relies on: script.js, menu-data.js, cart.js (in that order).

(function () {
  var PAW_SVG =
    '<svg class="paw-icon" viewBox="0 0 64 64" aria-hidden="true">' +
      '<ellipse cx="32" cy="42" rx="14" ry="11"/>' +
      '<ellipse cx="14" cy="26" rx="6" ry="8"/>' +
      '<ellipse cx="26" cy="15" rx="6" ry="8"/>' +
      '<ellipse cx="38" cy="15" rx="6" ry="8"/>' +
      '<ellipse cx="50" cy="26" rx="6" ry="8"/>' +
    '</svg>';

  // Set to true to show "Photo coming soon" blocks; false = no picture area at all.
  var SHOW_PHOTO_PLACEHOLDER = false;

  function photoPlaceholder() {
    if (!SHOW_PHOTO_PLACEHOLDER) return '';
    return '<div class="photo-placeholder">' + PAW_SVG + '<span>Photo coming soon</span></div>';
  }

  function tagsFor(item) {
    var tags = [];
    if (item.dairyFree) tags.push('Dairy-free option');
    if (item.sugarFree) tags.push('Sugar-free option');
    return tags.map(function (t) { return '<span class="diet-tag">' + t + '</span>'; }).join('');
  }

  function buildCard(item) {
    var card = document.createElement('article');
    card.className = 'card card-photo menu-card';
    card.setAttribute('data-id', item.id);
    card.innerHTML =
      (SHOW_PHOTO_PLACEHOLDER ? '<div class="photo-wrap">' + photoPlaceholder() + '</div>' : '') +
      '<div class="card-body">' +
        '<h3>' + item.name + '</h3>' +
        '<div class="menu-price">' + ktFormatPrice(item.price) + ' / ' + item.unit + '</div>' +
        '<p>' + item.desc + '</p>' +
        '<div class="diet-tags">' + tagsFor(item) + '</div>' +
        '<button type="button" class="btn btn-primary btn-sm menu-open-btn">Choose options &amp; add</button>' +
      '</div>';

    // Whole card is clickable; the button is the keyboard-friendly control.
    card.addEventListener('click', function () { openItem(item); });
    card.querySelector('.menu-open-btn').addEventListener('click', function (e) {
      e.stopPropagation();
      openItem(item);
    });
    return card;
  }

  // ---------- popup ----------
  var dialog = null;

  function ensureDialog() {
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.className = 'item-dialog';
    document.body.appendChild(dialog);

    // Click on the dark backdrop closes it.
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();
    });
    return dialog;
  }

  function openItem(item) {
    var dlg = ensureDialog();
    var state = { qty: 1, df: false, sf: false };

    function unitLabel() {
      return ktFormatPrice(item.price) + ' / ' + item.unit;
    }

    dlg.innerHTML =
      '<button type="button" class="dialog-close" aria-label="Close">×</button>' +
      (SHOW_PHOTO_PLACEHOLDER ? '<div class="dialog-photo">' + photoPlaceholder() + '</div>' : '') +
      '<div class="dialog-body">' +
        '<h3>' + item.name + '</h3>' +
        '<div class="menu-price">' + unitLabel() + '</div>' +
        '<p>' + item.desc + '</p>' +
        '<div class="opt-label">Make it yours</div>' +
        '<div class="opt-row">' +
          (item.dairyFree
            ? '<button type="button" class="opt-chip" data-opt="df" aria-pressed="false">Dairy-free</button>'
            : '<button type="button" class="opt-chip" disabled>Dairy-free</button>') +
          (item.sugarFree
            ? '<button type="button" class="opt-chip" data-opt="sf" aria-pressed="false">Sugar-free</button>'
            : '<button type="button" class="opt-chip" disabled>Sugar-free</button>') +
        '</div>' +
        (item.dairyFree ? '' : '<p class="opt-note">Dairy-free isn’t available for this one.</p>') +
        '<div class="dialog-actions">' +
          '<div class="qty-stepper">' +
            '<button type="button" class="qty-minus" aria-label="Decrease quantity">−</button>' +
            '<span class="qty-value">1</span>' +
            '<button type="button" class="qty-plus" aria-label="Increase quantity">+</button>' +
          '</div>' +
          '<button type="button" class="btn btn-primary dialog-add"></button>' +
        '</div>' +
      '</div>';

    var qtyEl = dlg.querySelector('.qty-value');
    var addBtn = dlg.querySelector('.dialog-add');

    function refreshAddLabel() {
      addBtn.textContent = 'Add to cart · ' + ktFormatPrice(item.price * state.qty);
    }
    refreshAddLabel();

    dlg.querySelector('.dialog-close').addEventListener('click', function () { dlg.close(); });

    dlg.querySelectorAll('.opt-chip[data-opt]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var opt = chip.getAttribute('data-opt');
        state[opt] = !state[opt];
        chip.setAttribute('aria-pressed', state[opt] ? 'true' : 'false');
        chip.classList.toggle('on', state[opt]);
      });
    });

    dlg.querySelector('.qty-minus').addEventListener('click', function () {
      if (state.qty > 1) state.qty -= 1;
      qtyEl.textContent = state.qty;
      refreshAddLabel();
    });
    dlg.querySelector('.qty-plus').addEventListener('click', function () {
      if (state.qty < 24) state.qty += 1;
      qtyEl.textContent = state.qty;
      refreshAddLabel();
    });

    addBtn.addEventListener('click', function () {
      var opts = [];
      if (state.df) opts.push('df');
      if (state.sf) opts.push('sf');
      ktAddToCart(ktMakeKey(item.id, opts), state.qty);

      addBtn.textContent = 'Added ✓';
      addBtn.disabled = true;
      setTimeout(function () {
        if (dlg.open) dlg.close();
      }, 700);
    });

    if (typeof dlg.showModal === 'function') {
      dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
  }

  // ---------- page wiring ----------
  document.addEventListener('DOMContentLoaded', function () {
    var menu = window.KT_MENU || [];

    // Menu page: one section per category.
    var root = document.getElementById('menuRoot');
    if (root) {
      (window.KT_CATEGORIES || []).forEach(function (cat, i) {
        var items = menu.filter(function (m) { return m.category === cat.id; });
        if (!items.length) return;

        var section = document.createElement('section');
        if (i % 2 === 1) section.className = 'alt-bg';
        section.innerHTML =
          '<div class="container">' +
            '<h2 class="section-title">' + cat.title + '</h2>' +
            '<p class="section-sub">' + cat.sub + '</p>' +
            '<div class="grid"></div>' +
          '</div>';
        var grid = section.querySelector('.grid');
        items.forEach(function (item) { grid.appendChild(buildCard(item)); });
        root.appendChild(section);
      });
    }

    // Homepage: featured row.
    var featured = document.getElementById('featuredGrid');
    if (featured) {
      menu.filter(function (m) { return m.featured; }).forEach(function (item) {
        featured.appendChild(buildCard(item));
      });
    }
  });
})();
