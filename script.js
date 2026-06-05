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

  // Add to Cart
  function addToCart(item, price){
    orderedItems.push(item);
    let li = document.createElement("li");
    
    li.innerHTML = item + " - ₹" + price;

    document.getElementById("cartItems").appendChild(li);

    total = total + price;
    lastItem = item;
lastPrice = price;

    document.getElementById("total").innerHTML =
      "Total : ₹" + total;
  }
  
  // Place Order
  async function placeOrder() {

  if(total === 0){
    alert("Add items first");
    return;
  }
  let allItems = orderedItems.join(", ");
  let quantity = orderedItems.length;
  const query = `
    mutation {
      insert_orders_one(
        object: {
          username: "${currentUserName}",
          email: "${currentUserEmail}",
          fooditem: "${allItems}",
          price: ${total},
          quantity: ${quantity},
        }
      ) {
        id
      }
    }
  `;

  const response = await fetch(HASURA_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-hasura-admin-secret": HASURA_SECRET
    },
    body: JSON.stringify({
      query: query
    })
  });

  const data = await response.json();

  console.log(data);

  document.getElementById("success").innerHTML =
    "✅ Order Placed Successfully!";
}
