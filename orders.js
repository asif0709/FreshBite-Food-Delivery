// Read demo orders saved by the FreshBite checkout page.
const ordersList = document.getElementById("ordersList");

const money = value =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR"
  }).format(Number(value));

function loadOrders() {
  const orders = JSON.parse(
    localStorage.getItem("freshbiteOrders") || "[]"
  );

  if (!orders.length) {
    ordersList.innerHTML = `
      <div class="orders-empty">
        <h2>No orders yet</h2>
        <p>Your placed demo orders will appear here.</p>
        <a class="primary-link" href="./index.html#menu">Explore menu <span>↗</span></a>
      </div>
    `;
    return;
  }

  ordersList.innerHTML = [...orders].reverse().map(order => `
    <article class="order-card">
      <div class="order-card-head">
        <div>
          <span class="eyebrow">ORDER REFERENCE</span>
          <h2>#${escapeHtml(order.id)}</h2>
        </div>
        <span class="order-status">${escapeHtml(order.status || "Order Placed")}</span>
      </div>
      <p class="order-date">${escapeHtml(order.createdAt || "")}</p>
      <div class="order-customer">
        <strong>${escapeHtml(order.customerName || "")}</strong>
        <span>${escapeHtml(order.customerPhone || "")}</span>
        <span>${escapeHtml(order.deliveryAddress || "")}</span>
      </div>
      <div class="order-items">
        ${(order.items || []).map(item => `
          <div class="order-item">
            <span>${escapeHtml(item.name)} × ${Number(item.quantity)}</span>
            <strong>${money(Number(item.subtotal))}</strong>
          </div>
        `).join("")}
      </div>
      <div class="order-total">
        <span>Order total</span>
        <strong>${money(order.total)}</strong>
      </div>
    </article>
  `).join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

loadOrders();
