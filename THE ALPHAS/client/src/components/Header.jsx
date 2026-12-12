import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, User, LogOut, LogIn, Shield } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import './Header.css';

const Header = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <header className="header">
            <div className="container header-content">
                <Link to={user ? "/dashboard" : "/"} className="brand">
                    <span className="brand-icon">🌱</span>
                    <span className="brand-text">AGRO INTELLIGENCE HUB</span>
                </Link>

                <div className="header-actions">
                    {user ? (
                        <>
                            {user.role === 'admin' && (
                                <Link to="/admin" className="icon-btn" aria-label="Admin Panel" title="Admin Panel" style={{marginRight: '10px'}}>
                                    <Shield size={24} color="var(--accent)" />
                                </Link>
                            )}
                            <span className="user-greeting" style={{marginRight: '15px', fontWeight: 'bold', color: 'var(--text-main)'}}>
                                Hi, {user.name || user.email.split('@')[0]}
                            </span>
                            <button className="icon-btn" aria-label="Logout" onClick={handleLogout} title="Logout">
                                <LogOut size={24} color="var(--primary)" />
                            </button>
                        </>
                    ) : (
                        <Link to="/login" className="icon-btn" aria-label="Login" title="Login">
                            <LogIn size={24} color="var(--primary)" />
                        </Link>
                    )}
                    <button className="icon-btn mobile-only" aria-label="Menu">
                        <Menu size={24} />
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
