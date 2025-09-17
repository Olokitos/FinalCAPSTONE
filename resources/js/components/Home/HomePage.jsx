import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import PromotionalBar from './PromotionalBar';
import Banner from './Banner';
import CategoryGrid from './CategoryGrid';
import AboutUs from './AboutUs';
import ManageWardrobeCTA from './ManageWardrobeCTA';

export default function HomePage() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash === '#about') {
      // Delay to ensure section is in DOM and laid out
      setTimeout(() => {
        const el = document.getElementById('about');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 0);
    }
  }, [location]);

  return (
    <div style={{ background: '#f8f9fa', minHeight: '100vh' }}>
      <PromotionalBar />
      <Banner />
      <CategoryGrid />
      <ManageWardrobeCTA />
      <AboutUs />
    </div>
  );
} 