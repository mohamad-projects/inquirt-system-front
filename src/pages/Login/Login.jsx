import React, { useState } from 'react';
import api from '../../api/api'; 
import { useNavigate } from 'react-router-dom';
import './Login.scss';

import sanaImage from '../../assets/logo.png'; 

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    
    const [showErrorModal, setShowErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const navigate = useNavigate();

const handleSubmit = async (e) => {
    e.preventDefault();
    try {
        const res = await api.post('/login', { email, password });
        
        // 1. تخزين التوكن
        localStorage.setItem('token', res.data.token);
        
        // 2. تخزين بيانات المستخدم كاملة (للحاجة مستقبلاً)
        localStorage.setItem('user', JSON.stringify(res.data.user));

        // 3. التعديل الجوهري: تخزين قيمة is_hr بشكل منفصل عشان الداشبورد يلقطها فوراً
        // اتأكد إن الباك آند عم يبعت res.data.user.is_hr
        localStorage.setItem('is_hr', res.data.user.is_hr); 
localStorage.setItem('department_id', res.data.user.department_id);
        navigate('/dashboard');
        
    } catch (err) {
        setErrorMessage("Access Denied: Please check your email and password.");
        setShowErrorModal(true);
    }
};
    return (
        <div className="login-page">
            {showErrorModal && (
                <div className="modal-overlay">
                    <div className="error-modal">
                        <div className="modal-icon">⚠️</div>
                        <h3>Login Failed</h3>
                        <p>{errorMessage}</p>
                        <button onClick={() => setShowErrorModal(false)}>Try Again</button>
                    </div>
                </div>
            )}

            <div className="login-container">
                <div className="login-visual-section">
                    <img src={sanaImage} alt="SANA Advertising" className="full-image" />
                </div>

                <div className="login-form-section">
                    <div className="form-wrapper">
                        <p className="subtitle">Welcome To Inquiry System </p>
                        
                        <form onSubmit={handleSubmit}>
                            <div className="input-group">
                                <label>Email Address</label>
                                <div className="input-wrapper">
                                    <input 
                                        type="email" 
                                        value={email} 
                                        onChange={(e) => setEmail(e.target.value)} 
                                        placeholder="Enter your email" 
                                        required 
                                    />
                                </div>
                            </div>

                            <div className="input-group">
                                <label>Password</label>
                                <div className="input-wrapper">
                                    <input 
                                        type={showPassword ? "text" : "password"} 
                                        value={password} 
                                        onChange={(e) => setPassword(e.target.value)} 
                                        placeholder="Enter your password" 
                                        required 
                                    />
                                    <span 
                                        className="password-toggle" 
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? "👁️" : "👁️‍🗨️"}
                                    </span>
                                </div>
                            </div>

                            <button type="submit" className="login-btn">Login</button>
                        </form>

                       
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;