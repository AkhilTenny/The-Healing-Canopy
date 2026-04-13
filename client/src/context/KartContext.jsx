import React, { createContext, useContext, useState, useEffect } from 'react';
import APP_CONSTANTS from '@/contants';

const KartContext = createContext();

export const useKartContext = () => {
    return useContext(KartContext);
};

export const KartContextProvider = ({ children }) => {
    const [kart, setKart] = useState(() => {
        const savedKart = localStorage.getItem('kart');
        return savedKart ? JSON.parse(savedKart) : [];
    });
    const [totalPrice, setTotalPrice] = useState(0);
    const [itemsPrice, setItemsPrice] = useState(0);
    const [totalQuantity, setTotalQuantity] = useState(0);

    useEffect(() => {
        // Save kart to localStorage whenever it changes
        localStorage.setItem('kart', JSON.stringify(kart));
        
        // Calculate totals
        const newItemsPrice = kart.reduce((total, item) => total + (item.sellingPrice * item.quantity), 0);
        setItemsPrice(newItemsPrice);
        const newTotalPrice = newItemsPrice
        //calculate delivery charger
        if(newTotalPrice > APP_CONSTANTS.FREE_DELIVERY_MINIMUM){
            setTotalPrice(newTotalPrice);
        }else{
            setTotalPrice(newTotalPrice + APP_CONSTANTS.DELIVERY_CHARGE);
        }
        const newTotalQuantity = kart.reduce((total, item) => total + item.quantity, 0);
        
        setTotalQuantity(newTotalQuantity);
    }, [kart]);

    const addToKart = (product, quantity = 1) => {
        setKart(prevKart => {
            const existingItem = prevKart.find(item => item.productId === product.productId);
            
            if (existingItem) {
                return prevKart.map(item =>
                    item.productId === product.productId
                        ? { ...item, quantity: item.quantity + quantity }
                        : item
                );
            }
            
            return [...prevKart, { ...product, quantity }];
        });
    };


    const removeFromKart = (productId) => {
        setKart(prevKart => prevKart.filter(item => item.productId !== productId));
    };

    const updateQuantity = (productId, quantity) => {
        if (quantity < 1) return;
        
        setKart(prevKart =>
            prevKart.map(item =>
                item.productId === productId
                    ? { ...item, quantity }
                    : item
            )
        );
    };

    const clearKart = () => {
        setKart([]);
    };

    return (
        <KartContext.Provider value={{
            kart,
            totalPrice,
            totalQuantity,
            itemsPrice,
            addToKart,
            removeFromKart,
            updateQuantity,
            clearKart,
        }}>
            {children}
        </KartContext.Provider>
    );
};

