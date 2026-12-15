export {getDOMElement, openShopIDB};
export type {Product, CartItem};

interface Item {
    id: number;
    name: string;
    price: number;
}

interface Product extends Item{
    description: string;
}

interface CartItem extends Item{
    quantity: number;
}

/**
 * Get and validate a DOM Element.
 * @param id The id of the element, because this function uses getElementById() internally.
 * @returns HTMLElement
 */
function getDOMElement(id: string): HTMLElement{
    const e = document.getElementById(id);
    if (!e) throw new Error(`Missed Element: #${id}`);
    return e;
}

/**
 * Open the IDB, then create two stores (products, cart), then seed some products in the products store.
 * @returns IDBOpenDBRequest
 */
function openShopIDB(): IDBOpenDBRequest{
    const idbOpenRequest = indexedDB.open("shop", 1);

    idbOpenRequest.onupgradeneeded = () => {
        const idbInstance = idbOpenRequest.result;

        const productsStore = idbInstance.createObjectStore("products", {keyPath: "id"});
        idbInstance.createObjectStore("cart", {keyPath: "id"});

        const seedProducts: Product[] = [
            {
                id: 1,
                name: "JavaScript Basics Course",
                price: 49,
                description: "Perfect for beginners starting JS.",
            },
            {
                id: 2,
                name: "Advanced JS Patterns",
                price: 79,
                description: "Deep dive into patterns and architecture.",
            },
            {
                id: 3,
                name: "DOM Mastery Workshop",
                price: 39,
                description: "DOM, events, and interactive UIs.",
            },
            {
                id: 4,
                name: "Async & Promises Lab",
                price: 59,
                description: "Master async, promises, and async/await.",
            },
            {
                id: 5,
                name: "IndexedDB Hands-On",
                price: 29,
                description: "Offline storage & IndexedDB in practice.",
            },
            {
                id: 6,
                name: "Fullstack JS Bundle",
                price: 129,
                description: "Front-end + Node.js + APIs bundle.",
            },
        ];

        seedProducts.forEach((p) => {
            productsStore.add(p);
        });
    }

    return idbOpenRequest;
}