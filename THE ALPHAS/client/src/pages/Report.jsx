import React, { useState, useContext } from 'react';
import { AlertTriangle, CheckCircle } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import './Report.css';

const Report = () => {
  const { user } = useContext(AuthContext);
  const [subject, setSubject] = useState('Scam / Fraudulent Seller');
  const [targetUser, setTargetUser] = useState('');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!description.trim()) {
      alert("Please provide a description of the issue.");
      return;
    }

    const newReport = {
      id: `rep_${Date.now()}`,
      reporterEmail: user.email,
      reporterName: user.name || user.email.split('@')[0],
      subject,
      targetUser: targetUser || 'N/A',
      description,
      date: new Date().toLocaleDateString(),
      status: 'Pending'
    };

    const existingReports = JSON.parse(localStorage.getItem('smart_farmer_reports') || '[]');
    existingReports.unshift(newReport);
    localStorage.setItem('smart_farmer_reports', JSON.stringify(existingReports));

    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="report-container container">
        <div className="report-card success-card">
          <CheckCircle size={64} color="#16a34a" />
          <h2>Report Submitted Successfully</h2>
          <p>Thank you for helping us keep AGRO INTELLIGENCE HUB safe. Our admin team will review your report shortly.</p>
          <button className="btn btn-primary mt-lg" onClick={() => window.location.href = '/dashboard'}>Return to Dashboard</button>
        </div>
      </div>
    );
  }

  return (
    <div className="report-container container">
      <div className="report-header">
        <div className="report-icon-wrapper">
          <AlertTriangle size={32} color="#dc2626" />
        </div>
        <div>
          <h2>Report an Issue</h2>
          <p>If you encountered a scam, bad behavior, or a technical bug, please let us know.</p>
        </div>
      </div>

      <div className="report-card">
        <form onSubmit={handleSubmit} className="report-form">
          <div className="form-group">
            <label htmlFor="subject">Issue Type <span className="required">*</span></label>
            <select 
              id="subject" 
              value={subject} 
              onChange={(e) => setSubject(e.target.value)}
              required
            >
              <option value="Scam / Fraudulent Seller">Scam / Fraudulent Seller</option>
              <option value="Poor Quality Produce">Poor Quality Produce</option>
              <option value="Harassment / Bad Behavior">Harassment / Bad Behavior</option>
              <option value="Technical Bug">Technical Bug</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="targetUser">Offending User/Seller Name (Optional)</label>
            <input 
              type="text" 
              id="targetUser" 
              placeholder="e.g., John Doe" 
              value={targetUser}
              onChange={(e) => setTargetUser(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Detailed Description <span className="required">*</span></label>
            <textarea 
              id="description" 
              placeholder="Please provide as much detail as possible about what happened..." 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={6}
            ></textarea>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-danger submit-report-btn">Submit Report</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Report;
