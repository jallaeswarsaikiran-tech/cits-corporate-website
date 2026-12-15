import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import useAsyncResource from '../../hooks/useAsyncResource.js';
import { publicService } from '../../services/publicService.js';
import { getApiErrorMessage } from '../../services/api.js';
import PageBanner from '../../components/common/PageBanner.jsx';
import Card, { CardBody } from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialSubject = searchParams.get('subject') || '';

  const { data: contactContent } = useAsyncResource(
    () => publicService.getContentSection('contact'),
    []
  );
  const contactMeta = contactContent?.metadata || {};

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    company: '',
    subject: initialSubject,
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialSubject) {
      setForm((prev) => ({ ...prev, subject: initialSubject }));
    }
  }, [initialSubject]);

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      errs.fullName = 'Full name is required.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Valid business or personal email is required.';
    }
    if (!form.subject.trim() || form.subject.trim().length < 3) {
      errs.subject = 'Please enter a subject.';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      errs.message = 'Please provide at least 10 characters describing your enquiry.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitted(false);

    if (!validate()) return;

    setSubmitting(true);
    try {
      await publicService.submitEnquiry(form);
      setSubmitted(true);
      setForm({
        fullName: '',
        email: '',
        phone: '',
        company: '',
        subject: '',
        message: '',
      });
    } catch (err) {
      setSubmitError(
        getApiErrorMessage(
          err,
          'Unable to submit your enquiry right now. Please verify the backend API is running.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageBanner
        title="Contact CITS"
        subtitle="Reach out to our solutions architects and enterprise team for project consultations, managed services, or partnerships."
        breadcrumbLabel="Contact Us"
      />

      <section className="section">
        <div className="container">
          <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 0.9fr) minmax(0, 1.5fr)', gap: '2rem', alignItems: 'start' }}>
            {/* Company Contact Information */}
            <div className="grid" style={{ gap: '1.15rem' }}>
              <Card hover={false}>
                <CardBody>
                  <h2 style={{ fontSize: '1.3rem', marginBottom: '1.1rem' }}>Corporate Headquarters</h2>
                  <div style={{ display: 'grid', gap: '1.15rem' }}>
                    <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                      <span className="icon-box">
                        <MapPin size={19} />
                      </span>
                      <div>
                        <strong style={{ display: 'block', fontSize: '0.9rem' }}>Office Address</strong>
                        <span className="text-muted" style={{ fontSize: '0.92rem' }}>
                          {contactMeta.address ||
                            'Tower B, 7th Floor, Enterprise Tech Park, Outer Ring Road, Bengaluru 560103, India'}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                      <span className="icon-box">
                        <Mail size={19} />
                      </span>
                      <div>
                        <strong style={{ display: 'block', fontSize: '0.9rem' }}>Email</strong>
                        <a
                          href={`mailto:${contactMeta.email || 'contact@cits-infratech.com'}`}
                          style={{ color: 'var(--color-primary)', fontSize: '0.92rem' }}
                        >
                          {contactMeta.email || 'contact@cits-infratech.com'}
                        </a>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                      <span className="icon-box">
                        <Phone size={19} />
                      </span>
                      <div>
                        <strong style={{ display: 'block', fontSize: '0.9rem' }}>Phone</strong>
                        <span className="text-muted" style={{ fontSize: '0.92rem' }}>
                          {contactMeta.phone || '+91 80 4567 8900'}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                      <span className="icon-box">
                        <Clock size={19} />
                      </span>
                      <div>
                        <strong style={{ display: 'block', fontSize: '0.9rem' }}>Business Hours</strong>
                        <span className="text-muted" style={{ fontSize: '0.92rem' }}>
                          {contactMeta.businessHours || 'Monday – Friday, 9:30 AM – 6:30 PM IST'}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </div>

            {/* Business Enquiry Form */}
            <Card hover={false}>
              <CardBody>
                <h2 style={{ fontSize: '1.35rem', marginBottom: '0.35rem' }}>Send a Business Enquiry</h2>
                <p className="text-muted" style={{ fontSize: '0.92rem', marginBottom: '1.5rem' }}>
                  Share your infrastructure, security, or software requirements and our team will respond within one business day.
                </p>

                {submitted && (
                  <div className="alert alert-success" style={{ marginBottom: '1.5rem' }}>
                    <CheckCircle2 size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <strong>Enquiry Received</strong>
                      <p style={{ marginTop: '0.2rem' }}>
                        Thank you for contacting CITS. Our team has logged your enquiry and will respond shortly.
                      </p>
                    </div>
                  </div>
                )}

                {submitError && (
                  <div className="alert alert-danger" style={{ marginBottom: '1.5rem' }}>
                    <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>{submitError}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                  <div className="form-grid">
                    <div className="form-field">
                      <label className="form-label" htmlFor="contactName">
                        Full Name <span className="required">*</span>
                      </label>
                      <input
                        id="contactName"
                        type="text"
                        className={`form-input ${errors.fullName ? 'has-error' : ''}`}
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        placeholder="Your full name"
                      />
                      {errors.fullName && <span className="form-error">{errors.fullName}</span>}
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="contactEmail">
                        Email Address <span className="required">*</span>
                      </label>
                      <input
                        id="contactEmail"
                        type="email"
                        className={`form-input ${errors.email ? 'has-error' : ''}`}
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@company.com"
                      />
                      {errors.email && <span className="form-error">{errors.email}</span>}
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="contactPhone">
                        Phone Number
                      </label>
                      <input
                        id="contactPhone"
                        type="tel"
                        className="form-input"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                      />
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="contactCompany">
                        Organization / Company
                      </label>
                      <input
                        id="contactCompany"
                        type="text"
                        className="form-input"
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                        placeholder="Company name"
                      />
                    </div>

                    <div className="form-field full">
                      <label className="form-label" htmlFor="contactSubject">
                        Subject <span className="required">*</span>
                      </label>
                      <input
                        id="contactSubject"
                        type="text"
                        className={`form-input ${errors.subject ? 'has-error' : ''}`}
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        placeholder="e.g., Cloud Migration Assessment"
                      />
                      {errors.subject && <span className="form-error">{errors.subject}</span>}
                    </div>

                    <div className="form-field full">
                      <label className="form-label" htmlFor="contactMessage">
                        Message <span className="required">*</span>
                      </label>
                      <textarea
                        id="contactMessage"
                        className={`form-textarea ${errors.message ? 'has-error' : ''}`}
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        placeholder="Describe your project goals, timeline, or enquiry..."
                      />
                      {errors.message && <span className="form-error">{errors.message}</span>}
                    </div>
                  </div>

                  <div style={{ marginTop: '1.5rem' }}>
                    <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                      <Send size={16} /> {submitting ? 'Sending Enquiry...' : 'Submit Enquiry'}
                    </Button>
                  </div>
                </form>
              </CardBody>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
