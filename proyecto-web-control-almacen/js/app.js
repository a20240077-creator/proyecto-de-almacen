const STORAGE_KEYS = {
  user: "almacen_user",
  userRole: "almacen_user_role",
  savedUser: "almacen_saved_user",
  users: "almacen_users",
  products: "almacen_products",
  movements: "almacen_movements"
};

const DEFAULT_USERS = [
  { id: 1, username: "admin", password: "admin123", name: "Administrador general", role: "Administrador", active: true },
  { id: 2, username: "almacenista", password: "almacen123", name: "Usuario almacenista", role: "Almacenista", active: true }
];

const DEFAULT_PRODUCTS = [
  { id: 1, code: "PRD-001", name: "Teclado USB", category: "Perifericos", price: 250, stock: 32, minStock: 10, active: true },
  { id: 2, code: "PRD-002", name: "Mouse optico", category: "Perifericos", price: 180, stock: 18, minStock: 8, active: true },
  { id: 3, code: "PRD-003", name: "Monitor 24", category: "Pantallas", price: 2500, stock: 7, minStock: 3, active: true },
  { id: 4, code: "PRD-004", name: "Cable HDMI", category: "Accesorios", price: 120, stock: 45, minStock: 10, active: true },
  { id: 5, code: "PRD-005", name: "Papel bond", category: "Papeleria", price: 95, stock: 4, minStock: 10, active: true },
  { id: 6, code: "PRD-006", name: "USB 32GB", category: "Almacenamiento", price: 210, stock: 3, minStock: 5, active: true }
];

const DEFAULT_MOVEMENTS = [
  { id: 1, date: "2026-03-11 10:45", type: "Entrada", productId: 4, productName: "Cable HDMI", quantity: 15, user: "Esperanza", note: "Entrada de accesorios" },
  { id: 2, date: "2026-03-11 10:05", type: "Salida", productId: 3, productName: "Monitor 24", quantity: 2, user: "Angel", note: "Entrega a laboratorio" },
  { id: 3, date: "2026-03-11 09:40", type: "Salida", productId: 2, productName: "Mouse optico", quantity: 5, user: "Miguel", note: "Ajuste por consumo interno" },
  { id: 4, date: "2026-03-11 08:15", type: "Entrada", productId: 1, productName: "Teclado USB", quantity: 20, user: "Brandon", note: "Recepcion de pedido" }
];

function seedData() {
  if (!localStorage.getItem(STORAGE_KEYS.users)) {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(DEFAULT_USERS));
  }

  if (!localStorage.getItem(STORAGE_KEYS.products)) {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(DEFAULT_PRODUCTS));
  }

  if (!localStorage.getItem(STORAGE_KEYS.movements)) {
    localStorage.setItem(STORAGE_KEYS.movements, JSON.stringify(DEFAULT_MOVEMENTS));
  }
}

function getUsers() {
  seedData();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.users)) || [];
}

function authenticateUser(username, password) {
  const users = getUsers();
  return users.find((user) => {
    return user.active && user.username.toLowerCase() === username.toLowerCase() && user.password === password;
  }) || null;
}

function getProducts() {
  seedData();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.products)) || [];
}

function saveProducts(products) {
  localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
}

function getMovements() {
  seedData();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.movements)) || [];
}

function saveMovements(movements) {
  localStorage.setItem(STORAGE_KEYS.movements, JSON.stringify(movements));
}

function getCurrentUser() {
  return localStorage.getItem(STORAGE_KEYS.user);
}

function getCurrentUserRole() {
  return localStorage.getItem(STORAGE_KEYS.userRole) || "";
}

function setStatus(id, message, type = "") {
  const element = document.getElementById(id);
  if (!element) return;

  element.textContent = message;
  element.className = "status-text";

  if (type) {
    element.classList.add(`status-${type}`);
  }
}

function formatCurrency(value) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2
  }).format(value);
}

function formatDateChip() {
  return new Date().toLocaleDateString("es-MX", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function nowStamp() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

function findProductById(productId) {
  return getProducts().find((product) => product.id === Number(productId));
}

function lowStockProducts(products = getProducts()) {
  return products.filter((product) => product.active && product.stock <= product.minStock);
}

function buildEmptyRow(message, columns) {
  return `<tr class="empty-row"><td colspan="${columns}">${message}</td></tr>`;
}

function requireAuth() {
  seedData();
  const user = getCurrentUser();

  if (!user) {
    window.location.href = "login.html";
    return false;
  }

  const userElement = document.getElementById("currentUser");
  const dateElement = document.getElementById("currentDate");

  if (userElement) userElement.textContent = user;
  if (dateElement) dateElement.textContent = formatDateChip();

  return true;
}

function logout() {
  localStorage.removeItem(STORAGE_KEYS.user);
  localStorage.removeItem(STORAGE_KEYS.userRole);
  window.location.href = "login.html";
}

function bootPage(page) {
  if (!requireAuth()) return;

  if (page === "dashboard") renderDashboard();
  if (page === "productos") initProductsPage();
  if (page === "movimientos") initMovementsPage();
  if (page === "reportes") renderReports();
}

function initLogin() {
  seedData();

  const loginForm = document.getElementById("loginForm");
  if (!loginForm) return;

  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const rememberMeInput = document.getElementById("rememberMe");
  const savedUser = localStorage.getItem(STORAGE_KEYS.savedUser);

  if (getCurrentUser()) {
    window.location.href = "dashboard.html";
    return;
  }

  if (savedUser) {
    usernameInput.value = savedUser;
    rememberMeInput.checked = true;
  }

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    const user = authenticateUser(username, password);

    if (user) {
      localStorage.setItem(STORAGE_KEYS.user, `${user.name} (${user.role})`);
      localStorage.setItem(STORAGE_KEYS.userRole, user.role);

      if (rememberMeInput.checked) {
        localStorage.setItem(STORAGE_KEYS.savedUser, user.username);
      } else {
        localStorage.removeItem(STORAGE_KEYS.savedUser);
      }

      setStatus("loginMessage", "Acceso correcto. Redirigiendo...", "success");
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 600);
      return;
    }

    setStatus("loginMessage", "Usuario o contrasena incorrectos o cuenta inactiva.", "error");
    passwordInput.focus();
  });
}

function renderDashboard() {
  const products = getProducts();
  const movements = getMovements();
  const lowStock = lowStockProducts(products);
  const entries = movements.filter((movement) => movement.type === "Entrada").length;
  const exits = movements.filter((movement) => movement.type === "Salida").length;

  const stats = [
    ["Productos activos", products.filter((product) => product.active).length],
    ["Entradas registradas", entries],
    ["Salidas registradas", exits],
    ["Alertas activas", lowStock.length]
  ];

  const statsGrid = document.getElementById("statsGrid");
  const recentTable = document.getElementById("recentMovements");
  const lowStockList = document.getElementById("lowStockList");

  if (statsGrid) {
    statsGrid.innerHTML = stats.map(([label, value]) => `
      <article class="stat-card">
        <h3>${label}</h3>
        <strong>${value}</strong>
      </article>
    `).join("");
  }

  if (recentTable) {
    const recentRows = movements.slice(0, 6).map((movement) => `
      <tr>
        <td>${movement.date}</td>
        <td>${movement.type}</td>
        <td>${movement.productName}</td>
        <td>${movement.quantity}</td>
        <td>${movement.user}</td>
      </tr>
    `).join("");

    recentTable.innerHTML = recentRows || buildEmptyRow("No hay movimientos registrados.", 5);
  }

  if (lowStockList) {
    lowStockList.innerHTML = lowStock.length
      ? lowStock.map((product) => `<li><strong>${product.name}</strong> - stock actual ${product.stock}, minimo ${product.minStock}</li>`).join("")
      : "<li>No existen productos con stock bajo.</li>";
  }
}

function resetProductForm(clearMessage = true) {
  const form = document.getElementById("productForm");
  if (!form) return;

  form.reset();
  document.getElementById("productId").value = "";
  if (clearMessage) {
    setStatus("productMessage", "");
  }
}

function bindProductSearch() {
  const searchInput = document.getElementById("productSearch");
  if (!searchInput || searchInput.dataset.bound) return;

  searchInput.dataset.bound = "true";
  searchInput.addEventListener("input", renderProductsTable);
}

function bindProductActions() {
  const table = document.getElementById("productsTable");
  if (!table || table.dataset.bound) return;

  table.dataset.bound = "true";
  table.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const productId = Number(button.dataset.id);
    const action = button.dataset.action;
    const products = getProducts();
    const product = products.find((item) => item.id === productId);
    if (!product) return;

    if (action === "edit") {
      document.getElementById("productId").value = product.id;
      document.getElementById("productCode").value = product.code;
      document.getElementById("productName").value = product.name;
      document.getElementById("productCategory").value = product.category;
      document.getElementById("productPrice").value = product.price;
      document.getElementById("productStock").value = product.stock;
      document.getElementById("productMinStock").value = product.minStock;
      setStatus("productMessage", `Editando producto ${product.name}.`, "success");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (action === "toggle") {
      product.active = !product.active;
      saveProducts(products);
      renderProductsTable();
      updateMovementProductOptions();
      setStatus("productMessage", `Producto ${product.active ? "activado" : "desactivado"} correctamente.`, "success");
      return;
    }

    if (action === "delete") {
      const filtered = products.filter((item) => item.id !== productId);
      saveProducts(filtered);
      renderProductsTable();
      updateMovementProductOptions();
      setStatus("productMessage", "Producto eliminado del prototipo.", "success");
    }
  });
}

function initProductsPage() {
  bindProductSearch();
  bindProductActions();
  renderProductsTable();

  const form = document.getElementById("productForm");
  if (!form || form.dataset.bound) return;

  form.dataset.bound = "true";
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const id = Number(document.getElementById("productId").value);
    const code = document.getElementById("productCode").value.trim();
    const name = document.getElementById("productName").value.trim();
    const category = document.getElementById("productCategory").value.trim();
    const price = Number(document.getElementById("productPrice").value);
    const stock = Number(document.getElementById("productStock").value);
    const minStock = Number(document.getElementById("productMinStock").value);
    const products = getProducts();

    const duplicate = products.find((product) => product.code.toLowerCase() === code.toLowerCase() && product.id !== id);
    if (duplicate) {
      setStatus("productMessage", "El codigo ya existe. Usa un codigo distinto.", "error");
      return;
    }

    if (id) {
      const product = products.find((item) => item.id === id);
      if (!product) return;
      product.code = code;
      product.name = name;
      product.category = category;
      product.price = price;
      product.stock = stock;
      product.minStock = minStock;
      saveProducts(products);
      setStatus("productMessage", "Producto actualizado correctamente.", "success");
    } else {
      const newProduct = {
        id: products.length ? Math.max(...products.map((product) => product.id)) + 1 : 1,
        code,
        name,
        category,
        price,
        stock,
        minStock,
        active: true
      };
      products.push(newProduct);
      saveProducts(products);
      setStatus("productMessage", "Producto registrado correctamente.", "success");
    }

    resetProductForm(false);
    renderProductsTable();
    updateMovementProductOptions();
  });
}

function renderProductsTable() {
  const table = document.getElementById("productsTable");
  if (!table) return;

  const query = (document.getElementById("productSearch")?.value || "").trim().toLowerCase();
  const products = getProducts().filter((product) => {
    if (!query) return true;
    return `${product.code} ${product.name}`.toLowerCase().includes(query);
  });

  if (!products.length) {
    table.innerHTML = buildEmptyRow("No hay productos que coincidan con la busqueda.", 8);
    return;
  }

  table.innerHTML = products.map((product) => {
    let badgeClass = "badge-ok";
    let badgeLabel = "Disponible";

    if (!product.active) {
      badgeClass = "badge-off";
      badgeLabel = "Inactivo";
    } else if (product.stock <= product.minStock) {
      badgeClass = "badge-warning";
      badgeLabel = "Stock bajo";
    }

    return `
      <tr>
        <td>${product.code}</td>
        <td>${product.name}</td>
        <td>${product.category}</td>
        <td>${formatCurrency(product.price)}</td>
        <td>${product.stock}</td>
        <td>${product.minStock}</td>
        <td><span class="badge ${badgeClass}">${badgeLabel}</span></td>
        <td>
          <div class="row-actions">
            <button class="action-edit" type="button" data-action="edit" data-id="${product.id}">Editar</button>
            <button class="action-toggle" type="button" data-action="toggle" data-id="${product.id}">
              ${product.active ? "Desactivar" : "Activar"}
            </button>
            <button class="action-delete" type="button" data-action="delete" data-id="${product.id}">Eliminar</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function updateMovementProductOptions() {
  const select = document.getElementById("movementProduct");
  if (!select) return;

  const activeProducts = getProducts().filter((product) => product.active);
  select.innerHTML = `
    <option value="">Seleccione un producto</option>
    ${activeProducts.map((product) => `<option value="${product.id}">${product.code} - ${product.name}</option>`).join("")}
  `;
}

function bindMovementFilter() {
  const filter = document.getElementById("movementFilter");
  if (!filter || filter.dataset.bound) return;

  filter.dataset.bound = "true";
  filter.addEventListener("change", renderMovementsTable);
}

function initMovementsPage() {
  updateMovementProductOptions();
  bindMovementFilter();
  renderMovementsTable();

  const userField = document.getElementById("movementUser");
  if (userField && !userField.value) {
    userField.value = getCurrentUser() || "Administrador";
  }

  const form = document.getElementById("movementForm");
  if (!form || form.dataset.bound) return;

  form.dataset.bound = "true";
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const productId = Number(document.getElementById("movementProduct").value);
    const type = document.getElementById("movementType").value;
    const quantity = Number(document.getElementById("movementQuantity").value);
    const user = document.getElementById("movementUser").value.trim();
    const note = document.getElementById("movementNote").value.trim();

    if (!productId) {
      setStatus("movementMessage", "Selecciona un producto valido.", "error");
      return;
    }

    if (quantity <= 0) {
      setStatus("movementMessage", "La cantidad debe ser mayor a cero.", "error");
      return;
    }

    const products = getProducts();
    const product = products.find((item) => item.id === productId);
    if (!product) {
      setStatus("movementMessage", "El producto ya no esta disponible.", "error");
      return;
    }

    if (type === "Salida" && quantity > product.stock) {
      setStatus("movementMessage", "No hay stock suficiente para realizar la salida.", "error");
      return;
    }

    product.stock = type === "Entrada" ? product.stock + quantity : product.stock - quantity;
    saveProducts(products);

    const movements = getMovements();
    movements.unshift({
      id: movements.length ? Math.max(...movements.map((movement) => movement.id)) + 1 : 1,
      date: nowStamp(),
      type,
      productId: product.id,
      productName: product.name,
      quantity,
      user,
      note: note || "-"
    });
    saveMovements(movements);

    form.reset();
    document.getElementById("movementUser").value = getCurrentUser() || "Administrador";
    updateMovementProductOptions();
    renderMovementsTable();
    setStatus("movementMessage", "Movimiento registrado correctamente.", "success");
  });
}

function renderMovementsTable() {
  const table = document.getElementById("movementsTable");
  if (!table) return;

  const filter = document.getElementById("movementFilter")?.value || "Todos";
  const movements = getMovements().filter((movement) => filter === "Todos" ? true : movement.type === filter);

  if (!movements.length) {
    table.innerHTML = buildEmptyRow("No hay movimientos para el filtro seleccionado.", 6);
    return;
  }

  table.innerHTML = movements.map((movement) => `
    <tr>
      <td>${movement.date}</td>
      <td>${movement.type}</td>
      <td>${movement.productName}</td>
      <td>${movement.quantity}</td>
      <td>${movement.user}</td>
      <td>${movement.note || "-"}</td>
    </tr>
  `).join("");
}

function renderReports() {
  const products = getProducts();
  const movements = getMovements();
  const lowStock = lowStockProducts(products);
  const totalUnits = products.filter((product) => product.active).reduce((sum, product) => sum + product.stock, 0);
  const activeProducts = products.filter((product) => product.active);

  const cards = [
    ["Productos activos", activeProducts.length],
    ["Unidades en inventario", totalUnits],
    ["Movimientos totales", movements.length],
    ["Alertas de stock bajo", lowStock.length]
  ];

  const reportCards = document.getElementById("reportCards");
  const lowStockList = document.getElementById("reportLowStock");
  const recentMovements = document.getElementById("reportRecentMovements");
  const inventoryTable = document.getElementById("reportInventoryTable");

  if (reportCards) {
    reportCards.innerHTML = cards.map(([label, value]) => `
      <article class="stat-card">
        <h3>${label}</h3>
        <strong>${value}</strong>
      </article>
    `).join("");
  }

  if (lowStockList) {
    lowStockList.innerHTML = lowStock.length
      ? lowStock.map((product) => `<li><strong>${product.name}</strong> - actual ${product.stock}, minimo ${product.minStock}</li>`).join("")
      : "<li>No existen alertas activas.</li>";
  }

  if (recentMovements) {
    recentMovements.innerHTML = movements.slice(0, 5).length
      ? movements.slice(0, 5).map((movement) => `<li>${movement.date} - ${movement.type} de <strong>${movement.productName}</strong> por ${movement.user} (${movement.quantity})</li>`).join("")
      : "<li>No hay movimientos registrados.</li>";
  }

  if (inventoryTable) {
    inventoryTable.innerHTML = products.length
      ? products.map((product) => {
        let badgeClass = "badge-ok";
        let badgeLabel = "Disponible";
        if (!product.active) {
          badgeClass = "badge-off";
          badgeLabel = "Inactivo";
        } else if (product.stock <= product.minStock) {
          badgeClass = "badge-warning";
          badgeLabel = "Stock bajo";
        }

        return `
          <tr>
            <td>${product.code}</td>
            <td>${product.name}</td>
            <td>${product.category}</td>
            <td>${formatCurrency(product.price)}</td>
            <td>${product.stock}</td>
            <td>${product.minStock}</td>
            <td><span class="badge ${badgeClass}">${badgeLabel}</span></td>
          </tr>
        `;
      }).join("")
      : buildEmptyRow("No existen productos registrados.", 7);
  }
}

function downloadCsv(filename, rows) {
  const content = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function exportInventoryCsv() {
  const products = getProducts();
  const rows = [
    ["Codigo", "Producto", "Categoria", "Precio", "Stock", "Stock minimo", "Activo"]
  ];

  products.forEach((product) => {
    rows.push([
      product.code,
      product.name,
      product.category,
      product.price,
      product.stock,
      product.minStock,
      product.active ? "Si" : "No"
    ]);
  });

  downloadCsv("inventario_control_almacen.csv", rows);
}

function exportMovementsCsv() {
  const movements = getMovements();
  const rows = [
    ["Fecha", "Tipo", "Producto", "Cantidad", "Usuario", "Nota"]
  ];

  movements.forEach((movement) => {
    rows.push([
      movement.date,
      movement.type,
      movement.productName,
      movement.quantity,
      movement.user,
      movement.note
    ]);
  });

  downloadCsv("movimientos_control_almacen.csv", rows);
}

document.addEventListener("DOMContentLoaded", initLogin);
