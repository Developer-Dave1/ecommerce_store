import type { LoginIdentity } from "../../../sharedTypes/userTypes";

interface LoginPageProps {
  onLoginSuccess: (username: LoginIdentity["username"], isAdmin: LoginIdentity["isAdmin"]) => void;
}

interface isAuthenticatedProps {
  setIsAuthenticated: boolean
}

export { LoginPageProps, isAuthenticatedProps };
