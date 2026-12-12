// Registro opcional de interesados: una pestaña discreta en la esquina, sin ventanas emergentes.
// Guarda el correo en una pestaña aparte de la hoja, sin ninguna relación con las respuestas de la encuesta.
(() => {
  const PERFIL = document.body.dataset.perfil || "pasajero";
  const CONTACTO = typeof window.CONTACTO_ESTUDIO === "string" ? window.CONTACTO_ESTUDIO : "";
  const YA = "interesado_registrado";
  const css = `
  .int{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));z-index:15;font-family:Nunito,system-ui,sans-serif}
  .int-pestana{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:0;border-radius:99px;background:var(--tinta,#14203a);color:#fff;font:800 .92rem/1 Nunito,system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 22px -10px rgb(20 32 58/.7);transition:transform .2s cubic-bezier(.16,1,.3,1)}
  .int-pestana:hover{transform:translateY(-2px)}
  .int-pestana:focus-visible,.int-cerrar:focus-visible{outline:3px solid var(--amarillo,#ffd100);outline-offset:2px}
  .int-pestana svg{width:18px;height:18px;flex:none}
  .int-panel{position:absolute;right:0;bottom:56px;width:min(320px,calc(100vw - 24px));padding:18px;border-radius:20px;background:#fff;color:var(--tinta,#14203a);box-shadow:0 22px 40px -16px rgb(20 32 58/.6);border:2px solid var(--linea,#eadfbd)}
  .int-panel[hidden]{display:none}
  .int-panel h2{font-family:var(--titulo,"Lilita One",system-ui,sans-serif);font-weight:400;font-size:1.3rem;line-height:1.15;margin:0 28px 6px 0}
  .int-panel p{font-size:.88rem;line-height:1.45;margin:0 0 10px;color:#4a3d2f}
  .int-panel input[type=email]{width:100%;min-height:46px;padding:0 12px;border:2px solid var(--linea,#eadfbd);border-radius:12px;font:inherit;background:#fff;color:inherit}
  .int-panel input[type=email]:focus{outline:3px solid var(--rojo,#b01019);outline-offset:1px;border-color:var(--rojo,#b01019)}
  .int-acepto{display:flex;gap:8px;align-items:flex-start;margin:10px 0;font-size:.8rem;line-height:1.4;font-weight:700}
  .int-acepto input{width:20px;height:20px;margin-top:1px;accent-color:var(--rojo,#b01019);flex:none}
  .int-enviar{width:100%;min-height:46px;border:0;border-radius:12px;background:var(--rojo,#b01019);color:#fff;font:400 1.1rem "Lilita One",system-ui,sans-serif;cursor:pointer}
  .int-enviar:disabled{background:#eee3c2;color:#7a6a47;cursor:default}
  .int-cerrar{position:absolute;top:8px;right:8px;width:36px;height:36px;border:0;border-radius:10px;background:transparent;font-size:1.4rem;line-height:1;color:var(--tinta,#14203a);cursor:pointer}
  .int-msg{font-size:.85rem;font-weight:800;margin-top:8px;color:var(--rojo,#b01019)}
  .int-msg.ok{color:#0b6b3a}
  .int-trampa{position:absolute;left:-9999px}
  .preguntando:not(.terminado) .int{display:none}
  @media (prefers-reduced-motion:reduce){.int-pestana{transition:none}}`;
  const estilo = document.createElement("style");
  estilo.textContent = css;
  document.head.append(estilo);

  const contenedor = document.createElement("div");
  contenedor.className = "int";
  contenedor.innerHTML = `
    <div class="int-panel" id="int-panel" role="dialog" aria-label="Registro de interesados" hidden>
      <button class="int-cerrar" type="button" aria-label="Cerrar">×</button>
      <h2>¿Quieres saber más?</h2>
      <p>Te avisamos cuando Toriro esté listo. Es opcional y no está unido a tus respuestas de la encuesta.</p>
      <form novalidate>
        <input type="email" name="correo" inputmode="email" autocomplete="email" placeholder="tucorreo@ejemplo.com" maxlength="120" aria-label="Tu correo">
        <input class="int-trampa" type="text" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">
        <label class="int-acepto"><input type="checkbox" name="acepto">Acepto que me escriban sobre Toriro. Puedo pedir que borren mi correo${CONTACTO ? " escribiendo a " + CONTACTO : " cuando quiera"}.</label>
        <button class="int-enviar" type="submit" disabled>Registrarme</button>
        <div class="int-msg" role="status" aria-live="polite"></div>
      </form>
    </div>
    <button class="int-pestana" type="button" aria-expanded="false" aria-controls="int-panel">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16v12H4zM4 7l8 6 8-6"/></svg>
      ¿Quieres saber más? Regístrate
    </button>`;
  document.body.append(contenedor);

  const pestana = contenedor.querySelector(".int-pestana");
  const panel = contenedor.querySelector(".int-panel");
  const form = contenedor.querySelector("form");
  const correo = form.correo, acepto = form.acepto, boton = form.querySelector(".int-enviar");
  const msg = contenedor.querySelector(".int-msg");
  const hecho = () => { try { return localStorage.getItem(YA) } catch { return null } };

  const abrir = (v) => {
    panel.hidden = !v;
    pestana.setAttribute("aria-expanded", String(v));
    if (v && !hecho()) correo.focus();
  };
  pestana.onclick = () => abrir(panel.hidden);
  contenedor.querySelector(".int-cerrar").onclick = () => { abrir(false); pestana.focus() };
  addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { abrir(false); pestana.focus() } });

  const valido = () => /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(correo.value.trim()) && acepto.checked;
  const revisar = () => { boton.disabled = !valido() };
  correo.oninput = acepto.onchange = revisar;

  if (hecho()) {
    form.hidden = true;
    msg.textContent = "Ya estás registrado. ¡Gracias!";
    msg.className = "int-msg ok";
    panel.insertBefore(msg, form);
  }

  form.onsubmit = async (e) => {
    e.preventDefault();
    if (!valido()) return;
    if (form.web.value) { msg.textContent = "Listo."; return; }   // trampa para bots
    boton.disabled = true; boton.textContent = "Enviando…"; msg.textContent = ""; msg.className = "int-msg";
    try {
      const res = await fetch(URL_RECEPTOR, { method: "POST", body: JSON.stringify({
        rol: "interesado", correo: correo.value.trim().toLowerCase(), perfil: PERFIL,
        fuente: (new URLSearchParams(location.search).get("c") || "abierto").slice(0, 30) }) });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error);
      try { localStorage.setItem(YA, "1") } catch {}
      form.hidden = true;
      msg.textContent = "¡Listo! Te escribiremos cuando haya novedades.";
      msg.className = "int-msg ok";
      panel.insertBefore(msg, form);
    } catch (err) {
      boton.disabled = false; boton.textContent = "Registrarme";
      msg.textContent = err.message === "correo" ? "Ese correo no parece válido." : "No se pudo registrar. Intenta de nuevo.";
    }
  };
})();

// Contador de visitas anónimo: una visita por sesión y el inicio de la encuesta. No guarda IP ni datos personales.
(() => {
  const fuente = (new URLSearchParams(location.search).get("c") || "abierto").slice(0, 30);
  const pagina = location.pathname.endsWith("conductores.html") ? "conductores" : "pasajeros";
  const enviar = (evento) => {
    try {
      fetch(URL_RECEPTOR, { method: "POST", mode: "no-cors", keepalive: true,
        body: JSON.stringify({ rol: "visita", evento, pagina, fuente }) });
    } catch {}
  };
  window.toriroEvento = enviar;
  try {
    if (!sessionStorage.getItem("visita_contada")) { sessionStorage.setItem("visita_contada", "1"); enviar("visita"); }
  } catch { enviar("visita"); }
})();
