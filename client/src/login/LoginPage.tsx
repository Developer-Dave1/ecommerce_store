import { useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import type { LoginPageProps } from "./loginTypes";
import { MessageBar, NavBar, TitleImage } from "../layout/Layout";
import { Signup } from "../signup/signup";
import "./login.css";

const LoginPage = ({ feedback, onFeedback, onLoginSuccess, onBackToProducts }: LoginPageProps) => {
  const navigate = useNavigate();
  const usernameInput = useRef<HTMLInputElement>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showSignup, setShowSignup] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onFeedback(null);

    try {
      const response = await fetch("/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password}),
      });

      if (response.ok) {
        const data = await response.json();
        onLoginSuccess(username, data.isAdmin);

      } else {
        onFeedback({ text: "Login failed. Check your username and password.", variant: "danger" });
      }
    } catch {
      onFeedback({ text: "Unable to connect. Please try again.", variant: "danger" });
    }
  }

  return (
    <div className="login-page">
      <TitleImage image="/src/assets/title-image.png" />
      <NavBar
        isAuthenticated={false}
        allProductsClick={() => {
          navigate("/");
          onBackToProducts();
        }}
        onAuthClick={() => {
          onFeedback(null);
          setShowSignup(false);
          usernameInput.current?.focus();
        }}
      />
      <MessageBar feedback={feedback} />
      <main className="login-page__main">
        {showSignup ? (
          <Signup
            onFeedback={onFeedback}
            onBackToLogin={() => {
              onFeedback(null);
              setShowSignup(false);
            }}
            onSignupSuccess={(username, isAdmin) => {
              onFeedback({ text: "Account created successfully.", variant: "success" });
              navigate("/", { replace: true });
              onLoginSuccess(username, isAdmin);
            }}
          />
        ) : (
          <form className="login-form" onSubmit={handleSubmit} aria-labelledby="login-heading">
            <h2 id="login-heading">Login to explore products.</h2>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              ref={usernameInput}
              type="text"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button type="submit">Login</button>
            <button
              type="button"
              className="login-form__secondary"
              onClick={() => {
                setPassword("");
                onFeedback(null);
                setShowSignup(true);
              }}
            >
              Sign up
            </button>
          </form>
        )}
      </main>
    </div>
  );
}


export { LoginPage };
