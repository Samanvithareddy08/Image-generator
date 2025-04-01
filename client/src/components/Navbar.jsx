import React, { useContext } from 'react';
import { assets } from '../assets/assets';
import { Link, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';

function Navbar() {
    const navigate = useNavigate();
    const { user, setShowLogin, logout, credit } = useContext(AppContext); // ✅ Fix: Remove unused `setUser`

    return (
        <div className="flex justify-between items-center p-4">
            {/* Logo */}
            <Link to='/'>
                <img src={assets.logo} alt="Logo" className='w-28 sm:w-32 lg:w-40' />
            </Link>

            {/* User Auth Section */}
            <div>
                {user ? (
                    <div className='flex items-center gap-2 sm:gap-3'>
                        <button onClick={() => navigate('/buy')} className='flex items-center gap-2 bg-blue-100 px-4 sm:px-6 py-1.5 sm:py-3 rounded-full hover:scale-105 transition-all duration-700'>
                            <img className='w-5' src={assets.credit_star} alt="Credits" />
                            <p className='text-xs sm:text-sm font-medium text-gray-600'>Credits left: {credit}</p>
                        </button>
                        <p className='text-gray-600 max-sm:hidden pl-4'>Hi, {user.name || "User"}</p>
                        <div className='relative group'>
                            <img src={assets.profile_icon} className='w-10 drop-shadow' alt="Profile" />
                            <div className='absolute hidden group-hover:block top-0 right-0 z-10 text-black rounded pt-12'>
                                <ul className='list-none m-0 p-2 bg-white rounded-md border text-sm'>
                                    <li onClick={logout} className='py-1 px-2 cursor-pointer pr-10'>Logout</li>   
                                </ul>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex gap-4">
                        <p className='cursor-pointer' onClick={() => navigate('/buy')}>Pricing</p>
                        <button className="bg-blue-500 text-white px-4 py-2 rounded" onClick={() => setShowLogin(true)}>Login</button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Navbar;