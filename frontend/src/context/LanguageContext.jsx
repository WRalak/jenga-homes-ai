import React, { createContext, useState, useContext, useEffect } from 'react';

const LanguageContext = createContext({});

export const useLanguage = () => useContext(LanguageContext);

const translations = {
  en: {
    // Navigation
    'home': 'Home',
    'properties': 'Properties',
    'agents': 'Agents',
    'dashboard': 'Dashboard',
    'login': 'Login',
    'register': 'Register',
    'logout': 'Logout',
    
    // Property
    'search.properties': 'Search Properties',
    'filter': 'Filter',
    'sort': 'Sort',
    'price': 'Price',
    'location': 'Location',
    'type': 'Type',
    'bedrooms': 'Bedrooms',
    'bathrooms': 'Bathrooms',
    'amenities': 'Amenities',
    'view.details': 'View Details',
    'contact.agent': 'Contact Agent',
    'similar.properties': 'Similar Properties',
    
    // Forms
    'submit': 'Submit',
    'cancel': 'Cancel',
    'save': 'Save',
    'delete': 'Delete',
    'edit': 'Edit',
    'upload': 'Upload',
    
    // Auth
    'email': 'Email',
    'password': 'Password',
    'confirm.password': 'Confirm Password',
    'name': 'Name',
    'phone': 'Phone',
    'country': 'Country',
    
    // Messages
    'success': 'Success',
    'error': 'Error',
    'loading': 'Loading...',
    'no.data': 'No data found',
  },
  sw: {
    // Navigation
    'home': 'Nyumbani',
    'properties': 'Mali',
    'agents': 'Wakala',
    'dashboard': 'Dashibodi',
    'login': 'Ingia',
    'register': 'Jisajili',
    'logout': 'Toka',
    
    // Property
    'search.properties': 'Tafuta Mali',
    'filter': 'Chuja',
    'sort': 'Panga',
    'price': 'Bei',
    'location': 'Mahali',
    'type': 'Aina',
    'bedrooms': 'Vyumba vya kulala',
    'bathrooms': 'Bafu',
    'amenities': 'Vifaa',
    'view.details': 'Angalia Maelezo',
    'contact.agent': 'Wasiliana na Wakala',
    'similar.properties': 'Mali Sawa',
    
    // Forms
    'submit': 'Wasilisha',
    'cancel': 'Ghairi',
    'save': 'Hifadhi',
    'delete': 'Futa',
    'edit': 'Hariri',
    'upload': 'Pakia',
    
    // Auth
    'email': 'Barua Pepe',
    'password': 'Nenosiri',
    'confirm.password': 'Thibitisha Nenosiri',
    'name': 'Jina',
    'phone': 'Simu',
    'country': 'Nchi',
    
    // Messages
    'success': 'Imefanikiwa',
    'error': 'Hitilafu',
    'loading': 'Inapakia...',
    'no.data': 'Hakuna data iliyopatikana',
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(
    localStorage.getItem('language') || 'en'
  );

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const t = (key) => {
    return translations[language]?.[key] || key;
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'sw' : 'en');
  };

  const value = {
    language,
    t,
    toggleLanguage,
    setLanguage
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};