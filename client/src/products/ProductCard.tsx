import { Link } from "react-router";
import { AddToCartButton } from "../buttons/Buttons";
import type { ProductCardProps } from "./productTypes";
import "./products.css";

const ProductCard = ({
  id,
  name,
  image,
  imageFit = "cover",
  quantity,
  onAddToCartClick,
}: ProductCardProps) => {
  return (
    <div className="card bg-body-secondary product-card">
      <img
        src={image || undefined}
        className={`card-img-top product-card-image${imageFit === "contain" ? " product-card-image--contain" : ""}`}
        alt={name}
      />

      <div className="card-body">
        <h5 className="card-title">{name}</h5>

        <p className="mb-0 small text-body-secondary">{quantity} in stock</p>

        <div className="d-flex flex-wrap gap-2">
          <Link to={`/product/${id}`} className="btn btn-primary">
            Product Details
          </Link>

          <AddToCartButton
            variant="dark"
            onClick={onAddToCartClick}
            disabled={quantity <= 0}
          />
        </div>
      </div>
    </div>
  );
};

export { ProductCard };
