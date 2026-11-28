import { useState, type FormEvent } from "react";
import type { LoginPageProps } from "../login/loginTypes";

type SignupProps = {
  onBackToLogin: () => void;
  onSignupSuccess: LoginPageProps["onLoginSuccess"];
};

export function Signup({ onBackToLogin, onSignupSuccess }: SignupProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: fields.get("username"),
          password: fields.get("password"),
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.errors?.[0] ?? result.error ?? "Unable to create an account.");
        return;
      }

      onSignupSuccess(result.username, result.isAdmin);
    } catch {
      setError("Unable to complete signup. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="login-form" method="post" onSubmit={handleSubmit} aria-labelledby="signup-heading">
      <h2 id="signup-heading">Create Account</h2>
      <div>
        <label htmlFor="signup-username">Username</label>
        <input id="signup-username" name="username" autoComplete="username" required />
      </div>
      <div>
        <label htmlFor="signup-password">Password</label>
        <input
          id="signup-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
        />
      </div>
      <button type="submit" disabled={submitting}>
        {submitting ? "Creating account…" : "Create Account"}
      </button>
      <span
        className="d-block text-danger"
        role="status"
        aria-atomic="true"
      >
        {error}
      </span>
      <button type="button" className="login-form__secondary" onClick={onBackToLogin} disabled={submitting}>
        Back to login
      </button>
    </form>
  );
}
