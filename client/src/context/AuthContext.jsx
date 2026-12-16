import { createContext, useCallback, useEffect, useReducer } from "react";
import apiClient from "../api/client";

const INITIAL_STATE = {
  user: null,
  loading: true,
  error: null,
};

export const AuthContext = createContext(INITIAL_STATE);

const AuthReducer = (state, action) => {
  switch (action.type) {
    case "LOGIN_START":
      return {
        user: null,
        loading: true,
        error: null,
      };
    case "LOGIN_SUCCESS":
      return {
        user: action.payload,
        loading: false,
        error: null,
      };
    case "LOGIN_FAILURE":
      return {
        user: null,
        loading: false,
        error: action.payload,
      };
    case "SESSION_CHECK_COMPLETE":
      return {
        user: action.payload,
        loading: false,
        error: null,
      };
    case "LOGOUT":
      return {
        user: null,
        loading: false,
        error: null,
      };
    default:
      return state;
  }
};

export const AuthContextProvider = ({ children }) => {
  const [state, dispatch] = useReducer(AuthReducer, INITIAL_STATE);

  useEffect(() => {
    let active = true;
    apiClient
      .get("/auth/me")
      .then((res) => {
        if (active && res.data?.data) {
          dispatch({ type: "SESSION_CHECK_COMPLETE", payload: res.data.data });
        }
      })
      .catch(() => {
        if (active) dispatch({ type: "SESSION_CHECK_COMPLETE", payload: null });
      });
    return () => {
      active = false;
    };
    // The server's HttpOnly cookie is the sole source of authentication state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiClient.post("/auth/logout");
    } catch {
      // Clear local session regardless
    } finally {
      dispatch({ type: "LOGOUT" });
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        isAdmin: Boolean(state.user?.isAdmin),
        loading: state.loading,
        error: state.error,
        dispatch,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
