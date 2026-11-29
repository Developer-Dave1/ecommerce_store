import { Outlet, useNavigate } from "react-router";
import type { LayoutProps, TitleImageProps, NavBarProps, Feedback } from "./layoutTypes";
import { LogoutButton } from "../buttons/Buttons";
import { Pagination } from "../pagination/Pagination";
import { LOGOUT_FEEDBACK_KEY } from "../appUtilities";
import "./layout.css";
import essentialsLogo from "../assets/essentials-favicon.png";

async function logoutUser(onLogoutError: () => void) {
  try {
    const response = await fetch('/logout', {
      method: 'POST',
    });

    if (!response.ok) {
      throw new Error('There was an error logging out.');
    }
  } catch (error) {
    console.error('Logout failed:', error);
    onLogoutError();
    return;
  }

  try {
    window.sessionStorage.setItem(LOGOUT_FEEDBACK_KEY, 'true');
  } catch {
    // The redirect still works when session storage is unavailable.
  }
  window.location.replace('/');
}


const mockTitleObject: TitleImageProps = {
  image: "/src/assets/title-image.png",
};

const TitleImage = (_props: TitleImageProps) => {
  return (
    <>
      <header className="store-hero" aria-labelledby="store-brand">
        <div className="container store-hero__inner">
          <div className="store-hero__copy">
            <p id="store-brand" className="store-hero__brand">essentials</p>
          </div>
          <div className="store-hero__artwork">
            <img src={essentialsLogo} alt="Essentials logo" />
          </div>
        </div>
      </header>
    </>
  );
};


const Footer = () => {
  return (
    <>
      <div>
        <footer className="border-top mt-5 py-4 text-center text-muted">All rights reserved {new Date().getFullYear()}.</footer>
      </div>
    </>
  )
}


const NavBar = (props: NavBarProps) => {

    return (
    <nav className="navbar navbar-expand-lg bg-dark navbar-dark shadow-sm">
      <div className="container">
        <div className="ms-auto d-flex gap-2">
          <ul className="navbar-nav justify-content-end flex-grow-1 gap-3 pe-3">
            <button type="button" className="btn btn-outline-light" onClick={props.allProductsClick}>
              All Products
            </button>
            {props.cart && (
              <button type="button" className="btn btn-primary position-relative" onClick={props.cart.onClick}>
                {props.isAuthenticated && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">{props.cart.count}</span>
                )}
                My Cart
              </button>
            )}
            <li className="d-flex align-items-center gap-4">
              <LogoutButton label={props.isAuthenticated ? "Logout" : "Login"} onClick={props.onAuthClick} />
              {props.isAuthenticated && props.isAdmin && (
                <span className="badge rounded-pill text-bg-warning px-3 py-2">Admin</span>
              )}
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

const MessageBar = ({ feedback }: { feedback: Feedback | null }) => {
  return (
    <div className="container store-status d-flex justify-content-center text-center" role="status" aria-atomic="true">
      {feedback && <div className={`alert alert-${feedback.variant} mb-0`}>{feedback.text}</div>}
    </div>
  );
}


function LayoutComponents({ feedback, cartCount, onLoginClick, onLogoutError, isAuthenticated, isAdmin, pagination }: LayoutProps) {
  const navigate = useNavigate();

  return (
    <>
      <TitleImage
        image={mockTitleObject.image}
      />

      <NavBar
        isAuthenticated={isAuthenticated}
        isAdmin={isAdmin}
        onAuthClick={isAuthenticated ? () => logoutUser(onLogoutError) : onLoginClick}
        allProductsClick={() => navigate("/")}
        cart={{ count: cartCount, onClick: () => navigate("/cart") }}
      />


      <MessageBar feedback={feedback} />

      <Outlet />
      {pagination && <Pagination {...pagination} />}

      <Footer />
    </>
  );
}

export { LayoutComponents as Layout, mockTitleObject, TitleImage, Footer, NavBar, MessageBar, logoutUser };
