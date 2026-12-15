export { getDOMElement, openShopIDB };
export type { Product, CartItem };
interface Item {
    id: number;
    name: string;
    price: number;
}
interface Product extends Item {
    description: string;
}
interface CartItem extends Item {
    quantity: number;
}
/**
 * Get and validate a DOM Element.
 * @param id The id of the element, because this function uses getElementById() internally.
 * @returns HTMLElement
 */
declare function getDOMElement(id: string): HTMLElement;
/**
 * Open the IDB, then create two stores (products, cart), then seed some products in the products store.
 * @returns IDBOpenDBRequest
 */
declare function openShopIDB(): IDBOpenDBRequest;
//# sourceMappingURL=shared.d.ts.map