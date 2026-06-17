import Link from 'next/link';
import React from 'react';

const Navbar = () => {
    return (
        <nav className="flex justify-center items-center gap-10 py-5 bg-slate-900 text-white shadow-md">
            <Link href={"/"} className="hover:text-sky-400 transition-colors font-medium">Home</Link>
            <Link href={"/public"} className="hover:text-sky-400 transition-colors font-medium">Public</Link>
            <Link href={"/private"} className="hover:text-sky-400 transition-colors font-medium">Private</Link>
            <Link href={"/admin"} className="hover:text-sky-400 transition-colors font-medium">Admin</Link>
        </nav>
    );
};

export default Navbar;