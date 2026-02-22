import { useContext } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "./Header.css";

const Header = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  return (
    <div className="header">
  {/* LEFT */}
  <div className="headerLeft">
    <h3
      className="headerTitle"
      onClick={() => navigate("/dashboard")}
    >
      🐞 Bug Tracker
    </h3>
  </div>

  {/* CENTER NAV */}
  <nav className="navLinks">
    <NavLink to="/dashboard" className="navLink">
      Dashboard
    </NavLink>

    <NavLink to="/bugs" className="navLink">
      Bugs
    </NavLink>
  </nav>

  {/* RIGHT */}
  <div className="headerRight">
    <span className="headerUser">
      {user?.name} ({user?.role})
    </span>

    <button
      className="btn btnDanger"
      onClick={() => {
        logout();
        navigate("/login");
      }}
    >
      Logout
    </button>
  </div>
</div>

  );
};

export default Header;
