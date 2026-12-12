import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Trash2, Shield, ShieldAlert, User as UserIcon, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user, getAllUsers, deleteUser, updateUserRole } = useContext(AuthContext);
  const [usersList, setUsersList] = useState([]);
  const [reportsList, setReportsList] = useState([]);
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('users'); // 'users' or 'reports'

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setUsersList(getAllUsers());
    const reports = JSON.parse(localStorage.getItem('smart_farmer_reports') || '[]');
    setReportsList(reports);
  };

  const handleDelete = (targetEmail) => {
    if (window.confirm(`Are you sure you want to delete the user: ${targetEmail}?`)) {
      deleteUser(targetEmail);
      refreshData();
      showMessage(`User ${targetEmail} deleted successfully.`);
    }
  };

  const handleRoleChange = (targetEmail, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    if (window.confirm(`Are you sure you want to change ${targetEmail}'s role to ${newRole.toUpperCase()}?`)) {
      updateUserRole(targetEmail, newRole);
      refreshData();
      showMessage(`User ${targetEmail} is now an ${newRole}.`);
    }
  };

  const handleResolveReport = (reportId) => {
    const reports = JSON.parse(localStorage.getItem('smart_farmer_reports') || '[]');
    const updatedReports = reports.map(r => r.id === reportId ? { ...r, status: 'Resolved' } : r);
    localStorage.setItem('smart_farmer_reports', JSON.stringify(updatedReports));
    refreshData();
    showMessage('Report marked as resolved.');
  };

  const showMessage = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div className="admin-container container">
      <div className="admin-header">
        <h1>Admin Control Panel</h1>
        <p>Manage users, platform access, and user reports.</p>
      </div>

      <div className="admin-tabs">
        <button 
          className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <UserIcon size={18} /> Manage Users
        </button>
        <button 
          className={`admin-tab ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          <AlertTriangle size={18} /> User Reports
          {reportsList.filter(r => r.status === 'Pending').length > 0 && (
            <span className="notification-badge">{reportsList.filter(r => r.status === 'Pending').length}</span>
          )}
        </button>
      </div>

      {message && <div className="admin-alert">{message}</div>}

      <div className="admin-card card">
        <div className="table-responsive">
          {activeTab === 'users' ? (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email Address</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {usersList.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-md">No users found.</td>
                  </tr>
                ) : (
                  usersList.map((u, index) => (
                    <tr key={index} className={u.email === user.email ? 'current-user-row' : ''}>
                      <td>
                        <div className="user-name-cell">
                          <UserIcon size={18} className="user-icon-small" />
                          {u.name}
                          {u.email === user.email && <span className="badge badge-primary ml-sm">You</span>}
                        </div>
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`badge ${(u.role || 'user') === 'admin' ? 'badge-admin' : 'badge-user'}`}>
                          {(u.role || 'user') === 'admin' ? <Shield size={14} className="mr-xs" /> : null}
                          {(u.role || 'user').toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            className="btn-action btn-role" 
                            onClick={() => handleRoleChange(u.email, u.role || 'user')}
                            disabled={u.email === user.email} // Cannot change own role easily
                            title={(u.role || 'user') === 'admin' ? "Demote to User" : "Promote to Admin"}
                          >
                            {(u.role || 'user') === 'admin' ? <ShieldAlert size={18} /> : <Shield size={18} />}
                          </button>
                          <button 
                            className="btn-action btn-delete" 
                            onClick={() => handleDelete(u.email)}
                            disabled={u.email === user.email} // Cannot delete oneself
                            title="Delete User"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="admin-table reports-table">
              <thead>
                <tr>
                  <th>Date & Reporter</th>
                  <th>Subject & Target</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {reportsList.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-md">No reports found.</td>
                  </tr>
                ) : (
                  reportsList.map((r, index) => (
                    <tr key={r.id || index} className={r.status === 'Resolved' ? 'resolved-row' : ''}>
                      <td>
                        <div style={{fontWeight: 600}}>{r.reporterName}</div>
                        <div style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>{r.date}</div>
                      </td>
                      <td>
                        <div style={{fontWeight: 600, color: '#dc2626'}}>{r.subject}</div>
                        <div style={{fontSize: '0.85rem'}}>Target: {r.targetUser}</div>
                      </td>
                      <td>
                        <div className="report-desc-preview">{r.description}</div>
                      </td>
                      <td>
                        <span className={`badge ${r.status === 'Resolved' ? 'badge-success' : 'badge-warning'}`}>
                          {r.status === 'Resolved' ? <CheckCircle size={12} className="mr-xs"/> : <Clock size={12} className="mr-xs"/>}
                          {r.status}
                        </span>
                      </td>
                      <td>
                        {r.status !== 'Resolved' && (
                          <button 
                            className="btn-action" 
                            style={{color: '#16a34a', backgroundColor: '#dcfce7'}}
                            onClick={() => handleResolveReport(r.id)}
                            title="Mark as Resolved"
                          >
                            <CheckCircle size={18} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
