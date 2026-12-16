import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import apiClient, { getErrorMessage } from "../../api/client";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Navbar from "../../components/navbar/Navbar";
import "../login/login.css";
import "./register.css";

const Register = () => {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    country: "Ethiopia",
    city: "Addis Ababa",
    phone: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const { dispatch } = useContext(AuthContext);
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from || "/";

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!form.username.trim() || !form.email.trim() || form.password.length < 8) {
      setErrorMsg(
        "Username, valid email, and a password of at least 8 characters are required."
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiClient.post("/auth/register", {
        ...form,
        username: form.username.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        country: form.country.trim(),
      });
      dispatch({ type: "LOGIN_SUCCESS", payload: response.data.data });
      showToast("Account created! Welcome to Sefar.", "success");
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setErrorMsg(getErrorMessage(err, "Registration failed."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="authPage">
      <Navbar />
      <div className="login">
        <form className="lContainer registerContainer" onSubmit={handleSubmit}>
          <div className="authHeader">
            <h1>Join Sefar</h1>
            <p>
              Book rooms across Ethiopia and manage your stays in one place.
            </p>
          </div>

          <div className="registerGrid">
            <div className="authField">
              <label htmlFor="username">Username *</label>
              <input
                id="username"
                name="username"
                type="text"
                placeholder="abebe_kebede"
                value={form.username}
                onChange={handleChange}
                className="lInput"
                minLength={3}
                maxLength={30}
                pattern="[A-Za-z0-9_]+"
                autoComplete="username"
                required
              />
            </div>

            <div className="authField">
              <label htmlFor="email">Email *</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="abebe@ethiostay.et"
                value={form.email}
                onChange={handleChange}
                className="lInput"
                autoComplete="email"
                required
              />
            </div>

            <div className="authField">
              <label htmlFor="password">Password (min 8 chars) *</label>
              <div className="passwordWrap">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••"
                  value={form.password}
                  onChange={handleChange}
                  className="lInput"
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  required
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

            <div className="authField">
              <label htmlFor="phone">Phone</label>
              <input
                id="phone"
                name="phone"
                type="text"
                placeholder="+251 91 123 4567"
                value={form.phone}
                onChange={handleChange}
                className="lInput"
                autoComplete="tel"
              />
            </div>

            <div className="authField">
              <label htmlFor="city">City</label>
              <input
                id="city"
                name="city"
                type="text"
                placeholder="Addis Ababa"
                value={form.city}
                onChange={handleChange}
                className="lInput"
                autoComplete="address-level2"
              />
            </div>

            <div className="authField">
              <label htmlFor="country">Country</label>
              <input
                id="country"
                name="country"
                type="text"
                placeholder="Ethiopia"
                value={form.country}
                onChange={handleChange}
                className="lInput"
                autoComplete="country-name"
              />
            </div>
          </div>

          {errorMsg && <div className="authError">{errorMsg}</div>}

          <button type="submit" disabled={submitting} className="lButton">
            {submitting ? "Creating account..." : "Create Account"}
          </button>

          <p className="authFooterText">
            Already have an account?{" "}
            <Link to="/login" state={{ from: redirectPath }}>
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
