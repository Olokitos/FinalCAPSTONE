import React from 'react';

export default function Privacy() {
  return (
    <div style={{ background: '#f8f9fa', minHeight: '100vh' }}>
      <section style={{ background: 'white', padding: '40px 20px', borderBottom: '1px solid #e9ecef' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#333', margin: 0 }}>Privacy Policy</h1>
          <p style={{ color: '#666', marginTop: '8px' }}>Last updated: {new Date().toLocaleDateString()}</p>
        </div>
      </section>

      <section style={{ padding: '30px 20px' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'grid', gap: '24px' }}>
          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Who we are</h2>
            <p style={{ color: '#666' }}>Restyle is a student-built platform from the University of Lapu-Lapu and Mandaue City focused on sustainable fashion and wardrobe management.</p>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Information we collect</h2>
            <ul style={{ color: '#666', paddingLeft: '18px' }}>
              <li>Account details (name, email, password). Passwords are hashed.</li>
              <li>Wardrobe item data you upload (including images, categories, tags).</li>
              <li>Usage data for improving the app (pages visited, basic device info).</li>
            </ul>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>How we use your information</h2>
            <ul style={{ color: '#666', paddingLeft: '18px' }}>
              <li>To provide and improve core features like login and wardrobe management.</li>
              <li>To communicate important updates and respond to support requests.</li>
              <li>To maintain security and prevent fraud or misuse.</li>
            </ul>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Sharing and third parties</h2>
            <p style={{ color: '#666' }}>We do not sell your personal information. We may use trusted service providers (e.g., email delivery, file storage) bound by confidentiality agreements and data protection obligations.</p>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Data retention</h2>
            <p style={{ color: '#666' }}>We retain data for as long as necessary to provide the service or as required by law. You can request deletion of your account data.</p>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Your rights</h2>
            <ul style={{ color: '#666', paddingLeft: '18px' }}>
              <li>Access, update, or delete your account information.</li>
              <li>Withdraw consent for non-essential communications.</li>
              <li>Contact us for any privacy concerns at <strong>ReStyle@gmail.com</strong>.</li>
            </ul>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Security</h2>
            <p style={{ color: '#666' }}>We apply reasonable safeguards to protect your data, including password hashing and restricted access. However, no method of transmission over the internet is 100% secure.</p>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Contact</h2>
            <p style={{ color: '#666' }}>If you have questions about this policy, contact us at <strong>ReStyle@gmail.com</strong> or call <strong>09761083939</strong>.</p>
          </div>
        </div>
      </section>
    </div>
  );
}





