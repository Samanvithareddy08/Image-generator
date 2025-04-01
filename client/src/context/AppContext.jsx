import axios from "axios";
import { useEffect, createContext, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";  

export const AppContext = createContext();

const AppContextProvider = ({ children }) => { 
    const [user, setUser] = useState(null);
    const [showLogin, setShowLogin] = useState(false);
    const [token, setToken] = useState(localStorage.getItem('token') || ""); 
    const [credit, setCredit] = useState(0); 
    const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
    const navigate = useNavigate();  

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        if (storedToken && storedToken !== token) {
            setToken(storedToken);
        }
    }, []);

    useEffect(() => {
        if (token) {
            loadCreditsData();
        }
    }, [token]); 

    const loadCreditsData = async () => {
        if (!token) return; 
        try {
            console.log("Fetching credits..."); 
            const response = await axios.get(`${backendUrl}/api/user/credits`, {
                headers: { Authorization: `Bearer ${token}`} 
            });

            console.log("API Response:", response.data); 
            const { success, credits, user } = response.data; 

            if (success) { 
                setCredit(credits);
                setUser(user);
            } else {
                throw new Error("Failed to fetch credits");
            }
        } catch (error) {
            console.error("Error loading credits:", error);
            toast.error("Failed to load credits");
        }
    };

    const generateImage = async (prompt) => {
        try {
            const { data } = await axios.post(`${backendUrl}/api/image/generate-image`, 
                { prompt }, 
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (data.success) {
                loadCreditsData();
                return data.resultImage;
            } else {
                toast.error(data.message);
                loadCreditsData();

                if (data.creditBalance === 0) {
                    navigate('/buy');  
                }
            }
        } catch (error) {
            console.error("Error generating image:", error);
            toast.error("Image generation failed");
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        setToken("");
        setUser(null);
        setCredit(0);
        navigate("/login");  
    };

    const value = {
        user, setUser, showLogin, setShowLogin, backendUrl, token, setToken, credit, setCredit, loadCreditsData, logout, generateImage, navigate
    };

    return (
        <AppContext.Provider value={value}>
            {children} 
        </AppContext.Provider>
    );
};

export default AppContextProvider;
