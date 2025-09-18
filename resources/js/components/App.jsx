import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from '../context/AuthContext';
import Layout from './Layout/Layout';
import HomePage from './Home/HomePage';
import AuthenticatedHomePage from './Home/AuthenticatedHomePage';
import Login from './Login';
import Register from './Register';
import WardrobePage from './Wardrobe/WardrobePage';
import AddWardrobeItem from './Wardrobe/AddWardrobeItem';
import EditWardrobeItem from './Wardrobe/EditWardrobeItem';
import Contact from './Contact';
import Privacy from './Privacy';
import Terms from './Terms';
import Cookies from './Cookies';
import Accessibility from './Accessibility';
import UserPreferences from './UserPreferences';
import UserSettings from './UserSettings';
import BrowseLocal from './Marketplace/BrowseLocal';
import MarketplaceDebug from './Debug/MarketplaceDebug';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
        color: '#666'
      }}>
        Loading...
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={
        <Layout>
          {user ? <AuthenticatedHomePage /> : <HomePage />}
        </Layout>
      } />
      <Route path="/contact" element={
        <Layout>
          <Contact />
        </Layout>
      } />
      <Route path="/sell" element={
        <Layout>
          <AddWardrobeItem />
        </Layout>
      } />
      <Route path="/privacy" element={
        <Layout>
          <Privacy />
        </Layout>
      } />
      <Route path="/terms" element={
        <Layout>
          <Terms />
        </Layout>
      } />
      <Route path="/cookies" element={
        <Layout>
          <Cookies />
        </Layout>
      } />
          <Route path="/accessibility" element={
            <Layout>
              <Accessibility />
            </Layout>
          } />
          <Route path="/preferences" element={
            <Layout>
              <UserPreferences />
            </Layout>
          } />
          <Route path="/settings" element={
            <Layout>
              <UserSettings />
            </Layout>
          } />
          <Route path="/browse" element={
            <Layout>
              <BrowseLocal />
            </Layout>
          } />
          <Route path="/debug" element={
            <Layout>
              <MarketplaceDebug />
            </Layout>
          } />
                   <Route path="/login" element={<Login />} />
             <Route path="/register" element={<Register />} />
                           <Route path="/wardrobe" element={<WardrobePage />} />
              <Route path="/wardrobe/add" element={<AddWardrobeItem />} />
              <Route path="/wardrobe/edit/:id" element={<EditWardrobeItem />} />
    </Routes>
  );
}

export default function App() {
  // Smooth-scroll for hash (#about) when landing on homepage or navigating within app
  useEffect(() => {
    const scrollToHash = () => {
      if (window.location.hash) {
        const id = window.location.hash.replace('#', '');
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    };

    // On initial load
    scrollToHash();

    // On hash changes
    window.addEventListener('hashchange', scrollToHash);
    return () => window.removeEventListener('hashchange', scrollToHash);
  }, []);

  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
} 