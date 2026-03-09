import { base44 } from "./base44-client.js";

const panelStatus = document.querySelector("#panel-status");
const logoutBtn = document.querySelector("#panel-logout-btn");
const userName = document.querySelector("#user-name");
const userEmail = document.querySelector("#user-email");
const userRole = document.querySelector("#user-role");
const salesCount = document.querySelector("#sales-count");
const salesList = document.querySelector("#sales-list");
const salesForm = document.querySelector("#sales-form");
const saleFormStatus = document.querySelector("#sale-form-status");

let currentUser = null;

const setPanelStatus = (message, state = "") => {
  if (!panelStatus) return;
  panelStatus.textContent = message;
  panelStatus.className = state;
};

const setSaleStatus = (message, state = "") => {
  if (!saleFormStatus) return;
  saleFormStatus.textContent = message;
  saleFormStatus.className = state;
};

const renderUser = () => {
  userName.textContent = currentUser?.full_name || currentUser?.fullName || currentUser?.name || "-";
  userEmail.textContent = currentUser?.email || "-";
  userRole.textContent = currentUser?.role || "-";
};

const renderSalesPlaceholder = () => {
  if (salesCount) salesCount.textContent = "-";

  if (salesList) {
    salesList.innerHTML = `
      <article>
        <h3>Ventas no activadas todavía</h3>
        <p>El login ya funciona con Base44. Las ventas reales se activarán cuando crees la entidad <strong>Sale</strong>.</p>
      </article>
    `;
  }

  if (salesForm) {
    const inputs = salesForm.querySelectorAll("input, textarea, button");
    inputs.forEach((el) => {
      el.disabled = true;
    });
  }

  setSaleStatus("Formulario desactivado hasta que exista la entidad Sale en Base44.", "pending");
};

const requireAuth = async () => {
  try {
    const isAuth = await base44.auth.isAuthenticated();

    if (!isAuth) {
      base44.auth.loginWithProvider('google', `${window.location.origin}/panel.html`);
      return false;
    }

    currentUser = await base44.auth.me();
    return true;
  } catch (error) {
    console.error("Error comprobando sesión en panel:", error);
    setPanelStatus("No se pudo verificar la sesión.", "err");
    return false;
  }
};

logoutBtn?.addEventListener("click", () => {
  base44.auth.logout("/");
});

salesForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  setSaleStatus("La creación de ventas se activará cuando exista la entidad Sale.", "pending");
});

const init = async () => {
  const ok = await requireAuth();
  if (!ok) return;

  renderUser();
  renderSalesPlaceholder();
  setPanelStatus("Sesión iniciada correctamente.", "ok");
};

init();