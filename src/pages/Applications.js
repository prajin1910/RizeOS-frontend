import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ResumeModal from '../components/ResumeModal';
import { jobAPI } from '../utils/api';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, reviewed, shortlisted, rejected
  const [message, setMessage] = useState({ type: '', text: '' });
  const [selectedResume, setSelectedResume] = useState(null);
  const [selectedApplicantName, setSelectedApplicantName] = useState('');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await jobAPI.getReceivedApplications();
      setApplications(response.data.applications);
    } catch (error) {
      console.error('Fetch applications error:', error);
      setMessage({ type: 'error', text: 'Failed to load applications' });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (jobId, applicantId, newStatus) => {
    try {
      await jobAPI.updateApplicationStatus(jobId, applicantId, newStatus);
      
      // Update local state
      setApplications(applications.map(app => 
        app.job._id === jobId && app.applicant._id === applicantId
          ? { ...app, status: newStatus }
          : app
      ));

      setMessage({ type: 'success', text: 'Application status updated successfully!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update status' });
    }
  };

  const handleViewResume = (resume, applicantName) => {
    setSelectedResume(resume);
    setSelectedApplicantName(applicantName);
  };

  const handleCloseResumeModal = () => {
    setSelectedResume(null);
    setSelectedApplicantName('');
  };

  const filteredApplications = filter === 'all' 
    ? applications 
    : applications.filter(app => app.status === filter);

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'reviewed':
        return 'bg-blue-100 text-blue-800';
      case 'shortlisted':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center py-20">
          <div className="spinner mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Job Applications
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage applications received for your posted jobs
        </p>
      </div>

      {message.text && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
        }`}>
          {message.text}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-6">
        <div className="flex flex-wrap gap-2">
          {['all', 'pending', 'reviewed', 'shortlisted', 'rejected'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === status
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
              <span className="ml-2 text-sm">
                ({status === 'all' 
                  ? applications.length 
                  : applications.filter(app => app.status === status).length})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Applications List */}
      {filteredApplications.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-12 text-center">
          <div className="mb-4">
            <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            No applications {filter !== 'all' ? `in ${filter} status` : 'yet'}
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Applications will appear here once candidates apply to your jobs.
          </p>
          <Link to="/post-job" className="btn-primary">
            Post a New Job
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApplications.map(application => (
            <div
              key={application._id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                {/* Applicant Info */}
                <div className="flex-1">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                      {application.applicant?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Link 
                          to={`/profile/${application.applicant?._id}`}
                          className="text-xl font-bold text-gray-900 dark:text-white hover:text-primary-600 transition-colors"
                        >
                          {application.applicant?.name}
                        </Link>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(application.status)}`}>
                          {application.status}
                        </span>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 mb-2">{application.applicant?.email}</p>
                      {application.applicant?.location && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          {application.applicant.location}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Job Info */}
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Applied for</p>
                    <Link 
                      to={`/jobs/${application.job._id}`}
                      className="text-lg font-semibold text-primary-600 hover:underline"
                    >
                      {application.job.title}
                    </Link>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {application.job.company} • {application.job.location}
                    </p>
                  </div>

                  {/* Skills */}
                  {application.applicant?.skills && application.applicant.skills.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Skills</p>
                      <div className="flex flex-wrap gap-2">
                        {application.applicant.skills.slice(0, 8).map((skill, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                        {application.applicant.skills.length > 8 && (
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            +{application.applicant.skills.length - 8} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Cover Letter */}
                  {application.coverLetter && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cover Letter</p>
                      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-sm text-gray-700 dark:text-gray-300 max-h-40 overflow-y-auto">
                        {application.coverLetter}
                      </div>
                    </div>
                  )}

                  {/* Resume */}
                  {application.applicant?.resume?.filename && (
                    <div className="mt-4">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Resume</p>
                      <button
                        onClick={() => handleViewResume(application.applicant.resume, application.applicant.name)}
                        className="w-full bg-blue-50 border border-blue-200 rounded-lg p-3 hover:bg-blue-100 transition-colors text-left"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <span className="text-sm font-medium text-blue-700">{application.applicant.resume.filename}</span>
                          </div>
                          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </div>
                      </button>
                    </div>
                  )}

                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
                    Applied on {new Date(application.appliedAt).toLocaleDateString()} at{' '}
                    {new Date(application.appliedAt).toLocaleTimeString()}
                  </p>
                </div>

                {/* Actions */}
                <div className="lg:w-48 flex-shrink-0">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Update Status</p>
                  <div className="space-y-2">
                    <button
                      onClick={() => handleStatusChange(application.job._id, application.applicant._id, 'reviewed')}
                      disabled={application.status === 'reviewed'}
                      className="w-full px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium transition-colors"
                    >
                      Mark Reviewed
                    </button>
                    <button
                      onClick={() => handleStatusChange(application.job._id, application.applicant._id, 'shortlisted')}
                      disabled={application.status === 'shortlisted'}
                      className="w-full px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium transition-colors"
                    >
                      Shortlist
                    </button>
                    <button
                      onClick={() => handleStatusChange(application.job._id, application.applicant._id, 'rejected')}
                      disabled={application.status === 'rejected'}
                      className="w-full px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium transition-colors"
                    >
                      Reject
                    </button>
                    <Link
                      to={`/profile/${application.applicant._id}`}
                      className="block w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:bg-gray-600 text-center text-sm font-medium transition-colors"
                    >
                      View Profile
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Resume Modal */}
      {selectedResume && (
        <ResumeModal
          resume={selectedResume}
          applicantName={selectedApplicantName}
          onClose={handleCloseResumeModal}
        />
      )}
    </div>
  );
};

export default Applications;
