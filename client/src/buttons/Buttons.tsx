import type { BasicButtonProps } from "./buttonTypes";
import type { MouseEventHandler } from "react";
import { Link } from "react-router";
import "./buttons.css";



const BackButton = ({ onClick }: BasicButtonProps) => {
  return (
    <button
      type="button"
      className="btn btn-secondary"
      onClick={onClick}
    >
      Back
    </button>
  );
};

const ShowAllProducts = () => {
  return (
    <Link to="/" className="btn btn-primary">
      Back To Products
    </Link>
  )
}

const AddToCartButton = ({
  onClick,
  disabled,
  variant = "success",
}: BasicButtonProps & { variant?: "success" | "dark" }) => {
  return (
    <button
      type="button"
      className={disabled ? "btn btn-out-of-stock" : `btn btn-${variant}`}
      disabled={disabled}
      onClick={onClick}
    >
      {disabled ? "Out of Stock" : "Add to Cart"}
    </button>
  );
};

const LogoutButton = ({ label, onClick }: { label: string; onClick: MouseEventHandler<HTMLButtonElement> }) => {
  return (
    <button type="button" className="btn btn-danger" onClick={onClick}>
      {label}
    </button>
  );
};

export { BackButton, ShowAllProducts, AddToCartButton, LogoutButton };
