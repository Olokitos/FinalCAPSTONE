import React from 'react';

export default function Terms() {
  return (
    <div style={{ background: '#f8f9fa', minHeight: '100vh' }}>
      <section style={{ background: 'white', padding: '40px 20px', borderBottom: '1px solid #e9ecef' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#333', margin: 0 }}>Terms of Service</h1>
          <p style={{ color: '#666', marginTop: '8px' }}>Last updated: {new Date().toLocaleDateString()}</p>
        </div>
      </section>

      <section style={{ padding: '30px 20px' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'grid', gap: '24px' }}>
          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Acceptance of Terms</h2>
            <p style={{ color: '#666' }}>By accessing or using Restyle, you agree to these Terms. If you do not agree, do not use the service.</p>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Eligibility & Accounts</h2>
            <ul style={{ color: '#666', paddingLeft: '18px' }}>
              <li>You are responsible for maintaining the confidentiality of your account.</li>
              <li>You must provide accurate information and comply with applicable laws.</li>
            </ul>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>User Content</h2>
            <ul style={{ color: '#666', paddingLeft: '18px' }}>
              <li>You retain ownership of content you upload, but grant us a license to display it within the platform.</li>
              <li>Do not post unlawful, infringing, or harmful content.</li>
            </ul>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Transactions</h2>
            <p style={{ color: '#666' }}>Transactions between buyers and sellers are conducted at their own risk. We are not a party to transactions unless explicitly stated.</p>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Prohibited Activities</h2>
            <ul style={{ color: '#666', paddingLeft: '18px' }}>
              <li>Misuse of the platform, fraud, or violations of others’ rights.</li>
              <li>Attempting to reverse engineer or disrupt the service.</li>
            </ul>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Termination</h2>
            <p style={{ color: '#666' }}>We may suspend or terminate access if you violate these Terms or harm the platform or other users.</p>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Limitation of Liability</h2>
            <p style={{ color: '#666' }}>To the extent permitted by law, Restyle is not liable for indirect, incidental, or consequential damages arising from your use of the service.</p>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Changes to Terms</h2>
            <p style={{ color: '#666' }}>We may update these Terms from time to time. Continued use means you accept the changes.</p>
          </div>

          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ marginTop: 0, fontSize: '18px', color: '#333' }}>Contact</h2>
            <p style={{ color: '#666' }}>For questions about these Terms, contact us at <strong>ReStyle@gmail.com</strong> or call <strong>09761083939</strong>.</p>
          </div>
        </div>
      </section>
    </div>
  );
}





