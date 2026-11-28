import type { AllProductsProps } from "./productTypes";
import { ProductCard } from "./ProductCard";

const AllProducts = ({
  products,
  onAddToCartClick,
}: AllProductsProps) => {
  return (
    <>
      <header className="container px-4 catalog-heading">
        <h1>Everything you need. Built to code. Built for you.</h1>
      </header>
      <div className="container px-4 py-4 product-grid">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            id={product.id}
            name={product.product_name}
            image={product.image_url}
            quantity={product.quantity}
            onAddToCartClick={() =>
              onAddToCartClick(product)
            }
          />
        ))}
      </div>
    </>
  );

};

export { AllProducts };
