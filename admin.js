(() => {
  const modal = document.getElementById('adminModal');
  const body = document.getElementById('adminBody');
  const passwordKey = 'deco-umbral-admin-pass';
  const usernameKey = 'deco-umbral-admin-user';
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function start() {
    modal.classList.add('show');
    localStorage.getItem(passwordKey) && localStorage.getItem(usernameKey) ? login() : setup();
  }
  function setup() {
    body.innerHTML = '<div class="eyebrow">Deco Umbral · Acceso privado</div><h2>Crear acceso de administración</h2><p>Define el único usuario y contraseña. No se requiere registro ni verificación por correo.</p><form id="adminSetup"><div class="adminform"><label>Usuario único<input name="user" required autocomplete="username"></label><label>Contraseña (mínimo 8 caracteres)<input name="pass" type="password" minlength="8" required autocomplete="new-password"></label><label>Repetir contraseña<input name="confirm" type="password" minlength="8" required autocomplete="new-password"></label></div><div id="adminNotice" class="adminnotice"></div><button class="adminbtn primary">GUARDAR ACCESO</button></form><p class="adminhint">Este acceso queda guardado en este navegador. Para protegerlo en una tienda publicada, se necesita autenticación en un servidor.</p>';
    document.getElementById('adminSetup').onsubmit = event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget), pass = form.get('pass'), user = form.get('user').trim();
      if (pass !== form.get('confirm')) { document.getElementById('adminNotice').textContent = 'Las contraseñas no coinciden.'; return; }
      localStorage.setItem(usernameKey, user); localStorage.setItem(passwordKey, pass); dashboard();
    };
  }
  function login() {
    body.innerHTML = '<div class="eyebrow">Deco Umbral · Acceso privado</div><h2>Administración</h2><p>Ingresa el único usuario y contraseña de la tienda.</p><form id="adminLogin"><div class="adminform"><label>Usuario<input name="user" required autocomplete="username"></label><label>Contraseña<input name="pass" type="password" required autocomplete="current-password"></label></div><div id="adminNotice" class="adminnotice"></div><button class="adminbtn primary">ENTRAR</button></form>';
    document.getElementById('adminLogin').onsubmit = event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      if (form.get('user').trim() === localStorage.getItem(usernameKey) && form.get('pass') === localStorage.getItem(passwordKey)) dashboard();
      else document.getElementById('adminNotice').textContent = 'Contraseña incorrecta.';
    };
  }
  function dashboard() {
    body.innerHTML = '<div class="eyebrow">Deco Umbral · Panel privado</div><h2>Gestionar catálogo</h2><p>Los cambios se guardan en este navegador y se reflejan en el catálogo de esta tienda.</p><div class="adminactions"><button class="adminbtn primary" id="addWork">+ AÑADIR OBRA</button><button class="adminbtn" id="changePass">Cambiar usuario y clave</button><button class="adminbtn" id="adminExit">Cerrar sesión</button></div><div id="adminNotice" class="adminnotice"></div><div id="adminList"></div><div class="adminsection"><div class="eyebrow">Contacto de la galería</div><div class="adminform"><label>Correo de contacto<input id="contactEmail" type="email"></label></div><button class="adminbtn" id="saveEmail">Guardar correo</button></div>';
    const emailInput = document.getElementById('contactEmail');
    emailInput.value = localStorage.getItem('deco-umbral-email') || 'hola@deco-umbral.cl';
    const list = document.getElementById('adminList');
    list.innerHTML = works.map(work => '<div class="adminwork"><div><b>' + escapeHTML(work.title) + '</b><small>' + escapeHTML(work.artist) + ' · ' + escapeHTML(work.style) + ' · $' + Number(work.price).toLocaleString('es-CL') + '</small></div><div class="adminactions"><button data-edit="' + work.id + '">Editar</button><button data-delete="' + work.id + '">Eliminar</button></div></div>').join('');
    document.getElementById('addWork').onclick = () => editor(null);
    list.querySelectorAll('[data-edit]').forEach(button => button.onclick = () => editor(+button.dataset.edit));
    list.querySelectorAll('[data-delete]').forEach(button => button.onclick = () => {
      if (!confirm('¿Eliminar esta obra del catálogo?')) return;
      works.splice(works.findIndex(work => work.id === +button.dataset.delete), 1); saveWorks(); render(); dashboard();
    });
    document.getElementById('saveEmail').onclick = () => {
      localStorage.setItem('deco-umbral-email', emailInput.value.trim());
      document.getElementById('adminNotice').textContent = 'Correo guardado.'; updateEmail();
    };
    document.getElementById('changePass').onclick = changeCredentials;
    document.getElementById('adminExit').onclick = login;
  }
  function editor(id) {
    const work = works.find(item => item.id === id) || {title:'',artist:'',style:'Abstracto',price:'',size:'',shape:'forms'};
    const styles = ['Decorativo','Abstracto','Paisaje','Botánico','Figurativo'].map(style => '<option ' + (style === work.style ? 'selected' : '') + '>' + style + '</option>').join('');
    const shapesList = ['sunset','waves','leaf','figure','hill','forms','garden','duo'].map(shape => '<option ' + (shape === work.shape ? 'selected' : '') + '>' + shape + '</option>').join('');
    body.innerHTML = '<div class="eyebrow">' + (id ? 'Editar obra' : 'Nueva pieza') + '</div><h2>' + (id ? 'Actualizar ficha' : 'Añadir al catálogo') + '</h2><form id="workForm"><div class="adminform"><label>Nombre de la obra<input name="title" required value="' + escapeHTML(work.title) + '"></label><label>Artista<input name="artist" required value="' + escapeHTML(work.artist) + '"></label><label>Estilo<select name="style">' + styles + '</select></label><label>Precio en pesos chilenos<input name="price" type="number" min="0" required value="' + escapeHTML(work.price) + '"></label><label>Medidas<input name="size" required placeholder="60 × 80 cm" value="' + escapeHTML(work.size) + '"></label><label>Ilustración<select name="shape">' + shapesList + '</select></label></div><div class="adminnotice" id="adminNotice"></div><div class="adminactions"><button class="adminbtn primary">GUARDAR OBRA</button><button class="adminbtn" type="button" id="cancelEdit">VOLVER</button></div></form>';
    document.getElementById('cancelEdit').onclick = dashboard;
    document.getElementById('workForm').onsubmit = event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const updated = {id: id || Date.now(), title:form.get('title').trim(), artist:form.get('artist').trim(), style:form.get('style'), price:Number(form.get('price')), size:form.get('size').trim(), shape:form.get('shape'), image:work.image || ''};
      if (id) works[works.findIndex(item => item.id === id)] = updated; else works.unshift(updated);
      saveWorks(); render(); dashboard();
    };
  }
  function saveWorks() { localStorage.setItem('deco-umbral-works', JSON.stringify(works)); }
  function changeCredentials() {
    body.innerHTML = '<div class="eyebrow">Seguridad</div><h2>Cambiar usuario y clave</h2><form id="passForm"><div class="adminform"><label>Usuario actual<input name="oldUser" required></label><label>Contraseña actual<input name="old" type="password" required></label><label>Nuevo usuario<input name="nextUser" required></label><label>Nueva contraseña<input name="next" type="password" minlength="8" required></label></div><div class="adminnotice" id="adminNotice"></div><div class="adminactions"><button class="adminbtn primary">ACTUALIZAR ACCESO</button><button class="adminbtn" id="cancelPass" type="button">VOLVER</button></div></form>';
    document.getElementById('cancelPass').onclick = dashboard;
    document.getElementById('passForm').onsubmit = event => {
      event.preventDefault(); const form = new FormData(event.currentTarget);
      if (form.get('oldUser').trim() !== localStorage.getItem(usernameKey) || form.get('old') !== localStorage.getItem(passwordKey)) { document.getElementById('adminNotice').textContent = 'El usuario o la contraseña actual no coinciden.'; return; }
      localStorage.setItem(usernameKey, form.get('nextUser').trim()); localStorage.setItem(passwordKey, form.get('next')); dashboard();
    };
  }
  function updateEmail() {
    const email = localStorage.getItem('deco-umbral-email') || 'hola@deco-umbral.cl';
    document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
      const subject = link.href.match(/subject=([^&]*)/); link.href = 'mailto:' + email + (subject ? '?subject=' + subject[1] : '');
    });
  }
  document.getElementById('adminOpen').onclick = event => { event.preventDefault(); start(); };
  document.getElementById('adminClose').onclick = () => modal.classList.remove('show');
  modal.onclick = event => { if (event.target === modal) modal.classList.remove('show'); };
  updateEmail();
})();
