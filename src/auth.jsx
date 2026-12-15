
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef
} from "react";

import api from "./api";

// ========================================
// AUTHENTICATION CONFIGURATION
// ========================================

const AuthContext = createContext(null);

const tokenKey = "scout_token";
const sessionKey = "scout_offline_session";

const OFFLINE_LIMIT = 8 * 60 * 60 * 1000;

const DEFAULT_AVATAR = "/school-logo.png";

// ========================================
// ACCOUNT AVATAR CONFIGURATION
// ========================================

function normalizeUser(user) {
  if (!user) return null;

  const avatarUrl =
    typeof user.avatarUrl === "string"
      ? user.avatarUrl.trim()
      : "";

  const validAvatar =
    /^\/[A-Za-z0-9_-]+\.(png|jpe?g|webp|gif|svg)$/i
      .test(avatarUrl);

  return {
    ...user,

    avatarUrl: validAvatar
      ? avatarUrl
      : DEFAULT_AVATAR
  };
}

// ========================================
// READ TOKEN EXPIRATION
// ========================================

function tokenExpiration(token) {
  try {
    const payload = token.split(".")[1];

    const decoded = JSON.parse(
      atob(
        payload
          .replace(/-/g, "+")
          .replace(/_/g, "/")
      )
    );

    return Number(decoded.exp) * 1000 || 0;

  } catch {
    return 0;
  }
}

// ========================================
// SAVE PREVIOUSLY VERIFIED SESSION
// ========================================

function saveSession(user, token) {
  const expiresAt = tokenExpiration(token);

  const verifiedUser = normalizeUser(user);

  localStorage.setItem(
    sessionKey,
    JSON.stringify({
      token,
      verifiedAt: Date.now(),
      expiresAt,

      user: {
        _id: verifiedUser._id,
        id: verifiedUser.id,
        name: verifiedUser.name,
        role: verifiedUser.role,
        adminType: verifiedUser.adminType,

        // CUSTOM OR DEFAULT ACCOUNT AVATAR

        avatarUrl: verifiedUser.avatarUrl
      }
    })
  );
}

// ========================================
// READ OFFLINE SESSION
// ========================================

function readSession(token) {
  try {
    const session = JSON.parse(
      localStorage.getItem(sessionKey) || "null"
    );

    if (!session || session.token !== token) {
      return null;
    }

    if (
      !session.expiresAt ||
      Date.now() >= session.expiresAt
    ) {
      return null;
    }

    if (
      Date.now() - session.verifiedAt >
      OFFLINE_LIMIT
    ) {
      return null;
    }

    return normalizeUser(session.user);

  } catch {
    return null;
  }
}

// ========================================
// AUTHENTICATION PROVIDER
// ========================================

export function AuthProvider({ children }) {

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const [offlineSession, setOfflineSession] =
    useState(false);

  const generation = useRef(0);

  // ========================================
  // VERIFY SESSION
  // ========================================

  useEffect(() => {
    let active = true;

    const verifySession = async () => {

      const token =
        localStorage.getItem(tokenKey);

      const current = ++generation.current;

      const valid = () =>
        active &&
        current === generation.current &&
        localStorage.getItem(tokenKey) === token;

      // NO ACTIVE SESSION

      if (!token) {
        setUser(null);
        setOfflineSession(false);
        setLoading(false);
        return;
      }

      try {

        const { data } = await api.get(
          "/auth/me",
          {
            timeout: 12000
          }
        );

        if (!valid()) return;

        // APPLY DEFAULT OR CUSTOM AVATAR

        const verifiedUser =
          normalizeUser(data.user);

        // SAVE VERIFIED USER

        saveSession(
          verifiedUser,
          token
        );

        setUser(verifiedUser);
        setOfflineSession(false);

      } catch (error) {

        if (!valid()) return;

        const status =
          error.response?.status;

        // ========================================
        // INVALID OR REVOKED SESSION
        // ========================================

        if (status === 401 || status === 403) {

          localStorage.removeItem(tokenKey);
          localStorage.removeItem(sessionKey);

          setUser(null);
          setOfflineSession(false);

        } else if (
          !error.response ||
          status >= 500
        ) {

          // ========================================
          // TEMPORARY NETWORK OR SERVER FAILURE
          // ========================================

          const cachedUser =
            readSession(token);

          setUser(cachedUser);

          setOfflineSession(
            Boolean(cachedUser)
          );

        } else {

          setUser(null);
          setOfflineSession(false);

        }

      } finally {

        if (
          active &&
          current === generation.current
        ) {
          setLoading(false);
        }

      }
    };

    verifySession();

    // VERIFY WHEN CONNECTION RETURNS

    window.addEventListener(
      "online",
      verifySession
    );

    // VERIFY WHEN WINDOW RECEIVES FOCUS

    window.addEventListener(
      "focus",
      verifySession
    );

    // PERIODIC SESSION VERIFICATION

    const timer = setInterval(() => {

      const token =
        localStorage.getItem(tokenKey);

      if (!token || !readSession(token)) {
        verifySession();
      }

    }, 60000);

    // CLEANUP

    return () => {

      active = false;

      clearInterval(timer);

      window.removeEventListener(
        "online",
        verifySession
      );

      window.removeEventListener(
        "focus",
        verifySession
      );

    };

  }, []);

  // ========================================
  // AUTHENTICATE ONLINE
  // ========================================

  const authenticate = async (
    endpoint,
    credentials
  ) => {

    if (!navigator.onLine) {
      throw new Error(
        "Internet connection is required to sign in."
      );
    }

    const { data } = await api.post(
      endpoint,
      credentials
    );

    generation.current++;

    const authenticatedUser =
      normalizeUser(data.user);

    localStorage.setItem(
      tokenKey,
      data.token
    );

    // SAVE USER INCLUDING ACCOUNT AVATAR

    saveSession(
      authenticatedUser,
      data.token
    );

    setUser(authenticatedUser);
    setOfflineSession(false);
    setLoading(false);

    return authenticatedUser;
  };

  // ========================================
  // SCHOOL REGISTRATION
  // ========================================

  const register = (
    schoolName,
    email,
    password
  ) =>
    authenticate("/auth/register", {
      schoolName,
      email,
      password
    });

  // ========================================
  // SCHOOL LOGIN
  // ========================================

  const login = (
    email,
    password
  ) =>
    authenticate("/auth/login", {
      email,
      password,
      loginMode: "school"
    });

  // ========================================
  // ADMINISTRATOR LOGIN
  // ========================================

  const loginAdmin = (
    adminType,
    email,
    password
  ) =>
    authenticate("/auth/login", {
      email,
      password,
      loginMode: "admin",
      requestedDepartment: adminType
    });

  // ========================================
  // LOGOUT
  // ========================================

  const logout = () => {

    generation.current++;

    localStorage.removeItem(tokenKey);

    localStorage.removeItem(sessionKey);

    setUser(null);
    setOfflineSession(false);
    setLoading(false);

  };

  // ========================================
  // AUTHENTICATION CONTEXT
  // ========================================

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        offlineSession,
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

// ========================================
// AUTHENTICATION HOOK
// ========================================

export function useAuth() {

  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within an AuthProvider"
    );
  }

  return context;
}
