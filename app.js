(function () {
  "use strict";

  const CART_KEY = "lumen-market-cart-v1";
  const PRODUCTS_KEY = "lumen-market-products-v1";

  const DEFAULT_PRODUCTS = [
    {
      id: "linen-throw",
      name: "Linen throw",
      category: "home",
      price: 78,
      description: "Breathable Belgian linen in natural oat.",
      image: "https://images.unsplash.com/photo-1584100936595-c9d1d1a9d0b6?w=600&q=80",
    },
    {
      id: "ceramic-mug-set",
      name: "Ceramic mug set",
      category: "kitchen",
      price: 42,
      description: "Set of two matte stoneware mugs.",
      image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80",
    },
    {
      id: "cedar-diffuser",
      name: "Cedar diffuser",
      category: "home",
      price: 36,
      description: "Subtle wood notes for small spaces.",
      image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=600&q=80",
    },
    {
      id: "chef-knife",
      name: "Chef knife",
      category: "kitchen",
      price: 89,
      description: "German steel, balanced 8-inch blade.",
      image: "https://images.unsplash.com/photo-1593618998160-e34014e67546?w=600&q=80",
    },
    {
      id: "yoga-mat",
      name: "Yoga mat",
      category: "wellness",
      price: 54,
      description: "Dense cushion with non-slip base.",
      image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&q=80",
    },
    {
      id: "herbal-tea",
      name: "Herbal tea trio",
      category: "wellness",
      price: 24,
      description: "Chamomile, mint, and rooibos tins.",
      image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&q=80",
    },
    {
      id: "cutting-board",
      name: "Edge-grain board",
      category: "kitchen",
      price: 65,
      description: "Sustainably sourced hardwood.",
      image: "https://images.unsplash.com/photo-1615485925600-97237c666fc1?w=600&q=80",
    },
    {
      id: "table-lamp",
      name: "Table lamp",
      category: "home",
      price: 112,
      description: "Warm dimmable LED, linen shade.",
      image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80",
    },
  ];

  /** @type {typeof DEFAULT_PRODUCTS} */
  let products = [];

  /** @type {Record<string, number>} */
  let cart = loadCart();

  const els = {
    categoryFilters: document.getElementById("categoryFilters"),
    productGrid: document.getElementById("productGrid"),
    emptyProducts: document.getElementById("emptyProducts"),
    cartToggle: document.getElementById("cartToggle"),
    cartClose: document.getElementById("cartClose"),
    cartBackdrop: document.getElementById("cartBackdrop"),
    cartPanel: document.getElementById("cartPanel"),
    cartBody: document.getElementById("cartBody"),
    cartBadge: document.getElementById("cartBadge"),
    cartSubtotal: document.getElementById("cartSubtotal"),
    checkoutBtn: document.getElementById("checkoutBtn"),
    toast: document.getElementById("toast"),
    year: document.getElementById("year"),
    productForm: document.getElementById("productForm"),
    formHeading: document.getElementById("formHeading"),
    formProductId: document.getElementById("formProductId"),
    fieldName: document.getElementById("fieldName"),
    fieldCategory: document.getElementById("fieldCategory"),
    fieldPrice: document.getElementById("fieldPrice"),
    fieldDescription: document.getElementById("fieldDescription"),
    fieldImage: document.getElementById("fieldImage"),
    formSubmit: document.getElementById("formSubmit"),
    formClear: document.getElementById("formClear"),
    adminTableBody: document.getElementById("adminTableBody"),
    adminEmpty: document.getElementById("adminEmpty"),
    restoreDefaults: document.getElementById("restoreDefaults"),
  };

  let activeCategory = "all";
  let toastTimer = null;

  function normalizeProduct(raw) {
    const price = typeof raw.price === "string" ? parseFloat(raw.price) : Number(raw.price);
    return {
      id: String(raw.id || "").trim(),
      name: String(raw.name || "").trim(),
      category: String(raw.category || "").trim().toLowerCase(),
      price,
      description: String(raw.description || "").trim(),
      image: String(raw.image || "").trim(),
    };
  }

  function isValidProduct(p) {
    return (
      !!p.id &&
      !!p.name &&
      !!p.category &&
      Number.isFinite(p.price) &&
      p.price >= 0 &&
      !!p.description &&
      !!p.image
    );
  }

  function loadProductsFromStorage() {
    try {
      const raw = localStorage.getItem(PRODUCTS_KEY);
      if (raw === null) return null;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return null;
      return parsed.map(normalizeProduct).filter(isValidProduct);
    } catch {
      return null;
    }
  }

  function saveProducts() {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  }

  function initProducts() {
    const loaded = loadProductsFromStorage();
    if (loaded === null) {
      products = structuredClone(DEFAULT_PRODUCTS);
      saveProducts();
    } else {
      products = loaded;
    }
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return typeof parsed === "object" && parsed !== null ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  function pruneCartToCatalog() {
    const ids = new Set(products.map((p) => p.id));
    let changed = false;
    for (const id of Object.keys(cart)) {
      if (!ids.has(id)) {
        delete cart[id];
        changed = true;
      }
    }
    if (changed) saveCart();
  }

  function formatMoney(n) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(n);
  }

  function getProduct(id) {
    return products.find((p) => p.id === id);
  }

  function cartItemCount() {
    return Object.values(cart).reduce((a, q) => a + q, 0);
  }

  function cartSubtotalAmount() {
    let total = 0;
    for (const [id, qty] of Object.entries(cart)) {
      const p = getProduct(id);
      if (p) total += p.price * qty;
    }
    return total;
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.hidden = false;
    els.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove("is-visible");
      setTimeout(() => {
        els.toast.hidden = true;
      }, 300);
    }, 2200);
  }

  function setCartOpen(open) {
    if (!els.cartPanel || !els.cartBackdrop || !els.cartToggle) return;
    els.cartPanel.hidden = false;
    els.cartBackdrop.hidden = false;
    requestAnimationFrame(() => {
      els.cartPanel.classList.toggle("is-open", open);
      els.cartBackdrop.classList.toggle("is-open", open);
    });
    els.cartToggle.setAttribute("aria-expanded", String(open));
    if (!open) {
      const onTransitionEnd = (e) => {
        if (e.propertyName !== "transform") return;
        if (!els.cartPanel.classList.contains("is-open")) {
          els.cartPanel.hidden = true;
          els.cartBackdrop.hidden = true;
        }
        els.cartPanel.removeEventListener("transitionend", onTransitionEnd);
      };
      els.cartPanel.addEventListener("transitionend", onTransitionEnd);
    }
  }

  function escapeHtml(s) {
    const div = document.createElement("div");
    div.textContent = s;
    return div.innerHTML;
  }

  function escapeAttr(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;");
  }

  function slugId(name) {
    const base = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48);
    return base || "item";
  }

  function newProductId(name) {
    const base = slugId(name);
    let id = base;
    let n = 0;
    while (products.some((p) => p.id === id)) {
      n += 1;
      id = `${base}-${n}`;
    }
    return id;
  }

  function uniqueCategories() {
    return [...new Set(products.map((p) => p.category))].sort();
  }

  function renderCategoryFilters() {
    if (!els.categoryFilters) return;
    const cats = uniqueCategories();
    const buttons = [
      `<button type="button" class="filter-chip${activeCategory === "all" ? " is-active" : ""}" data-category="all">All</button>`,
      ...cats.map(
        (c) =>
          `<button type="button" class="filter-chip${
            activeCategory === c ? " is-active" : ""
          }" data-category="${escapeAttr(c)}">${escapeHtml(c)}</button>`
      ),
    ];
    els.categoryFilters.innerHTML = buttons.join("");

    if (!cats.includes(activeCategory) && activeCategory !== "all") {
      activeCategory = "all";
      renderCategoryFilters();
    }
  }

  function renderProducts() {
    const list =
      activeCategory === "all"
        ? products
        : products.filter((p) => p.category === activeCategory);

    els.emptyProducts.hidden = list.length > 0;
    els.productGrid.innerHTML = list
      .map(
        (p) => `
      <article class="product-card" data-id="${escapeAttr(p.id)}">
        <div class="product-card__image-wrap">
          <img src="${escapeAttr(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" width="600" height="450" />
        </div>
        <div class="product-card__body">
          <p class="product-card__category">${escapeHtml(p.category)}</p>
          <h3>${escapeHtml(p.name)}</h3>
          <p class="product-card__desc">${escapeHtml(p.description)}</p>
          <div class="product-card__row">
            <span class="product-card__price">${formatMoney(p.price)}</span>
            <button type="button" class="btn btn--primary add-to-cart" data-id="${escapeAttr(p.id)}">Add</button>
          </div>
        </div>
      </article>
    `
      )
      .join("");
  }

  function renderCart() {
    const ids = Object.keys(cart).filter((id) => cart[id] > 0);
    if (ids.length === 0) {
      els.cartBody.innerHTML =
        '<p class="cart-empty">Your cart is empty. Add something from the shop.</p>';
    } else {
      els.cartBody.innerHTML = ids
        .map((id) => {
          const p = getProduct(id);
          if (!p) return "";
          const qty = cart[id];
          return `
          <div class="cart-line" data-id="${escapeAttr(id)}">
            <img class="cart-line__thumb" src="${escapeAttr(p.image)}" alt="${escapeHtml(p.name)}" width="64" height="64" />
            <div class="cart-line__info">
              <h3>${escapeHtml(p.name)}</h3>
              <p class="cart-line__meta">${formatMoney(p.price)} each</p>
              <div class="cart-line__qty">
                <button type="button" data-action="dec" aria-label="Decrease quantity">−</button>
                <span>${qty}</span>
                <button type="button" data-action="inc" aria-label="Increase quantity">+</button>
              </div>
              <button type="button" class="cart-line__remove" data-action="remove">Remove</button>
            </div>
          </div>
        `;
        })
        .join("");
    }

    const count = cartItemCount();
    els.cartBadge.hidden = count === 0;
    els.cartBadge.textContent = String(count);

    els.cartSubtotal.textContent = formatMoney(cartSubtotalAmount());
  }

  function renderAdminTable() {
    const wrap = els.adminTableBody?.closest(".admin-table-wrap");
    const hasRows = products.length > 0;
    if (els.adminEmpty) els.adminEmpty.hidden = hasRows;
    if (wrap) wrap.hidden = !hasRows;
    if (!els.adminTableBody) return;

    els.adminTableBody.innerHTML = products
      .map(
        (p) => `
      <tr data-id="${escapeAttr(p.id)}">
        <td>
          <div class="admin-table__item">
            <img src="${escapeAttr(p.image)}" alt="" width="40" height="40" class="admin-table__thumb" loading="lazy" />
            <span class="admin-table__name">${escapeHtml(p.name)}</span>
          </div>
        </td>
        <td>${escapeHtml(p.category)}</td>
        <td>${formatMoney(p.price)}</td>
        <td class="admin-table__actions">
          <button type="button" class="btn btn--ghost btn--sm admin-edit" data-id="${escapeAttr(p.id)}">Edit</button>
          <button type="button" class="btn btn--ghost btn--sm admin-delete" data-id="${escapeAttr(p.id)}">Delete</button>
        </td>
      </tr>
    `
      )
      .join("");
  }

  function refreshShopAndAdmin() {
    pruneCartToCatalog();
    renderCategoryFilters();
    renderProducts();
    renderAdminTable();
    renderCart();
  }

  function clearProductForm() {
    els.formProductId.value = "";
    els.fieldName.value = "";
    els.fieldCategory.value = "";
    els.fieldPrice.value = "";
    els.fieldDescription.value = "";
    els.fieldImage.value = "";
    els.formHeading.textContent = "Add product";
    els.formSubmit.textContent = "Save product";
  }

  function fillProductForm(p) {
    els.formProductId.value = p.id;
    els.fieldName.value = p.name;
    els.fieldCategory.value = p.category;
    els.fieldPrice.value = String(p.price);
    els.fieldDescription.value = p.description;
    els.fieldImage.value = p.image;
    els.formHeading.textContent = "Edit product";
    els.formSubmit.textContent = "Update product";
  }

  function readFormProduct() {
    const editingId = els.formProductId.value.trim();
    const name = els.fieldName.value.trim();
    const category = els.fieldCategory.value.trim().toLowerCase();
    const price = parseFloat(els.fieldPrice.value);
    const description = els.fieldDescription.value.trim();
    const image = els.fieldImage.value.trim();
    return { editingId, name, category, price, description, image };
  }

  function addToCart(id) {
    cart[id] = (cart[id] || 0) + 1;
    saveCart();
    renderCart();
    const p = getProduct(id);
    if (p) showToast(`${p.name} added to cart`);
  }

  function updateQty(id, delta) {
    const next = (cart[id] || 0) + delta;
    if (next <= 0) delete cart[id];
    else cart[id] = next;
    saveCart();
    renderCart();
  }

  function removeLine(id) {
    delete cart[id];
    saveCart();
    renderCart();
  }

  function deleteProduct(id) {
    const p = getProduct(id);
    if (!p) return;
    if (!window.confirm(`Delete “${p.name}” from the catalog?`)) return;
    products = products.filter((x) => x.id !== id);
    delete cart[id];
    saveProducts();
    saveCart();
    if (els.formProductId.value === id) clearProductForm();
    showToast("Product deleted");
    refreshShopAndAdmin();
  }

  function upsertProductFromForm() {
    const { editingId, name, category, price, description, image } = readFormProduct();
    if (!name || !category || !description || !image || !Number.isFinite(price) || price < 0) {
      showToast("Please fill all fields with valid values");
      return;
    }

    if (editingId) {
      const idx = products.findIndex((p) => p.id === editingId);
      if (idx === -1) {
        showToast("Product no longer exists");
        clearProductForm();
        refreshShopAndAdmin();
        return;
      }
      products[idx] = normalizeProduct({
        id: editingId,
        name,
        category,
        price,
        description,
        image,
      });
      showToast("Product updated");
    } else {
      const id = newProductId(name);
      products.push(
        normalizeProduct({
          id,
          name,
          category,
          price,
          description,
          image,
        })
      );
      showToast("Product created");
    }
    saveProducts();
    clearProductForm();
    refreshShopAndAdmin();
  }

  initProducts();

  els.categoryFilters.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    const btn = t.closest(".filter-chip");
    if (!btn) return;
    const cat = btn.getAttribute("data-category");
    if (cat === null) return;
    activeCategory = cat;
    els.categoryFilters.querySelectorAll(".filter-chip").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    renderProducts();
  });

  els.productGrid.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    const add = t.closest(".add-to-cart");
    if (!add) return;
    const id = add.getAttribute("data-id");
    if (id) addToCart(id);
  });

  els.cartBody.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    const line = t.closest(".cart-line");
    if (!line) return;
    const id = line.getAttribute("data-id");
    if (!id) return;
    const action = t.getAttribute("data-action");
    if (action === "inc") updateQty(id, 1);
    else if (action === "dec") updateQty(id, -1);
    else if (action === "remove") removeLine(id);
  });

  els.cartToggle.addEventListener("click", () => setCartOpen(true));
  els.cartClose.addEventListener("click", () => setCartOpen(false));
  els.cartBackdrop.addEventListener("click", () => setCartOpen(false));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && els.cartPanel.classList.contains("is-open")) {
      setCartOpen(false);
    }
  });

  els.checkoutBtn.addEventListener("click", () => {
    if (cartItemCount() === 0) {
      showToast("Your cart is empty");
      return;
    }
    showToast("Thanks — this is a demo checkout.");
    cart = {};
    saveCart();
    renderCart();
    setCartOpen(false);
  });

  els.productForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!els.productForm.reportValidity()) return;
    upsertProductFromForm();
  });

  els.formClear.addEventListener("click", () => {
    clearProductForm();
  });

  els.adminTableBody.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    const edit = t.closest(".admin-edit");
    const del = t.closest(".admin-delete");
    if (edit) {
      const id = edit.getAttribute("data-id");
      const p = id ? getProduct(id) : undefined;
      if (p) {
        fillProductForm(p);
        els.productForm.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else if (del) {
      const id = del.getAttribute("data-id");
      if (id) deleteProduct(id);
    }
  });

  els.restoreDefaults.addEventListener("click", () => {
    if (
      !window.confirm(
        "Replace the current catalog with the sample products? Your custom items will be removed from storage (cart lines for missing items are cleared)."
      )
    ) {
      return;
    }
    products = structuredClone(DEFAULT_PRODUCTS);
    saveProducts();
    pruneCartToCatalog();
    clearProductForm();
    showToast("Sample catalog restored");
    refreshShopAndAdmin();
  });

  if (els.year) els.year.textContent = String(new Date().getFullYear());

  refreshShopAndAdmin();
})();
