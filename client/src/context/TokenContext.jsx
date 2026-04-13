import { createContext, useContext, useState, useEffect } from "react";
import { useAdminApi } from "@/actions/adminApi";

const AdminTokenContext = createContext();

export const useAdminToken = () => {
    return useContext(AdminTokenContext);
};

export const AdminTokenProvider = ({ children }) => { 

    //const {checkAdminToken} = useAdminApi();
    const [adminToken, setAdminToken] = useState(() => {
        // Initialize from localStorage if available
        return localStorage.getItem('adminToken') || null;
    });
    const [shipFlickToken, setShipFlickToken] = useState(() => {
        return localStorage.getItem('shipFlickToken') || null;
    });
    const [shipFlickRefreshToken, setShipFlickRefreshToken] = useState(() => {
        return localStorage.getItem('shipFlickRefreshToken') || null;
    });
    // useEffect(()=>{
       
    //         const response = isAdminValid();
    //         console.log(response);
    //         if(!response.status){
    //             localStorage.removeItem('adminToken');
    //             setAdminToken(null);
    //         }
        
    // },[])

    // async function isAdminValid(){
    //     const response = await checkAdminToken();
    //     return response;
    // }

    // Update localStorage when token changes
    useEffect(() => {
        if (adminToken) {
            localStorage.setItem('adminToken', adminToken);
        } else {
            localStorage.removeItem('adminToken');
        }
    }, [adminToken]);

    return (
        <AdminTokenContext.Provider value={{ adminToken, setAdminToken,shipFlickToken,setShipFlickToken,shipFlickRefreshToken,setShipFlickRefreshToken }}>
            {children}
        </AdminTokenContext.Provider>
    );
}; 