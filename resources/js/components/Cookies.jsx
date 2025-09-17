import React from 'react';

export default function Cookies() {
  return (
    <div style={{ background: '#f8f9fa', minHeight: '100vh' }}>
      <section style={{ background: 'white', padding: '40px 20px', borderBottom: '1px solid #e9ecef' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#333', margin: 0 }}>Cookie Policy</h1>
          <p style={{ color: '#666', marginTop: '8px' }}>Last updated: {new Date().toLocaleDateString()}</p>
        </div>
      </section>

      <section style={{ padding: '30px 20px' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'grid', gap: '24px' }}>
          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>What are cookies?</h2>
            <p style={{ color: '#666' }}>Cookies are small text files stored on your device to help websites function and improve your experience.</p>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>How we use cookies</h2>
            <ul style={{ color: '#666', paddingLeft: '18px' }}>
              <li>Essential cookies: login sessions, security, and core features.</li>
              <li>Preference cookies: remember your settings.</li>
              <li>Analytics cookies: understand usage to improve the app.</li>
            </ul>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Managing cookies</h2>
            <p style={{ color: '#666' }}>You can control cookies through your browser settings. Disabling some cookies may affect functionality.</p>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Contact</h2>
            <p style={{ color: '#666' }}>Questions? Email us at <strong>ReStyle@gmail.com</strong>.</p>
          </div>
        </div>
      </section>
    </div>
  );
}





