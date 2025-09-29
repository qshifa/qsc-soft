import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { User, UserRole } from '../types';
import { api, setAuthToken } from '../lib/api';

interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (token: string, user: User) => void; // Updated login signature
    logout: () => void;
    isAuthenticated: boolean;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
    const [isLoading, setIsLoading] = useState<boolean>(true);

    useEffect(() => {
        const loadUser = async () => {
            console.log('AuthContext: loadUser triggered. Current token:', token);
            if (token) {
                setAuthToken(token);
                try {
                    console.log('AuthContext: Attempting to fetch user details from /auth/me...');
                    const fetchedUser: User = await api.get('/auth/me'); // Assuming an endpoint like /auth/me
                    setUser(fetchedUser);
                    console.log('AuthContext: User fetched successfully:', fetchedUser);
                } catch (error) {
                    console.error('AuthContext: Failed to load user from token (likely invalid/expired). Logging out.', error);
                    localStorage.removeItem('token');
                    setToken(null);
                    setAuthToken(null);
                    setUser(null); // Ensure user is also cleared on error
                }
            } else {
                console.log('AuthContext: No token found in localStorage.');
            }
            setIsLoading(false);
            console.log('AuthContext: isLoading set to false.');
        };
        loadUser();
    }, [token]);

    // Updated login function to accept token and user directly
    const login = (newToken: string, userData: User) => {
        localStorage.setItem('token', newToken);
        setToken(newToken);
        setAuthToken(newToken);
        setUser(userData);
        setIsLoading(false); // Ensure loading is set to false after login
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setAuthToken(null);
        setUser(null);
        setIsLoading(false); // Ensure loading is set to false after logout
    };

    const isAuthenticated = !!user && !!token;

    return (
        <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
