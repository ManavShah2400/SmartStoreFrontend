import React from "react";
import { Images } from "../Assest/images";
import "../Login/Login.css";

// Split-screen frame shared by sign-in, sign-up and password pages.
function AuthLayout({ title, subtitle, children }) {
    return (
        <div className="auth-page">
            <aside className="auth-hero">
                <div className="auth-brand">
                    <div className="brand-mark">S</div>
                    <span>SmartStore</span>
                </div>
                <div className="auth-hero-copy">
                    <h2>Run your whole store from one place.</h2>
                    <p>Inventory, staff schedules, tasks, sales and expenses, all in a single dashboard built for small shops.</p>
                </div>
                <img src={Images.loginImage} alt="" className="auth-hero-image" />
            </aside>
            <main className="auth-panel">
                <div className="auth-card">
                    <div className="auth-heading">
                        <h1>{title}</h1>
                        {subtitle ? <p>{subtitle}</p> : null}
                    </div>
                    {children}
                </div>
            </main>
        </div>
    );
}

export default AuthLayout;
