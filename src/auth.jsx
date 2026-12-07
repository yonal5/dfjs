
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import api from "./api";

const AuthContext = createContext(null);
const tokenKey = "scout_token";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem(tokenKey)) {
      setLoading(false);
      return;
    }

    api.get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem(tokenKey);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const authenticate = async (endpoint, credentials) => {
    const { data } = await api.post(endpoint, credentials);

    localStorage.setItem(tokenKey, data.token);
    setUser(data.user);

    return data.user;
  };

  const register = (schoolName, email, password) =>
    authenticate("/auth/register", {
      schoolName,
      email,
      password
    });

  // School login only.
  const login = (email, password) =>
    authenticate("/auth/login", {
      email,
      password,
      loginMode: "school"
    });

  // Any administrator can use any department login page.
  const loginAdmin = (adminType, email, password) =>
    authenticate("/auth/login", {
      email,
      password,
      loginMode: "admin",
      requestedDepartment: adminType
    });

  const logout = () => {
    localStorage.removeItem(tokenKey);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        loginAdmin,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
