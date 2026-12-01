
// ========================================
// 1. FOOD DATA
// ========================================

const defaultFoods = [
  {
    id: 1,
    name: "Classic Cheese Burger",
    category: "Burgers",
    description: "Juicy burger with cheese, lettuce and fresh vegetables.",
    price: 199,
    imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600"
  },
  {
    id: 2,
    name: "Chicken Burger",
    category: "Burgers",
    description: "Crispy chicken burger with delicious special sauce.",
    price: 229,
    imageUrl: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=600"
  },
  {
    id: 3,
    name: "Margherita Pizza",
    category: "Pizza",
    description: "Classic pizza topped with cheese and fresh basil.",
    price: 249,
    imageUrl: "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=600"
  },
  {
    id: 4,
    name: "Pepperoni Pizza",
    category: "Pizza",
    description: "Delicious pizza topped with cheese and pepperoni.",
    price: 349,
    imageUrl: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600"
  },
  {
    id: 5,
    name: "Chicken Biryani",
    category: "Rice & Biryani",
    description: "Aromatic basmati rice cooked with spicy chicken.",
    price: 249,
    imageUrl: "https://images.unsplash.com/photo-1563379091339-03246963d96c?w=600"
  },
  {
    id: 6,
    name: "Veg Biryani",
    category: "Rice & Biryani",
    description: "Fresh vegetables cooked with flavourful basmati rice.",
    price: 179,
    imageUrl: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600"
  },
  {
    id: 7,
    name: "French Fries",
    category: "Sides",
    description: "Golden crispy potato fries with seasoning.",
    price: 99,
    imageUrl: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600"
  },
  {
    id: 8,
    name: "Cold Coffee",
    category: "Drinks",
    description: "Chilled creamy coffee served with ice.",
    price: 129,
    imageUrl: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600"
  }
];

// Customer menu uses admin-managed browser storage when available.
const foods = JSON.parse(localStorage.getItem("freshbiteFoods") || "null") || defaultFoods;

// ========================================
// 2. APPLICATION STATE
// ========================================

const state = {
  foods: foods,
  cart: new Map(
    Object.entries(
      JSON.parse(localStorage.getItem("freshbiteCart") || "{}")
    ).map(([id, quantity]) => [Number(id), Number(quantity)])
  ),
  category: "All"
};


// ========================================
// 3. SELECT HTML ELEMENTS
// ========================================

const foodGrid = document.getElementById("foodGrid");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const cartItems = document.getElementById("cartItems");


// ========================================
// 4. FORMAT PRICE
// ========================================

const money = value =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR"
  }).format(Number(value));


// ========================================
// 5. SAVE CART TO LOCAL STORAGE
// ========================================

function saveCart() {
  const cartData = Object.fromEntries(state.cart);

  localStorage.setItem(
    "freshbiteCart",
    JSON.stringify(cartData)
  );
}


// ========================================
// 6. DISPLAY FOOD ITEMS
// ========================================

function renderFoods() {

  const query = document
    .getElementById("searchInput")
    .value
    .trim()
    .toLowerCase();

  const visible = state.foods.filter(food => {

    const matchesCategory =
      state.category === "All" ||
      food.category === state.category;

    const matchesSearch =
      food.name.toLowerCase().includes(query) ||
      food.description.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;

  });

  if (!visible.length) {
    foodGrid.innerHTML =
      '<p class="loading">No dishes found. Try another search.</p>';
    return;
  }

  foodGrid.innerHTML = visible.map(food => `
    <article class="food-card">

      <div class="food-photo"
           style="background-image:url('${escapeHtml(food.imageUrl)}')">

        <span class="food-category">
          ${escapeHtml(food.category)}
        </span>

      </div>

      <div class="food-info">

        <h3>${escapeHtml(food.name)}</h3>

        <p>${escapeHtml(food.description)}</p>

        <div class="food-foot">

          <span class="food-price">
            ${money(food.price)}
          </span>

          <button
            class="add-button"
            data-add="${food.id}"
            aria-label="Add ${escapeHtml(food.name)} to cart">
            +
          </button>

        </div>

      </div>

    </article>
  `).join("");

  foodGrid.querySelectorAll("[data-add]").forEach(button => {

    button.addEventListener("click", () => {
      addToCart(Number(button.dataset.add));
    });

  });

}


// ========================================
// 7. HTML SECURITY HELPER
// ========================================

function escapeHtml(value) {

  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);

}


// ========================================
// 8. ADD FOOD TO CART
// ========================================

function addToCart(id) {

  const current = state.cart.get(id) || 0;

  state.cart.set(id, current + 1);

  saveCart();

  renderCart();

}


// ========================================
// 9. CHANGE FOOD QUANTITY
// ========================================

function changeQuantity(id, amount) {

  const next = (state.cart.get(id) || 0) + amount;

  if (next <= 0) {
    state.cart.delete(id);
  } else {
    state.cart.set(id, next);
  }

  saveCart();

  renderCart();

}


// ========================================
// 10. CALCULATE CART TOTAL
// ========================================

function cartTotal() {

  return [...state.cart].reduce((sum, [id, quantity]) => {

    const food = state.foods.find(item => item.id === id);

    return sum + (food ? food.price * quantity : 0);

  }, 0);

}


// ========================================
// 11. DISPLAY CART ITEMS
// ========================================

function renderCart() {

  const count = [...state.cart.values()]
    .reduce((sum, value) => sum + value, 0);

  document.getElementById("cartCount").textContent = count;

  document.getElementById("cartTotal").textContent =
    money(cartTotal());

  document.getElementById("checkoutTotal").textContent =
    money(cartTotal());

  if (!count) {

    cartItems.innerHTML =
      '<p class="empty-state">Your cart is waiting for something delicious.</p>';

    document.getElementById("checkoutButton").disabled = true;

    return;
  }

  document.getElementById("checkoutButton").disabled = false;

  cartItems.innerHTML = [...state.cart].map(([id, quantity]) => {

    const food = state.foods.find(item => item.id === id);

    if (!food) return "";

    return `
      <div class="cart-row">

        <div>
          <strong>${escapeHtml(food.name)}</strong>

          <small>${money(food.price)} each</small>
        </div>

        <div class="quantity">

          <button data-minus="${id}" aria-label="Remove one">
            −
          </button>

          <span>${quantity}</span>

          <button data-plus="${id}" aria-label="Add one">
            +
          </button>

        </div>

      </div>
    `;

  }).join("");

  cartItems.querySelectorAll("[data-minus]").forEach(button => {

    button.addEventListener("click", () => {
      changeQuantity(Number(button.dataset.minus), -1);
    });

  });

  cartItems.querySelectorAll("[data-plus]").forEach(button => {

    button.addEventListener("click", () => {
      changeQuantity(Number(button.dataset.plus), 1);
    });

  });

}


// ========================================
// 12. OPEN AND CLOSE CART
// ========================================

function openCart() {

  cartDrawer.classList.add("open");

  overlay.classList.add("show");

}

function closeCart() {

  cartDrawer.classList.remove("open");

  overlay.classList.remove("show");

}

document.getElementById("openCart")
  .addEventListener("click", openCart);

document.getElementById("closeCart")
  .addEventListener("click", closeCart);

overlay.addEventListener("click", closeCart);


// ========================================
// 13. SEARCH FOOD ITEMS
// ========================================

document.getElementById("searchInput")
  .addEventListener("input", renderFoods);


// ========================================
// 14. FOOD CATEGORY FILTERS
// ========================================

document
  .getElementById("categoryFilters")
  .querySelectorAll("button")
  .forEach(button => {

    button.addEventListener("click", () => {

      state.category = button.dataset.category;

      document.querySelectorAll(".filter").forEach(item => {

        item.classList.toggle(
          "active",
          item === button
        );

      });

      renderFoods();

    });

  });


// ========================================
// 15. OPEN CHECKOUT
// ========================================

document.getElementById("checkoutButton")
  .addEventListener("click", () => {

    if (!state.cart.size) return;

    closeCart();

    document.getElementById("checkoutDialog").showModal();

  });


// ========================================
// 16. CLOSE CHECKOUT
// ========================================

document.getElementById("closeCheckout")
  .addEventListener("click", () => {

    document.getElementById("checkoutDialog").close();

  });


// ========================================
// 17. PLACE ORDER
// ========================================

document.getElementById("checkoutForm")
  .addEventListener("submit", event => {

    event.preventDefault();

    const form = event.currentTarget;

    const message = document.getElementById("checkoutMessage");

    message.textContent = "";

    if (!state.cart.size) {
      message.textContent = "Your cart is empty.";
      return;
    }

    const data = new FormData(form);

    const customerName = data.get("customerName").trim();

    const customerPhone = data.get("customerPhone").trim();

    const deliveryAddress = data.get("deliveryAddress").trim();

    const orderItems = [...state.cart].map(([id, quantity]) => {

      const food = state.foods.find(item => item.id === id);

      return {
        foodId: id,
        name: food.name,
        price: food.price,
        quantity: quantity,
        subtotal: food.price * quantity
      };

    });

    const order = {

      id: Date.now(),

      customerName: customerName,

      customerPhone: customerPhone,

      deliveryAddress: deliveryAddress,

      items: orderItems,

      total: cartTotal(),

      status: "Order Placed",

      createdAt: new Date().toLocaleString("en-IN")

    };


    // Save order in LocalStorage

    const orders = JSON.parse(
      localStorage.getItem("freshbiteOrders") || "[]"
    );

    orders.push(order);

    localStorage.setItem(
      "freshbiteOrders",
      JSON.stringify(orders)
    );


    // Clear cart after successful order

    state.cart.clear();

    saveCart();

    renderCart();


    // Close checkout and show success

    document.getElementById("checkoutDialog").close();

    document.getElementById("successText").textContent =
      `Your order #${order.id} has been placed. Keep your order number for reference.`;

    document.getElementById("successDialog").showModal();

    form.reset();

  });


// ========================================
// 18. CLOSE SUCCESS DIALOG
// ========================================

document.getElementById("doneButton")
  .addEventListener("click", () => {

    document.getElementById("successDialog").close();

  });


// ========================================
// 19. INITIALIZE APPLICATION
// ========================================

renderFoods();

renderCart();
