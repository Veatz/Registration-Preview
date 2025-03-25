import { NavLink } from 'react-router-dom';
import logo from '../images/EPAHP LOGO.png'; // Adjust path as needed

const NavBar = () => {
  return (
    <header>
      <div className="container">
        {/* Logo (Links to Home) */}
        <NavLink to="/" className="logo-link">
          <img src={logo} alt="Logo" className="logo-img" />
        </NavLink>

        {/* Title (Not a Link) */}
        <h1>EPAHP E-Registration Form</h1>

        {/* Navigation Links */}
        <nav className="nav-links">
          <NavLink to="/register" className="nav-link">Registration</NavLink>
          <NavLink to="/" className="nav-link">Home</NavLink>
        </nav>
      </div>
    </header>
  );
};

export default NavBar;
