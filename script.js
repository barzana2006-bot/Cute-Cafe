const HASURA_URL =
"https://alive-grackle-40.hasura.app/v1/graphql";

const HASURA_SECRET =
"7Zve3uerhRvlbD895RyzpzF71pTEKj4CGOvzoukOLh3ON8jyGkyUhrIBoq1QABmo";

  let savedEmail = "";
  let savedPassword = "";

  let total = 0;
  let orderedItems = [];
  let currentUserName = "";
let currentUserEmail = "";
let lastItem = "";
let lastPrice = 0;

  // Signup
  function signup(){

    let name =
      document.getElementById("signupName").value;

    let email =
      document.getElementById("signupEmail").value;

    let password =
      document.getElementById("signupPassword").value;

    if(name === "" || email === "" || password === ""){

      alert("Please fill all details");

    }
    else{

      savedEmail = email;

      savedPassword = password;
      currentUserName = name;
currentUserEmail = email;

      alert("Signup Successful ✅");

      showLogin();
    }
  }

  // Show Login
  function showLogin(){

    document.getElementById("signupBox").style.display = "none";

    document.getElementById("loginBox").style.display = "block";
  }

  // Show Signup
  function showSignup(){

    document.getElementById("signupBox").style.display = "block";

    document.getElementById("loginBox").style.display = "none";
  }

  // Login
  function login(){

    let email =
      document.getElementById("loginEmail").value;

    let password =
      document.getElementById("loginPassword").value;

    if(email === savedEmail && password === savedPassword){

      document.getElementById("loginBox").style.display = "none";

      document.getElementById("website").style.display = "block";

      showSection('homeSection');

    }
    else{

      alert("Wrong Email or Password");
    }
  }

  // Show Sections
  function showSection(sectionId){

    document.getElementById("homeSection").style.display = "none";

    document.getElementById("aboutSection").style.display = "none";

    document.getElementById("menuSection").style.display = "none";

    document.getElementById("contactSection").style.display = "none";

    document.getElementById(sectionId).style.display = "block";
  }

  // ---------- Cart, checkout & payment ----------
  const DELIVERY_FEE = 30;          // change delivery charge here
  const FREE_DELIVERY_ABOVE = 300;  // free delivery above this amount
  const ETA = "30 - 40 minutes";

  let cart = {};
  const $ = (id) => document.getElementById(id);
  const rupee = (n) => "₹" + n;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const subtotal = () => Object.values(cart).reduce((s, l) => s + l.price * l.qty, 0);
  const delivery = () => (subtotal() === 0 || subtotal() >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE);
  const grandTotal = () => subtotal() + delivery();

  function toast(msg, isError){
    const t = $("toast");
    t.textContent = msg;
    t.className = "show" + (isError ? " error" : "");
    clearTimeout(toast.t);
    toast.t = setTimeout(() => (t.className = ""), 2500);
  }

  function addToCart(item, price){
    cart[item] = cart[item] || { price: price, qty: 0 };
    cart[item].qty++;
    renderCart();
    toast(item + " added to cart");
  }

  function changeQty(item, d){
    cart[item].qty += d;
    if(cart[item].qty <= 0) delete cart[item];
    renderCart();
  }

  function summaryHTML(){
    const d = delivery();
    return `<div class="sum"><span>Subtotal</span><span>${rupee(subtotal())}</span></div>
      <div class="sum"><span>Delivery</span><span>${d ? rupee(d) : "Free"}</span></div>
      <div class="sum grand"><span>Total</span><span>${rupee(grandTotal())}</span></div>
      ${subtotal() && d ? `<p class="note">Add ${rupee(FREE_DELIVERY_ABOVE - subtotal())} more for free delivery.</p>` : ""}`;
  }

  function renderCart(){
    const names = Object.keys(cart);
    $("cartItems").innerHTML = names.length ? names.map((n) => `
      <li><div><strong>${n}</strong><br><small>${rupee(cart[n].price)} each</small></div>
        <div class="qty"><button onclick="changeQty('${n}',-1)" aria-label="Remove one">−</button>
        <span>${cart[n].qty}</span>
        <button onclick="changeQty('${n}',1)" aria-label="Add one">+</button></div>
        <b>${rupee(cart[n].price * cart[n].qty)}</b></li>`).join("")
      : `<li class="empty">Your cart is empty. Add something from the menu.</li>`;
    $("drawerSummary").innerHTML = summaryHTML();
    $("checkoutSummary").innerHTML = summaryHTML();
    $("cartCount").textContent = Object.values(cart).reduce((s, l) => s + l.qty, 0);
    updatePayBtn();
  }

  function openCart(){ $("overlay").hidden = false; $("cartDrawer").classList.add("open"); }
  function closeAll(){
    $("overlay").hidden = true;
    $("cartDrawer").classList.remove("open");
    $("checkoutModal").hidden = true;
  }
  document.addEventListener("keydown", (e) => { if(e.key === "Escape") closeAll(); });

  function openCheckout(){
    if(!subtotal()) return toast("Add items to your cart first", true);
    closeAll();
    $("overlay").hidden = false;
    $("checkoutModal").hidden = false;
  }

  function selectPay(){
    const pay = $("checkoutForm").pay.value;
    $("upiPane").hidden = pay !== "upi";
    $("cardPane").hidden = pay !== "card";
    updatePayBtn();
  }

  function updatePayBtn(){
    const pay = $("checkoutForm").pay.value;
    $("payBtn").textContent = pay === "cod" ? "Place order · " + rupee(grandTotal())
                                            : "Pay " + rupee(grandTotal());
  }

  async function placeOrder(e){
    e.preventDefault();
    const f = e.target, err = $("checkoutError"), btn = $("payBtn");
    const phone = f.phone.value.trim(), address = f.address.value.trim(), pay = f.pay.value;

    if(!/^[6-9]\d{9}$/.test(phone)) return (err.textContent = "Enter a valid 10-digit mobile number.");
    if(address.length < 10) return (err.textContent = "Enter your full delivery address.");
    if(pay === "upi" && !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(f.upi.value.trim()))
      return (err.textContent = "Enter a valid UPI ID, for example name@upi.");
    if(pay === "card"){
      if(!/^\d{16}$/.test(f.cardNo.value.replace(/\s/g, ""))) return (err.textContent = "Enter a valid 16-digit card number.");
      if(!/^(0[1-9]|1[0-2])\/\d{2}$/.test(f.exp.value.trim())) return (err.textContent = "Enter the expiry as MM/YY.");
      if(!/^\d{3}$/.test(f.cvv.value)) return (err.textContent = "Enter the 3-digit CVV.");
    }
    err.textContent = "";
    btn.disabled = true;
    btn.textContent = pay === "cod" ? "Placing order…" : "Processing payment…";
    if(pay !== "cod") await new Promise((r) => setTimeout(r, 1500)); // simulated payment

    const items = Object.keys(cart).map((n) => n + " x" + cart[n].qty).join(", ");
    const quantity = Object.values(cart).reduce((s, l) => s + l.qty, 0);
    const payLabel = { cod: "Cash on Delivery", upi: "UPI", card: "Card" }[pay];
    const payStatus = pay === "cod" ? "Pay on delivery" : "Paid";
    const total = grandTotal(), fee = delivery();
    const base = { username: currentUserName, email: currentUserEmail, fooditem: items, price: total, quantity: quantity };
    const extra = { phone: phone, address: address, payment_method: payLabel, payment_status: payStatus, delivery_fee: fee };
    const query = `mutation ($o: orders_insert_input!) { insert_orders_one(object: $o) { id } }`;
    const send = (o) => fetch(HASURA_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-hasura-admin-secret": HASURA_SECRET },
      body: JSON.stringify({ query: query, variables: { o: o } })
    }).then((r) => r.json());

    try{
      let data = await send({ ...base, ...extra });
      // If the new columns are not added in Hasura yet, save the details inside fooditem instead
      if(data.errors && /not found in type/.test(data.errors[0].message))
        data = await send({ ...base, fooditem: `${items} | Deliver to: ${address}, ${phone} | ${payLabel} (${payStatus})` });
      if(data.errors) throw new Error(data.errors[0].message);

      showSuccess(data.data.insert_orders_one.id, address, payLabel, payStatus, total);
      cart = {};
      f.reset();
      selectPay();
      renderCart();
    }catch(x){
      console.error(x);
      err.textContent = "We could not place your order. Please try again.";
    }finally{
      btn.disabled = false;
      updatePayBtn();
    }
  }

  function showSuccess(id, address, payLabel, payStatus, total){
    closeAll();
    $("successBody").innerHTML = `
      <div class="tick">✓</div>
      <h2>Order confirmed</h2>
      <p>Thank you, ${esc(currentUserName)}. Your order <b>#${esc(id)}</b> is being prepared.</p>
      <div class="detail"><span>Estimated delivery</span><b>${ETA}</b></div>
      <div class="detail"><span>Deliver to</span><b>${esc(address)}</b></div>
      <div class="detail"><span>Payment</span><b>${payLabel} · ${payStatus}</b></div>
      <div class="detail"><span>Total</span><b>${rupee(total)}</b></div>
      <ol class="track"><li class="on">Order confirmed</li><li>Preparing</li><li>Out for delivery</li><li>Delivered</li></ol>
      <button class="wide" onclick="$('successModal').hidden = true; showSection('homeSection')">Back to home</button>`;
    $("successModal").hidden = false;
  }

  renderCart();

  // ---------- Menu ----------
  // [name, price, category, veg (1) / non-veg (0), emoji, optional Unsplash photo id]
  // To add an item, just add one more line here.
  const MENU = [
    // Coffee & Tea
    ["Coffee", 120, "Coffee & Tea", 1, "☕", "photo-1509042239860-f550ce710b93"],
    ["Espresso", 100, "Coffee & Tea", 1, "☕"],
    ["Americano", 120, "Coffee & Tea", 1, "☕"],
    ["Cappuccino", 150, "Coffee & Tea", 1, "☕"],
    ["Cafe Latte", 160, "Coffee & Tea", 1, "🥛"],
    ["Mocha", 180, "Coffee & Tea", 1, "🍫"],
    ["Filter Coffee", 50, "Coffee & Tea", 1, "☕"],
    ["Masala Chai", 50, "Coffee & Tea", 1, "🍵", "photo-1544787219-7f47ccb76574"],
    ["Green Tea", 70, "Coffee & Tea", 1, "🍵"],
    ["Hot Chocolate", 170, "Coffee & Tea", 1, "🍫"],
    // Cold Drinks
    ["Cold Coffee", 150, "Cold Drinks", 1, "🧋"],
    ["Iced Latte", 170, "Cold Drinks", 1, "🧊"],
    ["Lemon Iced Tea", 110, "Cold Drinks", 1, "🍋"],
    ["Fresh Lime Soda", 80, "Cold Drinks", 1, "🍋"],
    ["Virgin Mojito", 130, "Cold Drinks", 1, "🍹"],
    ["Orange Juice", 110, "Cold Drinks", 1, "🍊"],
    ["Watermelon Juice", 100, "Cold Drinks", 1, "🍉"],
    ["Strawberry Smoothie", 160, "Cold Drinks", 1, "🍓"],
    ["Mango Smoothie", 150, "Cold Drinks", 1, "🥭"],
    ["Milkshake", 140, "Cold Drinks", 1, "🥤", "photo-1572490122747-3968b75cc699"],
    // Snacks
    ["French Fries", 90, "Snacks", 1, "🍟", "photo-1576107232684-1279f390859f"],
    ["Peri Peri Fries", 120, "Snacks", 1, "🍟"],
    ["Sandwich", 110, "Snacks", 1, "🥪", "photo-1467003909585-2f8a72700288"],
    ["Grilled Cheese Sandwich", 140, "Snacks", 1, "🧀"],
    ["Garlic Bread", 110, "Snacks", 1, "🥖"],
    ["Croissant", 100, "Snacks", 1, "🥐", "photo-1555507036-ab1f4038808a"],
    ["Veg Puff", 40, "Snacks", 1, "🥟"],
    ["Samosa", 40, "Snacks", 1, "🥟", "photo-1601050690597-df0568f70950"],
    ["Nachos with Cheese", 150, "Snacks", 1, "🧀"],
    ["Pancakes", 160, "Snacks", 1, "🥞", "photo-1567620905732-2d1ec7ab7445"],
    ["Waffles", 170, "Snacks", 1, "🧇"],
    ["Chicken Nuggets", 160, "Snacks", 0, "🍗"],
    // Meals
    ["Burger", 150, "Meals", 1, "🍔", "photo-1550547660-d9450f859349"],
    ["Chicken Burger", 180, "Meals", 0, "🍔"],
    ["Pizza", 250, "Meals", 1, "🍕", "photo-1529042410759-befb1204b468"],
    ["Margherita Pizza", 220, "Meals", 1, "🍕"],
    ["Pasta", 180, "Meals", 1, "🍝", "photo-1546069901-ba9599a7e63c"],
    ["Noodles", 170, "Meals", 1, "🍜", "photo-1612929633738-8fe44f7ec841"],
    ["Veg Fried Rice", 160, "Meals", 1, "🍚", "photo-1603133872878-684f208fb84b"],
    ["Chicken Fried Rice", 190, "Meals", 0, "🍚"],
    ["Chicken Biryani", 230, "Meals", 0, "🍛"],
    ["Veg Wrap", 130, "Meals", 1, "🌯"],
    ["Chicken Wrap", 160, "Meals", 0, "🌯"],
    ["Caesar Salad", 170, "Meals", 1, "🥗", "photo-1512621776951-a57141f2eefd"],
    // Desserts
    ["Cake", 200, "Desserts", 1, "🍰", "photo-1578985545062-69928b1d9587"],
    ["Red Velvet Pastry", 140, "Desserts", 1, "🍰"],
    ["Cheesecake", 190, "Desserts", 1, "🍰"],
    ["Chocolate Brownie", 120, "Desserts", 1, "🍫"],
    ["Brownie with Ice Cream", 170, "Desserts", 1, "🍨"],
    ["Ice Cream", 130, "Desserts", 1, "🍦", "photo-1563805042-7684c019e1cb"],
    ["Donut", 80, "Desserts", 1, "🍩", "photo-1551024601-bec78aea704b"],
    ["Muffin", 90, "Desserts", 1, "🧁"]
  ];
  const CATEGORIES = ["All", "Coffee & Tea", "Cold Drinks", "Snacks", "Meals", "Desserts"];

  // Search keywords used to fetch a real photo when there is no local / Unsplash photo
  const PHOTO_KEYWORDS = {
    "Espresso":"espresso,coffee", "Americano":"americano,coffee", "Cappuccino":"cappuccino",
    "Cafe Latte":"latte,coffee", "Mocha":"mocha,coffee", "Filter Coffee":"filter,coffee,tumbler",
    "Green Tea":"green,tea", "Hot Chocolate":"hot,chocolate,drink",
    "Cold Coffee":"iced,coffee", "Iced Latte":"iced,latte", "Lemon Iced Tea":"iced,tea,lemon",
    "Fresh Lime Soda":"lime,soda", "Virgin Mojito":"mojito", "Orange Juice":"orange,juice",
    "Watermelon Juice":"watermelon,juice", "Strawberry Smoothie":"strawberry,smoothie",
    "Mango Smoothie":"mango,smoothie",
    "Peri Peri Fries":"fries,spicy", "Grilled Cheese Sandwich":"grilled,cheese,sandwich",
    "Garlic Bread":"garlic,bread", "Veg Puff":"puff,pastry", "Nachos with Cheese":"nachos,cheese",
    "Waffles":"waffles", "Chicken Nuggets":"chicken,nuggets",
    "Chicken Burger":"chicken,burger", "Margherita Pizza":"margherita,pizza",
    "Chicken Fried Rice":"fried,rice,chicken", "Chicken Biryani":"biryani",
    "Veg Wrap":"veg,wrap", "Chicken Wrap":"chicken,wrap",
    "Red Velvet Pastry":"red,velvet,cake", "Cheesecake":"cheesecake",
    "Chocolate Brownie":"chocolate,brownie", "Brownie with Ice Cream":"brownie,icecream",
    "Muffin":"muffin", "Coffee":"coffee,cup", "Veg Fried Rice":"fried,rice"
  };
  const keywordPhoto = (name, i) =>
    "https://loremflickr.com/500/360/" + (PHOTO_KEYWORDS[name] || name.toLowerCase().replace(/[^a-z]+/g, ",")) + "?lock=" + (i + 1);

  function renderMenu(category){
    $("menuTabs").innerHTML = CATEGORIES.map((c) =>
      `<button class="tab${c === category ? " active" : ""}" onclick="renderMenu('${c}')">${c}</button>`).join("");

    $("menuGrid").innerHTML = MENU.filter((m) => category === "All" || m[2] === category).map((m) => {
      const [name, price, , veg, emoji, photo] = m;
      // Use a local real-food photo for EVERY menu item, so no emoji tiles appear.
      // Exact photos are used where available; other items get a related local cafe photo.
      const localPhoto = {
        'Coffee': 'coffee.jpg',
        'Espresso': 'espresso.jpg',
        'Americano': 'americano.jpg',
        'Cappuccino': 'cappuccino.jpg',
        'Cafe Latte': 'cafe-latte.jpg',
        'Mocha': 'mocha.jpg',
        'Filter Coffee': 'filter-coffee.jpg',
        'Masala Chai': 'masala-chai.jpg',
        'Green Tea': 'green-tea.jpg',
        'Hot Chocolate': 'hot-chocolate.jpg',
        'Cold Coffee': 'cold-coffee.jpg',
        'Iced Latte': 'iced-latte.jpg',
        'Lemon Iced Tea': 'lemon-iced-tea.jpg',
        'Fresh Lime Soda': 'fresh-lime-soda.jpg',
        'Virgin Mojito': 'virgin-mojito.jpg',
        'Orange Juice': 'orange-juice.jpg',
        'Watermelon Juice': 'watermelon-juice.jpg',
        'Strawberry Smoothie': 'strawberry-smoothie.jpg',
        'Mango Smoothie': 'mango-smoothie.jpg',
        'Milkshake': 'milkshake.jpg',
        'French Fries': 'french-fries.jpg',
        'Peri Peri Fries': 'peri-peri-fries.jpg',
        'Sandwich': 'sandwich.jpg',
        'Grilled Cheese Sandwich': 'grilled-cheese-sandwich.jpg',
        'Garlic Bread': 'garlic-bread.jpg',
        'Croissant': 'croissant.jpg',
        'Veg Puff': 'veg-puff.jpg',
        'Samosa': 'samosa.jpg',
        'Nachos with Cheese': 'nachos-with-cheese.jpg',
        'Pancakes': 'pancakes.jpg',
        'Waffles': 'waffles.jpg',
        'Chicken Nuggets': 'chicken-nuggets.jpg',
        'Burger': 'burger.jpg',
        'Chicken Burger': 'chicken-burger.jpg',
        'Pizza': 'pizza.jpg',
        'Margherita Pizza': 'margherita-pizza.jpg',
        'Pasta': 'pasta.jpg',
        'Noodles': 'noodles.jpg',
        'Veg Fried Rice': 'veg-fried-rice.jpg',
        'Chicken Fried Rice': 'chicken-fried-rice.jpg',
        'Chicken Biryani': 'chicken-biryani.jpg',
        'Veg Wrap': 'veg-wrap.jpg',
        'Chicken Wrap': 'chicken-wrap.jpg',
        'Caesar Salad': 'caesar-salad.jpg',
        'Cake': 'cake.jpg',
        'Red Velvet Pastry': 'red-velvet-pastry.jpg',
        'Cheesecake': 'cheesecake.jpg',
        'Chocolate Brownie': 'chocolate-brownie.jpg',
        'Brownie with Ice Cream': 'brownie-with-ice-cream.jpg',
        'Ice Cream': 'ice-cream.jpg',
        'Donut': 'donut.jpg',
        'Muffin': 'muffin.jpg',
      }[name] || "coffee.jpg";
      const pic = `<img src="images/${localPhoto}" alt="${name}" loading="lazy">`;
      return `<div class="card">${pic}
        <h3><span class="dot ${veg ? "veg" : "nonveg"}" title="${veg ? "Vegetarian" : "Non-vegetarian"}"></span>${name}</h3>
        <p>${rupee(price)}</p>
        <button onclick="addToCart('${name}',${price})">Add Order</button>
      </div>`;
    }).join("");

    // Images are bundled locally in the ZIP, so the menu works without internet.
  }

  const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  renderMenu("All");
