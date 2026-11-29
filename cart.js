// Relies on script.js (KT_CART_KEY, ktGetCart, ktUpdateCartBadge) and
// menu-data.js (ktFindItem, ktParseKey, ktOptionLabels, ktFormatPrice).
// Load order on every page that uses the cart:
//   script.js -> menu-data.js -> cart.js -> (menu.js | nothing)

function ktSaveCart(cart) {
  localStorage.setItem(KT_CART_KEY, JSON.stringify(cart));
  ktUpdateCartBadge();
}

function ktAddToCart(key, qty) {
  var cart = ktGetCart();
  cart[key] = (cart[key] || 0) + qty;
  ktSaveCart(cart);
}

function ktSetQty(key, qty) {
  var cart = ktGetCart();
  if (qty <= 0) {
    delete cart[key];
  } else {
    cart[key] = qty;
  }
  ktSaveCart(cart);
}

function ktClearCart() {
  localStorage.removeItem(KT_CART_KEY);
  ktUpdateCartBadge();
}

// ---------- Cart page: render cart + handle checkout ----------
document.addEventListener('DOMContentLoaded', function () {
  var cartContainer = document.getElementById('cartItemsContainer');
  if (!cartContainer) return;

  var emptyState = document.getElementById('cartEmptyState');
  var form = document.getElementById('orderForm');
  var summaryField = document.getElementById('orderSummaryField');
  var totalField = document.getElementById('orderTotalField');
  var dietaryField = document.getElementById('dietaryField');
  var iframe = document.getElementById('hiddenIframe');
  var submitBtn = document.getElementById('placeOrderBtn');
  var hasSubmitted = false;

  function renderCart() {
    var cart = ktGetCart();

    // Only keep lines for items that still exist on the menu.
    var keys = Object.keys(cart).filter(function (k) {
      return ktFindItem(ktParseKey(k).id) && cart[k] > 0;
    });

    if (keys.length === 0) {
      if (emptyState) emptyState.style.display = 'block';
      if (form) form.style.display = 'none';
      return;
    }
    if (emptyState) emptyState.style.display = 'none';
    if (form) form.style.display = 'block';

    cartContainer.innerHTML = '';
    var summaryLines = [];
    var dietaryLines = [];
    var grandTotal = 0;

    keys.forEach(function (key) {
      var qty = cart[key];
      var parsed = ktParseKey(key);
      var item = ktFindItem(parsed.id);
      var labels = ktOptionLabels(parsed.opts);
      var lineTotal = item.price * qty;
      grandTotal += lineTotal;

      var optionText = labels.length ? labels.join(', ') : 'Regular';
      summaryLines.push(
        item.name + (labels.length ? ' (' + labels.join(', ') + ')' : '') +
        ' x' + qty + ' (Rs ' + lineTotal + ')'
      );
      if (labels.length) {
        dietaryLines.push(item.name + ' x' + qty + ': ' + labels.join(' + '));
      }

      var row = document.createElement('div');
      row.className = 'order-item-row';
      row.innerHTML =
        '<div class="order-item-info">' +
          '<h4>' + item.name + '</h4>' +
          '<p>' + optionText + ' · ' + ktFormatPrice(item.price) + ' / ' + item.unit + '</p>' +
        '</div>' +
        '<div class="qty-stepper">' +
          '<button type="button" class="qty-minus" aria-label="Decrease quantity">−</button>' +
          '<span class="qty-value">' + qty + '</span>' +
          '<button type="button" class="qty-plus" aria-label="Increase quantity">+</button>' +
        '</div>' +
        '<div class="cart-line-total">' + ktFormatPrice(lineTotal) + '</div>';

      row.querySelector('.qty-minus').addEventListener('click', function () {
        ktSetQty(key, qty - 1);
        renderCart();
      });
      row.querySelector('.qty-plus').addEventListener('click', function () {
        ktSetQty(key, qty + 1);
        renderCart();
      });

      cartContainer.appendChild(row);
    });

    var totalRow = document.createElement('div');
    totalRow.className = 'cart-total-row';
    totalRow.innerHTML = '<span>Total</span><span>' + ktFormatPrice(grandTotal) + '</span>';
    cartContainer.appendChild(totalRow);

    // These three hidden fields are what end up in your Google Sheet + email.
    if (summaryField) summaryField.value = summaryLines.join('; ');
    if (totalField) totalField.value = 'Rs ' + grandTotal;
    if (dietaryField) dietaryField.value = dietaryLines.length ? dietaryLines.join('; ') : 'None';
  }

  renderCart();

  if (form) {
    form.addEventListener('submit', function (e) {
      var cart = ktGetCart();
      var total = Object.keys(cart).reduce(function (sum, k) {
        return sum + (ktFindItem(ktParseKey(k).id) ? (cart[k] || 0) : 0);
      }, 0);
      if (total === 0) {
        e.preventDefault();
        alert('Your cart is empty - add something from the Menu first.');
        return;
      }
      hasSubmitted = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending your order...';
      }
    });
  }

  if (iframe) {
    iframe.addEventListener('load', function () {
      if (hasSubmitted) {
        ktClearCart();
        window.location.href = 'thank-you.html';
      }
    });
  }
});
