import { getDOMElement, openShopIDB } from "./shared.js";
import type { CartItem } from "./shared.js";

const UI = {
    tableBody: getDOMElement("table-body"),
    totalText: getDOMElement("total-text")
}

let db: IDBDatabase | null = null;

const dbOpenRequest = openShopIDB();

dbOpenRequest.onsuccess = () => {
    db = dbOpenRequest.result;
    renderItems();
}

dbOpenRequest.onerror = () => {
    console.error("Error: Cannot open ShopDB.");
}

let items: CartItem[] | undefined;
function renderItems(){
    if (!db) return;

    const tx = db.transaction("cart", "readonly");
    const store = tx.objectStore("cart");

    const request = store.getAll();

    request.onsuccess = () => {
        items = request.result;

        if (!items || items.length === 0){
            UI.tableBody.innerHTML = `<p style="margin: 10px" class="light-text">Your cart is empty.</p>`;
        }else{
            let htmlContent = "";
            let total = 0;

            items.forEach((i) => {
                const amount = i.price * i.quantity;
                htmlContent += `<tr>
                                    <td>${i.name}</td>
                                    <td>${i.quantity}</td>
                                    <td>$${i.price.toFixed(2)}</td>
                                    <td>$${amount.toFixed(2)}</td>
                                </tr>`;
                total += amount;
            });

            UI.tableBody.innerHTML = htmlContent;
            UI.totalText.textContent = "$" + total.toFixed(2);
        }
    }
}


function confirmOrder(){
    if (!items || items.length === 0) {
        alert("Your cart is empty.");
        return;
    }

    alert("Order confirmed.");
}


Object.assign(window, {confirmOrder});