import { getDOMElement, openShopIDB } from "./shared.js";
import type { Product, CartItem } from "./shared.js";

// Gets the needed DOM elements.
const UI = {
    productsContainer: getDOMElement("items-container"),
    cartContainer: getDOMElement("cart-container"),
    statusText: getDOMElement("status-text"),
    totalText: getDOMElement("total-text"),
    toast: getDOMElement("toast")
}

// Represents the statuses of ShopIDB connection.
enum status {pending, success, error};

// Updates the status text in the bottom of the cart section.
function setStatus(message: string, type: status): void{
    switch (type) {
        case status.pending:
            UI.statusText.classList.remove("success");
            UI.statusText.classList.remove("error");
            UI.statusText.classList.add("pending");
            break;
        case status.success:
            UI.statusText.classList.remove("error");
            UI.statusText.classList.remove("pending");
            UI.statusText.classList.add("success");
            break;
        case status.error:
            UI.statusText.classList.remove("success");
            UI.statusText.classList.remove("pending");
            UI.statusText.classList.add("error");
            break;
        default:
            break;
    }

    UI.statusText.textContent = message;
}

setStatus("Opening Database...", status.pending);


let timeOut: number;
// Shows the toast and disappears it again after 2.2 seconds.
function showToast(message: string){
    clearTimeout(timeOut);
    UI.toast.style.display = "none";
    void UI.toast.offsetWidth;
    UI.toast.textContent = message;
    UI.toast.style.display = "block";
    timeOut = setTimeout(() => UI.toast.style.display = "none", 2200);
}

UI.toast.style.display = "none";


let db: IDBDatabase | null = null;

const dbOpenRequest = openShopIDB();

dbOpenRequest.onsuccess = () => {
    db = dbOpenRequest.result;
    setStatus("Database is opened.", status.success);

    loadProducts();
    renderCart();
}

dbOpenRequest.onerror = () => {
    console.error("Error: Cannot open ShopDB");
    showToast("Error: Cannot open ShopDB");
    setStatus("Database is not opened.", status.error);
}


// Loads the products from ShopIDB, then adds them to the HTML file.
function loadProducts(){
    if (!db) return;

    const tx = db.transaction("products", "readonly");
    const store = tx.objectStore("products");

    const request = store.getAll();
    request.onsuccess = () => {
        const products: Product[] = request.result;
        
        if (!products || products.length === 0){
            UI.productsContainer.innerHTML = `<p class="light-text">No products found.</p>`;
            return;
        }

        UI.productsContainer.innerHTML = "";

        products.forEach((p) => {

            const ele = `<section class="item">
                            <header>
                                <h3>${p.name}</h3>
                                <p class="light-text">${p.description}</p>
                            </header>
                            <main>
                                <p class="money-text">$${p.price.toFixed(2)}</p>
                                <button class="main-button" onclick="addToCart(${p.id})">Add to cart</button>
                            </main>
                        </section>`;

            UI.productsContainer.insertAdjacentHTML("beforeend", ele);
        });
    }
    request.onerror = () => {
        console.error("Error: Cannot load products");
        showToast("Error: Cannot load products");
    }
}


// Adds cart items to the HTML file.
function renderCart(){
    if (!db) return;

    const tx = db.transaction("cart", "readonly");
    const store = tx.objectStore("cart");

    const cartRequest = store.getAll();
    cartRequest.onsuccess = () => {
        const cartItems: CartItem[] = cartRequest.result;

        UI.cartContainer.innerHTML = "";

        if (!cartItems || cartItems.length === 0){
            UI.cartContainer.innerHTML = `<p class="light-text">Your cart is empty.</p>`;
            UI.totalText.textContent = `$0.00`;
            
        }else{
            let total = 0;
            let htmlContect = "";

            cartItems.forEach((i) => {
                const amount = i.price * i.quantity;
                htmlContect += `<section class="cart-item">
                            <div>
                                <h3>${i.name}</h3>
                                <p class="light-text">$${i.price.toFixed(2)} × ${i.quantity} = $${amount.toFixed(2)}</p>
                                <button class="remove-button" onclick="removeFromCart(${i.id})">Remove</button>
                            </div>
                            <div>
                                <button class="second-button increament-btn" onclick="increaseQty(${i.id})">+</button>
                                <p>${i.quantity}</p>
                                <button class="second-button decrement-btn" onclick="decreaseQty(${i.id})">-</button>
                            </div>
                        </section>`;
                total += amount;
            });

            UI.cartContainer.innerHTML = htmlContect;
            UI.totalText.textContent = `$${total.toFixed(2)}`;
        }
    }

    tx.onerror = () => {
        showToast("Error: Cannot read the cart content.");
        console.error("Cannot read the cart content.")
    }
}


// Used in inline event in the HTML file.
// Executes when the user click on "Add to cart" button.
// Adds the product to the cart's store in ShopIDB, then calls renderCart(), if the transaction is completed.
function addToCart(id: number): void{
    if (!db) return;
    setStatus("Updating cart...", status.pending);

    const tx = db.transaction(["products", "cart"], "readwrite");
    const productsStore = tx.objectStore("products");
    const cartStore = tx.objectStore("cart");

    const productRequest = productsStore.get(id);
    productRequest.onsuccess = () => {
        const product: Product | undefined = productRequest.result;

        if (!product) {
            setStatus(`Cannot find the product #${id}`, status.error);
            showToast(`Cannot find the product #${id}`);
            console.error(`Cannot find the product #${id}`);
            return;
        }

        const cartRequest = cartStore.get(id);
        cartRequest.onsuccess = () => {
            const cartProduct: CartItem | undefined = cartRequest.result;

            if (cartProduct) {
                cartProduct.quantity++;
                cartStore.put(cartProduct);
            }else{
                cartStore.add({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    quantity: 1
                });
            }
        }
    }
    
    tx.oncomplete = () => {
        setStatus("Cart updated.", status.success);
        showToast("Cart updated");
        renderCart();
    }

    tx.onerror = () => {
        setStatus("Cannot Update the cart.", status.error);
        showToast("Error: Cart is not updated");
        console.error("Cannot update the cart.");
    }
}


// Used in inline event in the HTML file.
// Executes when the user clicks on "+" button within the cart item.
function increaseQty(id: number): void{
    if (!db) return;

    const tx = db.transaction("cart", "readwrite");
    const store = tx.objectStore("cart");

    const getItemRequest = store.get(id);
    getItemRequest.onsuccess = () => {
        const item: CartItem | undefined = getItemRequest.result;

        if (!item) return;

        item.quantity++;
        store.put(item);
    }

    tx.oncomplete = () => renderCart();
}


// Used in inline event in the HTML file.
// Executes when the user clicks on "-" button within the cart item.
function decreaseQty(id: number): void{
    if (!db) return;

    const tx = db.transaction("cart", "readwrite");
    const store = tx.objectStore("cart");

    const getItemRequest = store.get(id);
    getItemRequest.onsuccess = () => {
        const item: CartItem | undefined = getItemRequest.result;

        if (!item) return;

        item.quantity--;
        if (item.quantity >= 1){
            store.put(item);
        }
        else {
            store.delete(id);
        }
    }

    tx.oncomplete = () => renderCart();
}


// Used in inline event in the HTML file.
// Executes when the user clicks on "Remove" button within the cart item.
function removeFromCart(id: number): void{
    if (!db) return;

    const tx = db.transaction("cart", "readwrite");
    const store = tx.objectStore("cart");

    store.delete(id);

    tx.oncomplete = () => {
        renderCart();
        showToast("Product removed");
    };
}


// Used in inline event in the HTML file.
// Executes when the user clicks on "Clear" button within the "Your Cart" section.
function clearCart(){
    if (!db) return;

    const tx = db.transaction("cart", "readwrite");
    const store = tx.objectStore("cart");

    store.clear();

    tx.oncomplete = () => {
        renderCart();
        showToast("Cart cleared");
    };
}


// ES modules don't expose their functions globally,
// so inline HTML handlers (onclick="...") can't find them.
// Assign them to `window` to make them accessible from the HTML file.
Object.assign(window, {addToCart, increaseQty, decreaseQty, removeFromCart, clearCart});