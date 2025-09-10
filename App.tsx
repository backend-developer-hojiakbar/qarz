import React, { useState } from 'react';
import { type User, type MyIdProfile } from './types';
import Login from './components/Login';
import MyIdFlow from './components/MyIdFlow';
import MainApp from './MainApp';
import { MOCK_USERS } from './mockData';
import { LanguageProvider } from './contexts/LanguageContext';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'login' | 'myIdFlow'>('login');
  const [myIdMode, setMyIdMode] = useState<'login' | 'register'>('register');
  const [users, setUsers] = useState<User[]>(MOCK_USERS);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };
  
  const handleRegister = (profile: MyIdProfile) => {
    const existingIds = users.map(u => u.id);
    let newId;
    do {
        newId = Math.floor(10000000 + Math.random() * 90000000);
    } while (existingIds.includes(newId));
      
    const randomPassword = Math.random().toString(36).slice(-8);

    const newUser: User = {
        id: newId,
        name: `${profile.common_data.first_name} ${profile.common_data.last_name}`,
        password: randomPassword,
        rating: 5.0,
        verified: true,
        passportVerified: true,
        addressVerified: !!profile.address.permanent_address,
        pinfl: profile.common_data.pinfl,
        passData: profile.doc_data.pass_data
    };
    setUsers(prevUsers => [...prevUsers, newUser]);
    setCurrentUser(newUser);
  };

  const handleMyIdLogin = (profile: MyIdProfile): User | null => {
    const user = users.find(u => u.pinfl === profile.common_data.pinfl);
    if (user) {
        setCurrentUser(user);
        return user;
    }
    return null;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('login');
  };
  
  const handleUpdatePassword = (password: string): boolean => {
    if (!currentUser) return false;
    
    const updatedUser = { ...currentUser, password };
    const updatedUsers = users.map(u => u.id === currentUser.id ? updatedUser : u);
    
    setUsers(updatedUsers);
    setCurrentUser(updatedUser);
    
    return true; 
  };


  let content;
  if (!currentUser) {
    if (view === 'login') {
      content = <Login 
        users={users} 
        onLogin={handleLogin} 
        onNavigateToRegister={() => {
            setMyIdMode('register');
            setView('myIdFlow');
        }} 
        onNavigateToMyIdLogin={() => {
            setMyIdMode('login');
            setView('myIdFlow');
        }}
      />;
    }
    
    if (view === 'myIdFlow') {
        content = <MyIdFlow
            mode={myIdMode}
            onRegisterSuccess={handleRegister}
            onLoginSuccess={handleMyIdLogin}
            onBack={() => setView('login')}
        />
    }
  } else {
    content = <MainApp user={currentUser} onLogout={handleLogout} allUsersProp={users} onUpdatePassword={handleUpdatePassword} />;
  }
  
  return (
    <LanguageProvider>
      {content}
    </LanguageProvider>
  );
}