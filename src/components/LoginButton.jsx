"use client";

import { signIn } from "next-auth/react";

const LoginButton = () => {
    return (
        <button 
            onClick={() => signIn()} 
            className="btn">
            Sign in
        </button>
    );
};

export default LoginButton;