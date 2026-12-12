(() => {
  const cartKey = 'deco-umbral-cart-v2';
  const phone = '56934340697';
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(cartKey) || '[]'); } catch {}
  if (!Array.isArray(cart)) cart = [];

  function saveCart() {
    cart = cart.filter(id => works.some(work => work.id === id));
    localStorage.setItem(cartKey, JSON.stringify(cart));
    document.getElementById('cartCount').textContent = cart.length;
    document.querySelectorAll('[data-cart]').forEach(button => {
      const added = cart.includes(Number(button.dataset.cart));
      button.textContent = added ? 'YA ESTÁ EN EL CARRO ✓' : 'AGREGAR AL CARRO';
      button.classList.toggle('added', added);
    });
  }
  function add(id) {
    if (!cart.includes(id)) cart.push(id);
    saveCart();
    const button = document.querySelector('[data-modal-cart="' + id + '"]');
    if (button) { button.textContent = 'AGREGADO AL CARRO ✓'; setTimeout(() => { if (button.isConnected) button.textContent = 'AGREGAR AL CARRO'; }, 1500); }
  }
  function renderCart() {
    const body = document.getElementById('cartBody');
    const selected = cart.map(id => works.find(work => work.id === id)).filter(Boolean);
    if (!selected.length) {
      body.innerHTML = '<h2>Tu carro</h2><p class="cartempty">Aún no has agregado obras.</p>';
      return;
    }
    const total = selected.reduce((sum, work) => sum + Number(work.price), 0);
    body.innerHTML = '<h2>Tu carro <span style="color:var(--muted);font:12px var(--sans)">· ' + selected.length + (selected.length === 1 ? ' obra' : ' obras') + '</span></h2>' +
      selected.map(work => '<div class="cartrow"><div><b>' + safe(work.title) + '</b><small>' + safe(work.artist) + ' · $' + Number(work.price).toLocaleString('es-CL') + '</small></div><button data-remove="' + work.id + '">QUITAR</button></div>').join('') +
      '<form id="checkoutForm"><div class="delivery-form"><label for="deliveryType">Tipo de entrega</label><select id="deliveryType" name="deliveryType" required><option value="">Selecciona una opción</option><option value="Presencial en Santiago">Presencial en Santiago</option><option value="Despacho">Despacho</option></select><div id="dispatchFields" class="dispatch-fields" hidden><label>Nombre<input name="customerName" autocomplete="name" required disabled></label><label>RUT<input name="rut" autocomplete="off" placeholder="12.345.678-9" required disabled></label><label class="full">Dirección<input name="address" autocomplete="street-address" required disabled></label><label>Ciudad<input name="city" autocomplete="address-level2" required disabled></label><label>Comuna<input name="commune" autocomplete="address-level3" required disabled></label><label>Teléfono<input name="customerPhone" type="tel" autocomplete="tel" required disabled></label><label>Correo<input name="customerEmail" type="email" autocomplete="email" required disabled></label></div></div><div class="carttotal"><span>Total</span><b>$' + total.toLocaleString('es-CL') + '</b></div><button class="buywa" id="buyWhatsApp" type="submit">COMPRAR POR WHATSAPP ↗</button></form>';
    body.querySelectorAll('[data-remove]').forEach(button => button.onclick = () => { cart = cart.filter(id => id !== Number(button.dataset.remove)); saveCart(); renderCart(); });
    const checkoutForm = document.getElementById('checkoutForm');
    const deliveryType = document.getElementById('deliveryType');
    const dispatchFields = document.getElementById('dispatchFields');
    deliveryType.onchange = () => {
      const needsAddress = deliveryType.value === 'Despacho';
      dispatchFields.hidden = !needsAddress;
      dispatchFields.querySelectorAll('input').forEach(input => { input.disabled = !needsAddress; });
    };
    checkoutForm.onsubmit = event => {
      event.preventDefault();
      if (!checkoutForm.reportValidity()) return;
      const form = new FormData(checkoutForm);
      const lines = selected.map(work => '• ' + work.title + ' — $' + Number(work.price).toLocaleString('es-CL'));
      let message = 'Hola Deco Umbral, quiero comprar estas obras:\n' + lines.join('\n') + '\n\nTotal: $' + total.toLocaleString('es-CL') + '\nTipo de entrega: ' + form.get('deliveryType');
      if (form.get('deliveryType') === 'Despacho') {
        message += '\n\nDatos para despacho:\nNombre: ' + form.get('customerName') + '\nRUT: ' + form.get('rut') + '\nDirección: ' + form.get('address') + '\nCiudad: ' + form.get('city') + '\nComuna: ' + form.get('commune') + '\nTeléfono: ' + form.get('customerPhone') + '\nCorreo: ' + form.get('customerEmail');
      }
      message += '\n\n¿Me ayudan a coordinar el pago y la entrega?';
      window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(message), '_blank', 'noopener');
    };
  }
  function safe(value) { return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])); }

  const previousRender = render;
  render = function () {
    previousRender();
    document.querySelectorAll('.card').forEach(card => {
      if (card.querySelector('.addcart')) return;
      const id = Number(card.querySelector('.artwork').dataset.id);
      const button = document.createElement('button');
      button.className = 'addcart'; button.dataset.cart = id;
      button.onclick = event => { event.stopPropagation(); add(id); };
      card.appendChild(button);
    });
    saveCart();
  };
  const previousOpenWork = openWork;
  openWork = function (id) {
    previousOpenWork(id);
    const oldLink = document.querySelector('#modalContent a.cta');
    if (!oldLink) return;
    const button = document.createElement('button');
    button.className = 'cta'; button.dataset.modalCart = id;
    button.textContent = 'AGREGAR AL CARRO';
    button.onclick = () => add(id);
    oldLink.replaceWith(button);
  };
  document.getElementById('cartOpen').onclick = () => { renderCart(); document.getElementById('cartModal').classList.add('show'); };
  document.getElementById('cartClose').onclick = () => document.getElementById('cartModal').classList.remove('show');
  document.getElementById('cartModal').onclick = event => { if (event.target.id === 'cartModal') event.currentTarget.classList.remove('show'); };
  document.addEventListener('keydown', event => { if (event.key === 'Escape') document.getElementById('cartModal').classList.remove('show'); });
  saveCart();
  render();
})();

