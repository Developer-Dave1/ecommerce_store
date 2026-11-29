import type { MouseEventHandler } from "react";

type LayoutProps = {
  isAuthenticated: boolean;
  isAdmin: boolean;
  onLoginClick: () => void;
  onLogoutSuccess: () => void;
  onLogoutError: () => void;
  feedback: Feedback | null;
  cartCount: number;
  pagination?: { currentPage: number; totalPages: number };
};

interface TitleImageProps {
  image: string;
}

type NavBarProps = {
  isAuthenticated: boolean;
  isAdmin?: boolean;
  onAuthClick: MouseEventHandler<HTMLButtonElement>;
  allProductsClick: () => void;
  cart?: { count: number; onClick: () => void };
};

type Feedback = { text: string; variant: "success" | "warning" | "danger" };

export type { LayoutProps, TitleImageProps, NavBarProps, Feedback };
