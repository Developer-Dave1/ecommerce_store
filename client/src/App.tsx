import { useEffect, useState } from "react";
import {
  Routes,
  Route,
} from "react-router";

import type { Product, ProductUpdate } from "./products/productTypes";

import { LoginPage } from "./login/LoginPage";
import { Layout} from "./layout/Layout";
import type { Feedback } from "./layout/layoutTypes";

import { ProductPage } from "./products/ProductPage";
import { CartPage } from "./cart/CartPage";
import { addToCart, removeCartItemById } from "./cart/cartUtils";
import { AllProducts } from "./products/AllProducts";
import { loadStore } from "./appUtilities";

const CART_LOADING_MESSAGE = "Your saved cart is still loading. Please try again in a moment.";

function App() {
  const [cartProducts, setCartProducts] = useState<Product[]>([]);
  const [savedCartQuantities, setSavedCartQuantities] = useState<Record<number, number>>({});
  const [isCartLoading, setIsCartLoading] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const cartItems = isAuthenticated ? cartProducts : [];

  const availableProducts = products.map(product => ({
    ...product,
    quantity: Math.max(0, product.quantity - Math.max(
      0,
      cartItems.filter(item => item.id === product.id).length - (savedCartQuantities[product.id] ?? 0),
    )),
  }));

  const handleAddToCart = (product: Product) => {
    if (!isAuthenticated) {
      setFeedback({ text: "Please log in to add items to your cart.", variant: "warning" });
      return;
    }

    if (isCartLoading) {
      setFeedback({ text: CART_LOADING_MESSAGE, variant: "warning" });
      return;
    }

    const stockedProduct = products.find(item => item.id === product.id);
    if (!stockedProduct || product.quantity <= 0) return;
    addToCart(stockedProduct, stockedProduct.quantity + (savedCartQuantities[product.id] ?? 0), setCartProducts);
    setFeedback({ text: "Added to cart!", variant: "success" });
  };

  useEffect(() => {
    if (feedback?.variant !== "success") return;
    const timeout = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const handleUpdateProduct = async (productId: number, values: ProductUpdate): Promise<void> => {
    const response = await fetch(`/admin/${productId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(values),
    });

    if (!response.ok) {
      throw new Error('Could not update product. Please try again.');
    }

    const updatedProduct: Product = await response.json();
    setProducts((currentProducts) => currentProducts.map(product =>
      product.id === updatedProduct.id ? updatedProduct : product
    ));
    setFeedback({ text: "Product updated successfully.", variant: "success" });
  };

  useEffect(() => {
    async function getProducts() {
      const response = await fetch('/products');
      if (!response.ok) throw new Error('Unable to load products.');

      const catalog: Product[] = await response.json();
      setProducts(catalog);
      return catalog;
    }

    async function initializeStore() {
      try {
        const cart = await loadStore(getProducts, isAuthenticated);
        if (!cart) return;
        setCartProducts(cart.savedProducts);
        setSavedCartQuantities(cart.savedQuantities);
        setFeedback(current => current?.text === CART_LOADING_MESSAGE ? null : current);
      } catch (error) {
        console.error("Error loading store:", error);
        setFeedback({ text: "Unable to load the store. Please try again.", variant: "danger" });
      } finally {
        if (isAuthenticated) setIsCartLoading(false);
      }
    }

    initializeStore();
  }, [isAuthenticated]);

  if (showLogin && !isAuthenticated) {
    return (
      <LoginPage
        feedback={feedback}
        onFeedback={setFeedback}
        onBackToProducts={() => {
          setFeedback(null);
          setShowLogin(false);
        }}
        onLoginSuccess={(username, isAdmin) => {
          setUsername(username);
          setIsAdmin(isAdmin);
          setIsCartLoading(true);
          setIsAuthenticated(true);
          setShowLogin(false);
        }}
      />
    );
  }


  return (
    <Routes>
      <Route element={<Layout
        isAuthenticated={isAuthenticated}
        isAdmin={isAdmin}
        feedback={feedback}
        cartCount={cartItems.length}
        onLoginClick={() => {
          setFeedback(null);
          setShowLogin(true);
        }}
        onLogoutSuccess={() => {
          setIsAuthenticated(false);
          setUsername("");
          setIsAdmin(false);
          setCartProducts([]);
          setSavedCartQuantities({});
          setIsCartLoading(false);
          setFeedback(null);
        }}
      />}>
        <Route
          index
          element={
              <AllProducts
                products={availableProducts}
                onAddToCartClick={handleAddToCart}
              />
          }
      />

        <Route
          path="product/:productId"
          element={
              <ProductPage
                inventoryProducts={products}
                onUpdateProduct={handleUpdateProduct}
                onFeedback={setFeedback}
                products={availableProducts}
                username={username}
                onAddToCartClick={handleAddToCart}
                isAdmin={isAdmin}
              />
          }
        />

        <Route
          path="cart"
          element={
            <>
              <CartPage items={cartItems} isLoading={isCartLoading} onRemoveItem={id => {
                setCartProducts(current => removeCartItemById(current, id));
                setSavedCartQuantities(current => ({ ...current, [id]: 0 }));
              }} />
            </>
          }
        />

      </Route>
    </Routes>
  );
}

export default App;
