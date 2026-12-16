import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import apiClient, { getErrorMessage } from "../../api/client";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Navbar from "../../components/navbar/Navbar";
import "./login.css";

const Login = () => {
  const [credentials, setCredentials] = useState({
    identifier: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  const { loading, error, dispatch } = useContext(AuthContext);
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const requestedFrom = location.state?.from;

  const handleChange = (e) => {
    setCredentials((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleClick = async (e) => {
    e.preventDefault();
    if (!credentials.identifier.trim() || !credentials.password) {
      dispatch({
        type: "LOGIN_FAILURE",
        payload: { message: "Please enter both email/username and password." },
      });
      return;
    }

    dispatch({ type: "LOGIN_START" });
    try {
      const res = await apiClient.post("/auth/login", {
        identifier: credentials.identifier.trim(),
        password: credentials.password,
      });
      const loggedInUser = res.data.data;
      dispatch({ type: "LOGIN_SUCCESS", payload: loggedInUser });
      showToast(`Welcome back, ${loggedInUser.username}!`, "success");
      const destination =
        requestedFrom || (loggedInUser.isAdmin ? "/admin" : "/");
      navigate(destination, { replace: true });
    } catch (err) {
      dispatch({
        type: "LOGIN_FAILURE",
        payload: { message: getErrorMessage(err, "Login failed.") },
      });
    }
  };

  return (
    <div className="authPage">
      <Navbar />
      <div className="login">
        <form className="lContainer" onSubmit={handleClick}>
          <div className="authHeader">
            <h1>Sign in to Sefar</h1>
            <p>
              Reserve rooms across Ethiopia, manage trips, or sign in with your
              system administrator account.
            </p>
          </div>

          <div className="authField">
            <label htmlFor="identifier">Email or Username</label>
            <input
              type="text"
              name="identifier"
              placeholder="yerosang463@gmail.com or username"
              id="identifier"
              value={credentials.identifier}
              onChange={handleChange}
              className="lInput"
              autoComplete="username"
              required
            />
          </div>

          <div className="authField">
            <label htmlFor="password">Password</label>
            <div className="passwordWrap">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                id="password"
                value={credentials.password}
                onChange={handleChange}
                className="lInput"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="passwordToggle"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
              </button>
            </div>
          </div>

          {error && <div className="authError">{error.message}</div>}

          <button type="submit" disabled={loading} className="lButton">
            {loading ? "Signing in..." : "Sign in"}
          </button>

          <p className="authFooterText">
            New to Sefar?{" "}
            <Link to="/register" state={{ from: requestedFrom || "/" }}>
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
