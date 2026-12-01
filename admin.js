const FOOD_KEY = "freshbiteFoods";
const ORDER_KEY = "freshbiteOrders";
const DEFAULT_FOODS = [
  {id:1,name:"Classic Cheese Burger",category:"Burgers",description:"Juicy burger with cheese, lettuce and fresh vegetables.",price:199,imageUrl:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600"},
  {id:2,name:"Chicken Burger",category:"Burgers",description:"Crispy chicken burger with delicious special sauce.",price:229,imageUrl:"https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=600"},
  {id:3,name:"Margherita Pizza",category:"Pizza",description:"Classic pizza topped with cheese and fresh basil.",price:249,imageUrl:"https://images.unsplash.com/photo-1579751626657-72bc17010498?w=600"},
  {id:4,name:"Pepperoni Pizza",category:"Pizza",description:"Delicious pizza topped with cheese and pepperoni.",price:349,imageUrl:"https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600"},
  {id:5,name:"Chicken Biryani",category:"Rice & Biryani",description:"Aromatic basmati rice cooked with spicy chicken.",price:249,imageUrl:"https://images.unsplash.com/photo-1563379091339-03246963d96c?w=600"},
  {id:6,name:"Veg Biryani",category:"Rice & Biryani",description:"Fresh vegetables cooked with flavourful basmati rice.",price:179,imageUrl:"https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600"},
  {id:7,name:"French Fries",category:"Sides",description:"Golden crispy potato fries with seasoning.",price:99,imageUrl:"https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600"},
  {id:8,name:"Cold Coffee",category:"Drinks",description:"Chilled creamy coffee served with ice.",price:129,imageUrl:"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600"}
];
const money = value => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(Number(value)||0);
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const getFoods = () => JSON.parse(localStorage.getItem(FOOD_KEY) || "null") || DEFAULT_FOODS;
const getOrders = () => JSON.parse(localStorage.getItem(ORDER_KEY) || "[]");
const saveFoods = foods => localStorage.setItem(FOOD_KEY,JSON.stringify(foods));
const saveOrders = orders => localStorage.setItem(ORDER_KEY,JSON.stringify(orders));

function renderStats(){
  const orders=getOrders(), foods=getFoods();
  document.getElementById("statOrders").textContent=orders.length;
  document.getElementById("statRevenue").textContent=money(orders.reduce((sum,o)=>sum+Number(o.total||0),0));
  document.getElementById("statFoods").textContent=foods.length;
}
function renderFoods(){
  const foods=getFoods(), root=document.getElementById("adminFoodList");
  if(!foods.length){root.innerHTML='<p class="admin-empty">No menu items yet. Add your first food item.</p>';return;}
  root.innerHTML=foods.map(food=>`
    <article class="admin-food-row">
      <img src="${escapeHtml(food.imageUrl)}" alt="" onerror="this.style.visibility='hidden'">
      <div class="admin-food-details"><strong>${escapeHtml(food.name)}</strong><span>${escapeHtml(food.category)} · ${money(food.price)}</span><small>${escapeHtml(food.description)}</small></div>
      <div class="admin-row-actions"><button class="admin-secondary-button" data-edit="${food.id}">Edit</button><button class="admin-danger-button" data-delete="${food.id}">Delete</button></div>
    </article>`).join("");
  root.querySelectorAll("[data-edit]").forEach(btn=>btn.addEventListener("click",()=>openFoodDialog(Number(btn.dataset.edit))));
  root.querySelectorAll("[data-delete]").forEach(btn=>btn.addEventListener("click",()=>deleteFood(Number(btn.dataset.delete))));
}
function renderOrders(){
  const orders=getOrders(), root=document.getElementById("adminOrdersList");
  if(!orders.length){root.innerHTML='<p class="admin-empty">No demo orders found in this browser yet. Place an order on the customer site using this same browser.</p>';return;}
  root.innerHTML=[...orders].reverse().map(order=>`
    <article class="admin-order-card">
      <div class="admin-order-top"><div><span class="eyebrow">ORDER #${escapeHtml(order.id)}</span><h3>${escapeHtml(order.customerName)}</h3><small>${escapeHtml(order.createdAt)}</small></div><strong>${money(order.total)}</strong></div>
      <p class="admin-order-customer">${escapeHtml(order.customerPhone)} · ${escapeHtml(order.deliveryAddress)}</p>
      <p class="admin-order-items">${(order.items||[]).map(item=>escapeHtml(item.name)+" × "+Number(item.quantity)).join(", ")}</p>
      <label class="admin-status-label">Order status
        <select data-status="${escapeHtml(order.id)}">
          ${["Order Placed","Preparing","Out for Delivery","Delivered","Cancelled"].map(status=>`<option ${(order.status||"Order Placed")===status?"selected":""}>${status}</option>`).join("")}
        </select>
      </label>
    </article>`).join("");
  root.querySelectorAll("[data-status]").forEach(select=>select.addEventListener("change",()=>{
    const latest=getOrders(), order=latest.find(item=>String(item.id)===select.dataset.status);
    if(order){order.status=select.value;saveOrders(latest);renderStats();}
  }));
}
function openFoodDialog(id){
  const form=document.getElementById("foodForm"), food=getFoods().find(item=>item.id===id);
  form.reset(); form.elements.foodId.value=food?food.id:"";
  document.getElementById("foodDialogTitle").textContent=food?"Edit food item":"Add food item";
  if(food){["name","category","description","price","imageUrl"].forEach(key=>form.elements[key].value=food[key]??"");}
  document.getElementById("foodFormMessage").textContent="";
  document.getElementById("foodDialog").showModal();
}
function deleteFood(id){
  if(!confirm("Delete this food item from the demo menu?"))return;
  saveFoods(getFoods().filter(food=>food.id!==id));renderFoods();renderStats();
}
document.getElementById("addFoodButton").addEventListener("click",()=>openFoodDialog(null));
document.getElementById("closeFoodDialog").addEventListener("click",()=>document.getElementById("foodDialog").close());
document.getElementById("foodForm").addEventListener("submit",event=>{
  event.preventDefault();
  const form=event.currentTarget, data=new FormData(form), foods=getFoods(), id=data.get("foodId");
  const food={id:id?Number(id):Math.max(0,...foods.map(item=>Number(item.id)||0))+1,name:data.get("name").trim(),category:data.get("category"),description:data.get("description").trim(),price:Number(data.get("price")),imageUrl:data.get("imageUrl").trim()||"https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600"};
  if(!food.name||!food.description||!Number.isFinite(food.price)||food.price<=0){document.getElementById("foodFormMessage").textContent="Please enter valid food details.";return;}
  const index=foods.findIndex(item=>item.id===food.id);if(index>=0)foods[index]=food;else foods.push(food);
  saveFoods(foods);document.getElementById("foodDialog").close();renderFoods();renderStats();
});
document.getElementById("refreshOrders").addEventListener("click",()=>{renderOrders();renderStats();});
window.addEventListener("storage",()=>{renderStats();renderFoods();renderOrders();});
renderStats();renderFoods();renderOrders();
