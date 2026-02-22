import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../services/authService";
import "./Register.css";

const Register = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errMsg, setErrMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrMsg("");

    try {
      await register(name, email, password);
      navigate("/login");
    } catch (err) {
      console.log(err);
      setErrMsg(err?.response?.data?.message || "Registration Failed");
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <h2 className="register-title">Create Account</h2>

        {errMsg && <p className="register-error">{errMsg}</p>}

        <form onSubmit={handleSubmit} className="register-form">
          <div className="register-field">
            <label className="register-label" htmlFor="name">
              Name
            </label>
            <input
              id="name"
              className="register-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              autoComplete="name"
              required
            />
          </div>

          <div className="register-field">
            <label className="register-label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              className="register-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              autoComplete="email"
              required
            />
          </div>

          <div className="register-field">
            <label className="register-label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              className="register-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              autoComplete="new-password"
              required
              minLength={6}
            />
          </div>

          <button type="submit" className="register-button">
            Create Account
          </button>

          <p className="register-footer">
            Already have an account?{" "}
            <Link className="register-link" to="/login">
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
