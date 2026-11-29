import { useEffect, useRef, useState } from "react";
import {
  Routes,
  Route,
  useLocation,
  useSearchParams,
} from "react-router";

import type { Product, ProductUpdate } from "./products/productTypes";
import type { ProductCatalogPage } from "../../sharedTypes/productTypes";
import type { LoginIdentity } from "../../sharedTypes/userTypes";

import { LoginPage } from "./login/LoginPage";
import { Layout} from "./layout/Layout";
import type { Feedback } from "./layout/layoutTypes";

import { ProductPage } from "./products/ProductPage";
import { CartPage } from "./cart/CartPage";
import { updateCart } from "./cart/cartUtils";
import { AllProducts } from "./products/AllProducts";
import { loadStore, LOGOUT_FEEDBACK_KEY } from "./appUtilities";

const CART_LOADING_MESSAGE = "Your saved cart is still loading. Please try again in a moment.";

function App() {
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedPage = searchParams.get("page") ?? "1";
  const [cartProducts, setCartProducts] = useState<Product[]>([]);
  const [isCartLoading, setIsCartLoading] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogPage, setCatalogPage] = useState<ProductCatalogPage | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const sessionVersion = useRef(0);
  const cartUpdatePending = useRef(false);
  const cartItems = isAuthenticated ? cartProducts : [];

  async function handleCartChange(action: "add" | "remove", productId: number) {
    if (!isAuthenticated) {
      setFeedback({ text: "Please log in to add items to your cart.", variant: "warning" });
      return;
    }

    if (isCartLoading) {
      setFeedback({ text: CART_LOADING_MESSAGE, variant: "warning" });
      return;
    }

    if (cartUpdatePending.current) {
      setFeedback({ text: "Your cart is updating. Please try again in a moment.", variant: "warning" });
      return;
    }
    const product = products.find(item => item.id === productId);
    if (!product && action === "add") return;

    cartUpdatePending.current = true;
    const currentSession = sessionVersion.current;
    try {
      const result = await updateCart(action, productId);
      if (currentSession !== sessionVersion.current) return;

      function updateStock(items: Product[]) {
        return items.map(item => item.id === productId
          ? { ...item, quantity: result.availableQuantity }
          : item);
      }

      setProducts(updateStock);
      setCartProducts(items => {
        const otherItems = items.filter(item => item.id !== productId);
        if (!product) return otherItems;
        return [...otherItems, ...Array.from({ length: result.cartQuantity }, () => product)];
      });
      setFeedback({ text: result.message, variant: "success" });
    } catch (error) {
      if (currentSession === sessionVersion.current) {
        setFeedback({ text: error instanceof Error ? error.message : "Unable to update your cart.", variant: "danger" });
      }
    } finally {
      cartUpdatePending.current = false;
    }
  }

  function handleAddToCart(product: Product) {
    if (product.quantity > 0) handleCartChange("add", product.id);
  }

  function signIn(username: string, isAdmin: boolean) {
    sessionVersion.current += 1;
    setUsername(username);
    setIsAdmin(isAdmin);
    setIsCartLoading(true);
    setIsAuthenticated(true);
    setShowLogin(false);
  }

  useEffect(() => {
    if (showLogin || isAuthenticated || sessionVersion.current !== 0) return;

    async function restoreSession() {
      try {
        const response = await fetch("/session");
        if (response.status === 204 || response.status === 401) return;
        if (!response.ok) throw new Error(`Session check failed: ${response.status}`);
        const identity: LoginIdentity = await response.json();
        if (sessionVersion.current === 0) signIn(identity.username, identity.isAdmin);
      } catch (error) {
        console.error("Error restoring session:", error);
      }
    }

    restoreSession();
  }, [showLogin, isAuthenticated]);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(LOGOUT_FEEDBACK_KEY) !== "true") return;
      window.sessionStorage.removeItem(LOGOUT_FEEDBACK_KEY);
      setFeedback({ text: "Logged out successfully.", variant: "success" });
    } catch {
      // Session storage may be unavailable in some browsers.
    }
  }, []);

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
    const currentSession = sessionVersion.current;

    async function getProducts() {
      const response = await fetch('/products');
      if (!response.ok) throw new Error('Unable to load products.');

      const catalog: Product[] = await response.json();
      if (currentSession === sessionVersion.current) setProducts(catalog);
      return catalog;
    }

    async function initializeStore() {
      try {
        const cart = await loadStore(getProducts, isAuthenticated);
        if (!cart || currentSession !== sessionVersion.current) return;
        setCartProducts(cart);
        setFeedback(current => current?.text === CART_LOADING_MESSAGE ? null : current);
      } catch (error) {
        if (currentSession !== sessionVersion.current) return;
        console.error("Error loading store:", error);
        setFeedback({ text: "Unable to load the store. Please try again.", variant: "danger" });
      } finally {
        if (isAuthenticated && currentSession === sessionVersion.current) setIsCartLoading(false);
      }
    }

    initializeStore();
  }, [isAuthenticated]);

  useEffect(() => {
    if (pathname !== "/") return;

    let active = true;

    async function getCatalogPage() {
      try {
        const query = new URLSearchParams({ page: requestedPage });
        const response = await fetch(`/products?${query}`);
        if (!active) return;

        if (response.status === 400 && requestedPage !== "1") {
          setSearchParams(current => {
            const params = new URLSearchParams(current);
            params.delete("page");
            return params;
          }, { replace: true });
          return;
        }
        if (!response.ok) throw new Error("Unable to load this product page.");

        const page: ProductCatalogPage = await response.json();
        if (active) setCatalogPage(page);
      } catch (error) {
        if (!active) return;
        console.error("Error loading product page:", error);
        setFeedback({ text: "Unable to load this product page. Please try again.", variant: "danger" });
      }
    }

    getCatalogPage();
    return () => { active = false; };
  }, [pathname, requestedPage, setSearchParams]);

  if (showLogin && !isAuthenticated) {
    return (
      <LoginPage
        feedback={feedback}
        onFeedback={setFeedback}
        onBackToProducts={() => {
          setFeedback(null);
          setShowLogin(false);
        }}
        onLoginSuccess={signIn}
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
        pagination={pathname === "/" ? catalogPage ?? undefined : undefined}
        onLoginClick={() => {
          sessionVersion.current += 1;
          setFeedback(null);
          setShowLogin(true);
        }}
        onLogoutError={() => setFeedback({
          text: "Unable to log out. Please try again.",
          variant: "danger",
        })}
      />}>
        <Route
          index
          element={
              <AllProducts
                products={catalogPage?.products.map(product =>
                  products.find(item => item.id === product.id) ?? product
                ) ?? []}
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
                products={products}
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
              <CartPage items={cartItems} isLoading={isCartLoading} onRemoveItem={id => handleCartChange("remove", id)} />
            </>
          }
        />

      </Route>
    </Routes>
  );
}

export default App;
