import { ShowAllProducts } from "../buttons/Buttons";
import type { CartPageProps } from "./cartTypes";
import type { Product } from "../products/productTypes";

type CartItemProps = {
  product: Product;
  quantity: number;
  onRemoveItem: CartPageProps["onRemoveItem"];
};

const CartItem = ({ product, quantity, onRemoveItem }: CartItemProps) => {
  return (
    <li className="list-group-item">
      <img src={product.image_url} alt={product.product_name} style={{width: "100px", height: "100px", objectFit: "contain", borderRadius: "8px",}} />
      <h3>{product.product_name}</h3>
      <p className="fw-bold">Quantity: {quantity}</p>
      <p>{product.description}</p>
      <button
        className="btn btn-danger"
        onClick={() => onRemoveItem(product.id)}
      >
        Delete
      </button>
    </li>
  );
};

const CartPage = ({ items: cartProducts, isLoading, onRemoveItem }: CartPageProps) => {
  const rows = new Map<number, { product: Product; quantity: number }>();
  for (const product of cartProducts) {
    const row = rows.get(product.id);
    if (row) {
      row.quantity += 1;
    } else {
      rows.set(product.id, { product, quantity: 1 });
    }
  }

  return (
    <>
      <main className="container py-5" aria-busy={isLoading}>
        <div className="d-inline-flex flex-column align-items-start gap-3 mb-2">
          <ShowAllProducts />
          <h2 className="fs-1 fw-bold mb-0">Shopping Cart</h2>
        </div>

        {!isLoading && (
          <h5 className="fw-semibold fs-4">
            {cartProducts.length === 0
              ? "Your cart is empty."
              : `${cartProducts.length} item(s) in cart`}
          </h5>
        )}
        <p></p>
        <ul className="list-group">
          {Array.from(rows.values(), ({ product, quantity }) => (
            <CartItem
              key={product.id}
              product={product}
              quantity={quantity}
              onRemoveItem={onRemoveItem}
            />
          ))}
        </ul>
      </main>
    </>
  );
};



export { CartPage };
