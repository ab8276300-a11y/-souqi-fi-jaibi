// سوقي في جيبي - وظائف المتجر

let cart = [];

function addToCart(name, price) {
  const existing = cart.find(item => item.name === name);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      name: name,
      price: price,
      quantity: 1
    });
  }

  updateCart();
  alert("تمت إضافة المنتج إلى السلة بنجاح 🛍️");
}

function updateCart() {
  const count = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartCount = document.getElementById("cart-count");

  if (cartCount) {
    cartCount.textContent = count;
  }

  renderCart();
}

function renderCart() {
  const cartItems = document.getElementById("cart-items");
  const totalElement = document.getElementById("cart-total");

  if (!cartItems || !totalElement) return;

  cartItems.innerHTML = "";

  cart.forEach((item, index) => {
    const row = document.createElement("div");

    row.innerHTML = `
      <p>
        ${item.name} × ${item.quantity}
        <button onclick="removeFromCart(${index})">
          حذف
        </button>
      </p>
    `;

    cartItems.appendChild(row);
  });

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  totalElement.textContent = total.toLocaleString("en-US");
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateCart();
}

function searchProducts() {
  const input = document.getElementById("search-input");

  if (!input) return;

  const query = input.value.trim().toLowerCase();

  document.querySelectorAll(".product").forEach(product => {
    const name = product.textContent.toLowerCase();

    product.style.display = name.includes(query)
      ? ""
      : "none";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const search = document.getElementById("search-input");

  if (search) {
    search.addEventListener("input", searchProducts);
  }
});
