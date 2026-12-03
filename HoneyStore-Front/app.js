const productsGrid = document.querySelector("#products-grid");
const productsStatus = document.querySelector("#products-status");
const searchInput = document.querySelector("#product-search");
const cartCount = document.querySelector("#cart-count");
const cartOpenButton = document.querySelector("#cart-open");
const cartDialog = document.querySelector("#cart-dialog");
const cartItemsElement = document.querySelector("#cart-items");
const cartSubtotal = document.querySelector("#cart-subtotal");
const cart = new Map();
let products = [];

const productArt = [
  { className: "honey", icon: "🍯", label: "Miel" },
  { className: "pollen", icon: "🌼", label: "Polen" },
  { className: "propolis", icon: "🌿", label: "Propóleo" },
  { className: "wax", icon: "🕯️", label: "Cera natural" },
  { className: "royal", icon: "✨", label: "Jalea real" }
];

function formatPrice(price) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR"
  }).format(price);
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function getProductArt(name = "") {
  const normalizedName = name.toLocaleLowerCase("es");
  if (normalizedName.includes("polen")) return productArt[1];
  if (normalizedName.includes("prop")) return productArt[2];
  if (normalizedName.includes("cera")) return productArt[3];
  if (normalizedName.includes("jalea")) return productArt[4];
  return productArt[0];
}

function getProductPrice(product) {
  const price = Number(product.precio);
  return Number.isFinite(price) ? price : 0;
}

function renderProducts() {
  const query = searchInput.value.trim().toLocaleLowerCase("es");
  const filteredProducts = products
    .map((product, index) => ({ product, index }))
    .filter(({ product }) => {
      const name = String(product.nombre || "").toLocaleLowerCase("es");
      const description = String(product.descripcion || "").toLocaleLowerCase("es");
      return name.includes(query) || description.includes(query);
    });

  productsGrid.replaceChildren();

  if (filteredProducts.length === 0) {
    productsGrid.append(
      createElement(
        "p",
        "empty-state",
        products.length ? "No encontramos productos con esa búsqueda." : "Todavía no hay productos disponibles."
      )
    );
    return;
  }

  filteredProducts.forEach(({ product, index }) => {
    const card = createElement("article", "product-card");
    const art = getProductArt(product.nombre);
    const artPanel = createElement("div", `product-card__art product-card__art--${art.className}`);
    artPanel.setAttribute("aria-hidden", "true");
    artPanel.append(createElement("span", "product-card__icon", art.icon));

    const body = createElement("div", "product-card__body");
    body.append(createElement("p", "product-card__eyebrow", art.label));
    body.append(createElement("h3", "", product.nombre || "Producto"));

    const details = createElement("div", "product-card__details");
    details.append(createElement("span", "", product.peso || "Tamaño variado"));
    details.append(createElement("span", "", `Stock: ${Number(product.stock) || 0}`));

    const bottom = createElement("div", "product-card__bottom");
    bottom.append(createElement("span", "product-card__price", formatPrice(getProductPrice(product))));
    const addButton = createElement("button", "add-button", "Añadir a la cesta");
    addButton.type = "button";
    addButton.dataset.productIndex = String(index);
    addButton.disabled = Number(product.stock) <= 0;
    if (addButton.disabled) addButton.textContent = "Agotado";
    bottom.append(addButton);

    body.append(details, bottom);
    card.append(artPanel, body);
    productsGrid.append(card);
  });
}

function updateCart() {
  const totalItems = [...cart.values()].reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = String(totalItems);
  cartOpenButton.setAttribute(
    "aria-label",
    `Abrir cesta, ${totalItems} ${totalItems === 1 ? "producto" : "productos"}`
  );
  cartItemsElement.replaceChildren();

  if (cart.size === 0) {
    cartItemsElement.append(createElement("p", "cart-empty", "Tu cesta está esperando algo bueno."));
  }

  let subtotal = 0;
  cart.forEach(({ product, quantity }, id) => {
    const price = getProductPrice(product);
    subtotal += price * quantity;

    const row = createElement("div", "cart-item");
    row.append(createElement("span", "cart-item__name", product.nombre || "Producto"));
    row.append(createElement("span", "cart-item__price", formatPrice(price * quantity)));

    const controls = createElement("div", "cart-item__controls");
    const decreaseButton = createElement("button", "quantity-button", "−");
    decreaseButton.type = "button";
    decreaseButton.setAttribute("aria-label", `Quitar una unidad de ${product.nombre || "producto"}`);
    decreaseButton.addEventListener("click", () => changeQuantity(id, -1));

    controls.append(decreaseButton);
    controls.append(createElement("span", "", `Cantidad: ${quantity}`));

    const increaseButton = createElement("button", "quantity-button", "+");
    increaseButton.type = "button";
    increaseButton.setAttribute("aria-label", `Añadir una unidad de ${product.nombre || "producto"}`);
    increaseButton.disabled = quantity >= Number(product.stock);
    increaseButton.addEventListener("click", () => changeQuantity(id, 1));
    controls.append(increaseButton);

    row.append(controls);
    cartItemsElement.append(row);
  });

  cartSubtotal.textContent = formatPrice(subtotal);
}

function changeQuantity(id, amount) {
  const item = cart.get(id);
  if (!item) return;

  const nextQuantity = item.quantity + amount;
  if (nextQuantity <= 0) {
    cart.delete(id);
  } else if (nextQuantity <= Number(item.product.stock)) {
    cart.set(id, { ...item, quantity: nextQuantity });
  }

  updateCart();
}

function addToCart(index) {
  const product = products[index];
  if (!product) return;

  const id = product._id || `${product.nombre || "producto"}-${index}`;
  const current = cart.get(id);
  const stock = Number(product.stock);
  if (stock <= 0 || (current && current.quantity >= stock)) return;

  cart.set(id, {
    product,
    quantity: current ? current.quantity + 1 : 1
  });
  updateCart();
}

async function loadProducts() {
  productsStatus.textContent = "Cargando productos…";
  productsGrid.replaceChildren();

  try {
    const response = await fetch("http://localhost:3000/api/v1/products");
    if (!response.ok) throw new Error(`Error al cargar productos (${response.status})`);

    const result = await response.json();
    if (!Array.isArray(result)) throw new Error("La respuesta de productos no es válida");

    products = result;
    productsStatus.textContent = `${products.length} ${products.length === 1 ? "producto disponible" : "productos disponibles"}`;
    renderProducts();
  } catch (error) {
    products = [];
    productsStatus.replaceChildren(
      document.createTextNode("No fue posible cargar los productos. Comprueba la conexión e inténtalo de nuevo."),
      Object.assign(createElement("button", "retry-button", "Reintentar"), {
        type: "button"
      })
    );
    productsStatus.querySelector(".retry-button").addEventListener("click", loadProducts);
    console.error(error);
  }
}

productsGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-product-index]");
  if (button) addToCart(Number(button.dataset.productIndex));
});

searchInput.addEventListener("input", renderProducts);
cartOpenButton.addEventListener("click", () => cartDialog.showModal());
document.querySelector("#cart-close").addEventListener("click", () => cartDialog.close());
cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) cartDialog.close();
});
document.querySelector("#year").textContent = String(new Date().getFullYear());

updateCart();
loadProducts();
