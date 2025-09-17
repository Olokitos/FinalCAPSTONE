import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ManageWardrobeCTA() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const goToManage = () => {
    if (!user) return navigate('/login');
    navigate('/wardrobe');
  };

  const goToUpload = () => {
    if (!user) return navigate('/login');
    navigate('/wardrobe/add');
  };

  return (
    <section style={{ padding: '0 20px 30px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{
        background: 'linear-gradient(135deg, #20bf6b, #26de81)',
        padding: '24px',
        borderRadius: '8px',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.2)'
      }}>
        <div style={{
          position: 'absolute',
          top: '-20px',
          right: '-20px',
          fontSize: '60px',
          opacity: '0.2'
        }}>
          👗
        </div>
        <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px' }}>
          Manage your wardrobe
        </h3>
        <p style={{ fontSize: '14px', opacity: 0.9, marginBottom: '16px' }}>
          Organize your clothes, add new items, and keep everything in one place.
        </p>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={goToManage}
            style={{
              background: 'white',
              color: '#20bf6b',
              padding: '8px 16px',
              borderRadius: '4px',
              textDecoration: 'none',
              fontSize: '14px',
              fontWeight: 'bold',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            Manage Wardrobe {'>'}
          </button>
          <button
            onClick={goToUpload}
            style={{
              background: 'transparent',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '4px',
              textDecoration: 'none',
              fontSize: '14px',
              fontWeight: 'bold',
              border: '1px solid rgba(255,255,255,0.8)',
              cursor: 'pointer'
            }}
          >
            Upload Item
          </button>
        </div>
      </div>
    </section>
  );
}


