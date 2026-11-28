import type { LoginIdentity } from "../../../sharedTypes/userTypes";
import type { Feedback } from "../layout/layoutTypes";

interface LoginPageProps {
  feedback: Feedback | null;
  onFeedback: (feedback: Feedback | null) => void;
  onBackToProducts: () => void;
  onLoginSuccess: (username: LoginIdentity["username"], isAdmin: LoginIdentity["isAdmin"]) => void;
}

interface isAuthenticatedProps {
  setIsAuthenticated: boolean
}

export { LoginPageProps, isAuthenticatedProps };
