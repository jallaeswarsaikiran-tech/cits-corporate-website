import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Upload, Search, AlertCircle } from 'lucide-react';
import useAsyncResource from '../../hooks/useAsyncResource.js';
import { publicService } from '../../services/publicService.js';
import { getApiErrorMessage } from '../../services/api.js';
import PageBanner from '../../components/common/PageBanner.jsx';
import Card, { CardBody } from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Badge from '../../components/common/Badge.jsx';
import { formatDate, formatStatusLabel, getStatusVariant } from '../../utils/formatters.js';

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_RESUME_EXT = ['.pdf', '.doc', '.docx'];
const ALLOWED_EXTRA_EXT = ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg'];

function hasAllowedExtension(file, allowed) {
  if (!file?.name) return false;
  const lower = file.name.toLowerCase();
  return allowed.some((ext) => lower.endsWith(ext));
}

export default function ApplyPage() {
  const [searchParams] = useSearchParams();
  const initialJobId = searchParams.get('jobId') || '';

  const { data: jobs } = useAsyncResource(() => publicService.getJobs(), []);
  const openJobs = Array.isArray(jobs) ? jobs.filter((j) => j.isOpen !== false) : [];

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    education: '',
    skills: '',
    experienceStatus: 'FRESHER',
    yearsOfExperience: '',
    jobOpeningId: initialJobId,
    coverLetter: '',
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [additionalFile, setAdditionalFile] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submissionResult, setSubmissionResult] = useState(null);

  // Application status tracker state
  const [trackRef, setTrackRef] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [trackedApp, setTrackedApp] = useState(null);

  useEffect(() => {
    if (initialJobId) {
      setForm((prev) => ({ ...prev, jobOpeningId: initialJobId }));
    }
  }, [initialJobId]);

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      errs.fullName = 'Full name is required (minimum 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!/^[+\d\s()-]{7,20}$/.test(form.phone.trim())) {
      errs.phone = 'Please enter a valid phone number.';
    }
    if (!form.address.trim() || form.address.trim().length < 5) {
      errs.address = 'Address is required.';
    }
    if (!form.education.trim()) {
      errs.education = 'Educational qualification is required.';
    }
    if (!form.skills.trim()) {
      errs.skills = 'Please list your core skills.';
    }
    if (!form.jobOpeningId) {
      errs.jobOpeningId = 'Please select a job opening.';
    }
    if (
      form.experienceStatus === 'EXPERIENCED' &&
      (form.yearsOfExperience === '' || Number(form.yearsOfExperience) < 0)
    ) {
      errs.yearsOfExperience = 'Please enter your years of experience.';
    }
    if (!resumeFile) {
      errs.resume = 'Please upload your Resume / CV (PDF, DOC, or DOCX).';
    } else if (!hasAllowedExtension(resumeFile, ALLOWED_RESUME_EXT)) {
      errs.resume = 'Resume must be a PDF, DOC, or DOCX file.';
    } else if (resumeFile.size > MAX_FILE_BYTES) {
      errs.resume = 'Resume file size must not exceed 5 MB.';
    }

    if (additionalFile) {
      if (!hasAllowedExtension(additionalFile, ALLOWED_EXTRA_EXT)) {
        errs.additionalDocument = 'Supporting document must be PDF, DOC, DOCX, PNG, or JPG.';
      } else if (additionalFile.size > MAX_FILE_BYTES) {
        errs.additionalDocument = 'Supporting document size must not exceed 5 MB.';
      }
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmissionResult(null);

    if (!validate()) return;

    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== '') payload.append(key, value);
    });
    payload.append('resume', resumeFile);
    if (additionalFile) {
      payload.append('additionalDocument', additionalFile);
    }

    setSubmitting(true);
    try {
      const response = await publicService.submitApplication(payload);
      const data = response.data?.data ?? response.data;
      setSubmissionResult(data);
      setForm({
        fullName: '',
        email: '',
        phone: '',
        address: '',
        education: '',
        skills: '',
        experienceStatus: 'FRESHER',
        yearsOfExperience: '',
        jobOpeningId: '',
        coverLetter: '',
      });
      setResumeFile(null);
      setAdditionalFile(null);
    } catch (err) {
      setSubmitError(
        getApiErrorMessage(
          err,
          'Unable to submit your application right now. Please verify the backend API is running.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackStatus = async (e) => {
    e.preventDefault();
    const ref = trackRef.trim();
    if (!ref) return;
    setTrackLoading(true);
    setTrackError('');
    setTrackedApp(null);
    try {
      const res = await publicService.trackApplicationStatus(ref);
      setTrackedApp(res.data?.data ?? res.data);
    } catch (err) {
      setTrackError(getApiErrorMessage(err, 'Application reference not found.'));
    } finally {
      setTrackLoading(false);
    }
  };

  return (
    <div>
      <PageBanner
        title="Candidate Registration & Application"
        subtitle="Apply for an open engineering or operations role at CITS and track your application status."
        breadcrumbLabel="Apply"
      />

      <section className="section">
        <div className="container">
          <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1.55fr) minmax(0, 0.9fr)', gap: '2rem', alignItems: 'start' }}>
            <Card hover={false}>
              <CardBody>
                <h2 style={{ fontSize: '1.45rem', marginBottom: '0.4rem' }}>Application Form</h2>
                <p className="text-muted" style={{ fontSize: '0.92rem', marginBottom: '1.5rem' }}>
                  Fields marked with * are required. Uploaded resumes are stored securely and reviewed only by authorized HR managers.
                </p>

                {submissionResult && (
                  <div className="alert alert-success" style={{ marginBottom: '1.5rem' }}>
                    <CheckCircle2 size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <strong>Application Submitted Successfully!</strong>
                      <p style={{ marginTop: '0.25rem' }}>
                        Your reference number is{' '}
                        <strong style={{ fontFamily: 'monospace', fontSize: '1rem' }}>
                          {submissionResult.referenceNumber}
                        </strong>
                        . Keep this reference to track your review status.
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
                      <label className="form-label" htmlFor="fullName">
                        Full Name <span className="required">*</span>
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        className={`form-input ${fieldErrors.fullName ? 'has-error' : ''}`}
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        placeholder="e.g., Priya Nair"
                      />
                      {fieldErrors.fullName && <span className="form-error">{fieldErrors.fullName}</span>}
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="email">
                        Email Address <span className="required">*</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        className={`form-input ${fieldErrors.email ? 'has-error' : ''}`}
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="priya@example.com"
                      />
                      {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="phone">
                        Phone Number <span className="required">*</span>
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        className={`form-input ${fieldErrors.phone ? 'has-error' : ''}`}
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                      />
                      {fieldErrors.phone && <span className="form-error">{fieldErrors.phone}</span>}
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="jobOpeningId">
                        Selected Job Opening <span className="required">*</span>
                      </label>
                      <select
                        id="jobOpeningId"
                        className={`form-select ${fieldErrors.jobOpeningId ? 'has-error' : ''}`}
                        value={form.jobOpeningId}
                        onChange={(e) => setForm({ ...form, jobOpeningId: e.target.value })}
                      >
                        <option value="">-- Select an open position --</option>
                        {openJobs.map((job) => (
                          <option key={job.id} value={job.id}>
                            {job.title} ({job.department})
                          </option>
                        ))}
                      </select>
                      {fieldErrors.jobOpeningId && (
                        <span className="form-error">{fieldErrors.jobOpeningId}</span>
                      )}
                    </div>

                    <div className="form-field full">
                      <label className="form-label" htmlFor="address">
                        Current Address <span className="required">*</span>
                      </label>
                      <input
                        id="address"
                        type="text"
                        className={`form-input ${fieldErrors.address ? 'has-error' : ''}`}
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                        placeholder="City, State, Postal Code"
                      />
                      {fieldErrors.address && <span className="form-error">{fieldErrors.address}</span>}
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="education">
                        Educational Qualification <span className="required">*</span>
                      </label>
                      <input
                        id="education"
                        type="text"
                        className={`form-input ${fieldErrors.education ? 'has-error' : ''}`}
                        value={form.education}
                        onChange={(e) => setForm({ ...form, education: e.target.value })}
                        placeholder="e.g., B.Tech Computer Science"
                      />
                      {fieldErrors.education && <span className="form-error">{fieldErrors.education}</span>}
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="experienceStatus">
                        Experience Status <span className="required">*</span>
                      </label>
                      <select
                        id="experienceStatus"
                        className="form-select"
                        value={form.experienceStatus}
                        onChange={(e) => setForm({ ...form, experienceStatus: e.target.value })}
                      >
                        <option value="FRESHER">Fresher</option>
                        <option value="EXPERIENCED">Experienced Professional</option>
                      </select>
                    </div>

                    {form.experienceStatus === 'EXPERIENCED' && (
                      <div className="form-field">
                        <label className="form-label" htmlFor="yearsOfExperience">
                          Years of Experience <span className="required">*</span>
                        </label>
                        <input
                          id="yearsOfExperience"
                          type="number"
                          min="0"
                          max="45"
                          step="0.5"
                          className={`form-input ${fieldErrors.yearsOfExperience ? 'has-error' : ''}`}
                          value={form.yearsOfExperience}
                          onChange={(e) => setForm({ ...form, yearsOfExperience: e.target.value })}
                        />
                        {fieldErrors.yearsOfExperience && (
                          <span className="form-error">{fieldErrors.yearsOfExperience}</span>
                        )}
                      </div>
                    )}

                    <div className="form-field full">
                      <label className="form-label" htmlFor="skills">
                        Key Technical Skills <span className="required">*</span>
                      </label>
                      <input
                        id="skills"
                        type="text"
                        className={`form-input ${fieldErrors.skills ? 'has-error' : ''}`}
                        value={form.skills}
                        onChange={(e) => setForm({ ...form, skills: e.target.value })}
                        placeholder="Comma-separated: React, Node.js, MySQL, AWS, Docker"
                      />
                      {fieldErrors.skills && <span className="form-error">{fieldErrors.skills}</span>}
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="resume">
                        Resume / CV Upload <span className="required">*</span>
                      </label>
                      <input
                        id="resume"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className={`form-input ${fieldErrors.resume ? 'has-error' : ''}`}
                        onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                      />
                      <span className="form-hint">PDF, DOC, or DOCX up to 5 MB.</span>
                      {fieldErrors.resume && <span className="form-error">{fieldErrors.resume}</span>}
                    </div>

                    <div className="form-field">
                      <label className="form-label" htmlFor="additionalDocument">
                        Additional Document (Optional)
                      </label>
                      <input
                        id="additionalDocument"
                        type="file"
                        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                        className={`form-input ${fieldErrors.additionalDocument ? 'has-error' : ''}`}
                        onChange={(e) => setAdditionalFile(e.target.files?.[0] || null)}
                      />
                      <span className="form-hint">Certifications or portfolio summary (max 5 MB).</span>
                      {fieldErrors.additionalDocument && (
                        <span className="form-error">{fieldErrors.additionalDocument}</span>
                      )}
                    </div>

                    <div className="form-field full">
                      <label className="form-label" htmlFor="coverLetter">
                        Brief Note / Cover Summary (Optional)
                      </label>
                      <textarea
                        id="coverLetter"
                        className="form-textarea"
                        value={form.coverLetter}
                        onChange={(e) => setForm({ ...form, coverLetter: e.target.value })}
                        placeholder="Highlight relevant architecture, cloud, or software projects..."
                      />
                    </div>
                  </div>

                  <div style={{ marginTop: '1.5rem' }}>
                    <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                      <Upload size={17} /> {submitting ? 'Submitting Application...' : 'Submit Application'}
                    </Button>
                  </div>
                </form>
              </CardBody>
            </Card>

            {/* Application Status Tracker */}
            <Card hover={false}>
              <CardBody>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.45rem' }}>Track Application Status</h3>
                <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: '1.15rem' }}>
                  Enter your application reference number (e.g., CITS-2026-XXXX) to check review progress.
                </p>
                <form onSubmit={handleTrackStatus} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter reference number..."
                    value={trackRef}
                    onChange={(e) => setTrackRef(e.target.value)}
                  />
                  <Button type="submit" variant="secondary" disabled={trackLoading}>
                    <Search size={16} /> {trackLoading ? 'Checking...' : 'Check Status'}
                  </Button>
                </form>

                {trackError && (
                  <div className="alert alert-danger" style={{ marginTop: '1rem' }}>
                    <span>{trackError}</span>
                  </div>
                )}

                {trackedApp && (
                  <div
                    style={{
                      marginTop: '1.15rem',
                      padding: '1rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--color-surface-alt)',
                      border: '1px solid var(--color-border)',
                      display: 'grid',
                      gap: '0.45rem',
                      fontSize: '0.9rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong>{trackedApp.referenceNumber}</strong>
                      <Badge variant={getStatusVariant(trackedApp.status)}>
                        {formatStatusLabel(trackedApp.status)}
                      </Badge>
                    </div>
                    <span className="text-secondary">Role: {trackedApp.jobTitle || '—'}</span>
                    <span className="text-muted">Submitted: {formatDate(trackedApp.createdAt)}</span>
                  </div>
                )}
              </CardBody>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
