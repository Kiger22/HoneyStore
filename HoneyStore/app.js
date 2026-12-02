const productsGrid = document.querySelector("#products-grid");
const productsStatus = document.querySelector("#products-status");
const cartCount = document.querySelector("#cart-count");
let cartItems = 0;

const icons = ["\u{1F36F}", "\u{1F41D}", "\u{1FADB}", "\u{1F56F}", "\u{1F33F}"];

function formatPrice(price) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR"
  }).format(price);
}

async function loadProducts() {
  try {
    const response = await fetch("/api/v1/products");
    if (!response.ok) {
      throw new Error("No se pudieron cargar los productos");
    }

    const products = await response.json();
    if (!Array.isArray(products) || products.length === 0) {
      productsStatus.textContent = "Todavia no hay productos disponibles";
      return;
    }

    productsStatus.textContent = `${products.length} productos disponibles`;
    productsGrid.innerHTML = products.map((product, index) => `
      <article class="product-card">
        <div class="product-card__image" aria-hidden="true">
          ${icons[index % icons.length]}
        </div>
        <div class="product-card__body">
          <h3>${product.nombre || "Producto"}</h3>
          <div class="product-card__meta">
            <span>${product.peso || "Tamano variado"}</span>
            <span class="product-card__price">${formatPrice(product.precio || 0)}</span>
          </div>
        </div>
      </article>
    `).join("");
  } catch (error) {
    productsStatus.textContent = "No fue posible conectar con el servidor";
  }
}

document.querySelector(".cart-button").addEventListener("click", () => {
  cartItems += 1;
  cartCount.textContent = String(cartItems);
});

document.querySelector("#year").textContent = new Date().getFullYear();
loadProducts();
