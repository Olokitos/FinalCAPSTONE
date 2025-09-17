import React, { useState } from 'react';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState({ loading: false, success: null, error: null });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, success: null, error: null });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ loading: false, success: data.message || 'Message sent.', error: null });
        setForm({ name: '', email: '', message: '' });
        // Optional: auto refresh to reset state globally
        setTimeout(() => window.location.reload(), 1000);
      } else {
        setStatus({ loading: false, success: null, error: data.message || 'Failed to send message.' });
      }
    } catch (err) {
      setStatus({ loading: false, success: null, error: 'Network error. Please try again.' });
    }
  };

  return (
    <div style={{ background: '#f8f9fa', minHeight: '100vh' }}>
      <section style={{ background: 'white', padding: '40px 20px', borderBottom: '1px solid #e9ecef' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#333', margin: 0 }}>Contact Us</h1>
          <p style={{ color: '#666', marginTop: '8px' }}>We'd love to hear from you. Reach out anytime.</p>
        </div>
      </section>

      <section style={{ padding: '30px 20px' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {/* Contact Info */}
          <div style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#333', marginTop: 0 }}>Get in touch</h2>
            <p style={{ color: '#666' }}>Contact our number <strong>09761083939</strong></p>
            <p style={{ color: '#666' }}>Email us at <strong>ReStyle@gmail.com</strong></p>
            <p style={{ color: '#666' }}>We typically respond within 1-2 business days.</p>
          </div>

          {/* Contact Form */}
          <form onSubmit={handleSubmit} style={{ background: 'white', border: '1px solid #f1f1f1', borderRadius: '8px', padding: '24px' }}>
            <div style={{ marginBottom: '12px' }}>
              <label htmlFor="name" style={{ display: 'block', fontSize: '14px', marginBottom: '6px', color: '#333' }}>Your Name</label>
              <input id="name" name="name" value={form.name} onChange={handleChange} required placeholder="Juan Dela Cruz" style={{ width: '100%', padding: '12px', border: '1px solid #ddd', borderRadius: '6px' }} />
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label htmlFor="email" style={{ display: 'block', fontSize: '14px', marginBottom: '6px', color: '#333' }}>Your Email</label>
              <input id="email" type="email" name="email" value={form.email} onChange={handleChange} required placeholder="you@example.com" style={{ width: '100%', padding: '12px', border: '1px solid #ddd', borderRadius: '6px' }} />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label htmlFor="message" style={{ display: 'block', fontSize: '14px', marginBottom: '6px', color: '#333' }}>Message</label>
              <textarea id="message" name="message" rows="6" value={form.message} onChange={handleChange} required placeholder="Tell us how we can help..." style={{ width: '100%', padding: '12px', border: '1px solid #ddd', borderRadius: '6px', resize: 'vertical' }} />
            </div>
            <button type="submit" disabled={status.loading} style={{ background: '#ff4757', color: 'white', border: 'none', borderRadius: '6px', padding: '12px 16px', cursor: 'pointer' }}>
              {status.loading ? 'Sending...' : 'Send Message'}
            </button>
            {status.success && <p style={{ color: 'green', marginTop: '10px' }}>{status.success}</p>}
            {status.error && <p style={{ color: 'red', marginTop: '10px' }}>{status.error}</p>}
          </form>
        </div>
      </section>
    </div>
  );
}


