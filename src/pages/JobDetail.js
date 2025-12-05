import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { aiAPI, jobAPI } from '../utils/api';

const JobDetail = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [matchData, setMatchData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [coverLetter, setCoverLetter] = useState('');
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);

  useEffect(() => {
    fetchJobDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  const fetchJobDetail = async () => {
    try {
      console.log('Fetching job detail for:', jobId);
      const [jobRes, matchRes] = await Promise.all([
        jobAPI.getJob(jobId),
        aiAPI.getJobMatch({ jobId }).catch((err) => {
          console.error('Match API error:', err.response?.data || err.message);
          return { data: null };
        })
      ]);

      console.log('Job data:', jobRes.data.job);
      console.log('Match data:', matchRes.data);

      setJob(jobRes.data.job);
      if (matchRes.data && matchRes.data.matchData) {
        setMatchData(matchRes.data.matchData);
        console.log('Match data set successfully:', matchRes.data.matchData);
      } else {
        console.warn('No match data received');
      }
    } catch (error) {
      console.error('Fetch job detail error:', error);
      setMessage({ type: 'error', text: 'Failed to load job details' });
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCoverLetter = async () => {
    try {
      const response = await aiAPI.generateCoverLetter({
        jobId,
        userProfile: user.bio || ''
      });
      setCoverLetter(response.data.coverLetter);
    } catch (error) {
      console.error('Generate cover letter error:', error);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    
    // Check if user has resume in profile or is uploading one
    if (!user?.resume && !resumeFile) {
      setMessage({ type: 'error', text: 'Please upload a resume or add one to your profile first.' });
      return;
    }

    setApplying(true);
    setMessage({ type: '', text: '' });

    try {
      const formData = new FormData();
      formData.append('coverLetter', coverLetter);
      
      // If user uploaded a new resume for this application, include it
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      await jobAPI.applyForJob(jobId, formData);
      setMessage({ type: 'success', text: 'Application submitted successfully!' });
      setShowApplyForm(false);
      setResumeFile(null);
      // Update job to reflect application
      setJob({ ...job, hasApplied: true });
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to apply' });
    } finally {
      setApplying(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await jobAPI.saveJob(jobId);
      setMessage({ type: 'success', text: 'Job saved successfully!' });
      setJob({ ...job, isSaved: true });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to save job' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center py-20">
          <div className="spinner mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading job details...</p>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Job Not Found</h2>
          <Link to="/jobs" className="btn-primary">
            Back to Jobs
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user && job.postedBy && (user._id === job.postedBy._id || user._id === job.postedBy);
  const hasApplied = user && job.applicants && job.applicants.some(app => 
    typeof app === 'string' ? app === user._id : app._id === user._id
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-white mb-6"
      >
        <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </button>

      {/* Message */}
      {message.text && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
        }`}>
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Job Header */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 mb-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{job.title}</h1>
                <Link
                  to={`/company/${job.company}`}
                  className="text-xl text-primary-600 hover:underline mb-4 inline-block"
                >
                  {job.company}
                </Link>
              </div>
              {!isOwner && (
                <button
                  onClick={handleSave}
                  disabled={saving || job.isSaved}
                  className="btn-outline ml-4 flex items-center gap-2"
                >
                  {job.isSaved ? (
                    <>
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M5 5v16l7-5 7 5V5a2 2 0 00-2-2H7a2 2 0 00-2 2z" />
                      </svg>
                      Saved
                    </>
                  ) : saving ? (
                    'Saving...'
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                      </svg>
                      Save
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400 mb-6">
              <span className="flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {job.location}
              </span>
              <span className="flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                {job.jobType.replace('-', ' ')}
              </span>
              <span className="flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                {job.workMode}
              </span>
              <span className="flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Posted {new Date(job.createdAt).toLocaleDateString()}
              </span>
            </div>

            {job.salary && job.salary.min && job.salary.max && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <p className="text-green-800 font-semibold text-lg">
                  ${job.salary.min.toLocaleString()} - ${job.salary.max.toLocaleString()} {job.salary.currency} / {job.salary.period}
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-2 mb-6">
              {job.skills.map((skill, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>

            {!isOwner && !hasApplied && (
              <button
                onClick={() => setShowApplyForm(true)}
                className="btn-primary w-full py-3 text-lg"
              >
                Apply Now
              </button>
            )}

            {hasApplied && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                <p className="text-blue-800 font-medium">✓ You have applied for this job</p>
              </div>
            )}

            {isOwner && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                <p className="text-yellow-800 font-medium">You posted this job</p>
                <p className="text-sm text-yellow-700 mt-1">
                  {job.applicants?.length || 0} applicant(s)
                </p>
              </div>
            )}
          </div>

          {/* Application Form */}
          {showApplyForm && !hasApplied && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 mb-6">
              <h2 className="text-2xl font-bold mb-4">Apply for this Position</h2>
              
              {/* Resume Status */}
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                {user?.resume ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <svg className="w-5 h-5 text-green-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-sm font-medium text-green-700">
                        Using resume from your profile: {user.resume.filename}
                      </span>
                    </div>
                    <Link to="/profile" className="text-sm text-primary-600 hover:underline">
                      View Profile
                    </Link>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                      <strong>Resume Required:</strong> Please upload your resume to apply for this job.
                    </p>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => setResumeFile(e.target.files[0])}
                      className="block w-full text-sm text-gray-500
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-lg file:border-0
                        file:text-sm file:font-semibold
                        file:bg-primary-50 file:text-primary-700
                        hover:file:bg-primary-100"
                      required={!user?.resume}
                    />
                    {resumeFile && (
                      <p className="mt-2 text-sm text-green-600">
                        ✓ {resumeFile.name} selected
                      </p>
                    )}
                  </div>
                )}
              </div>

              <form onSubmit={handleApply}>
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Cover Letter
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateCoverLetter}
                      className="text-sm text-primary-600 hover:text-primary-700"
                    >
                      ✨ AI Generate
                    </button>
                  </div>
                  <textarea
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    className="textarea-field h-48"
                    placeholder="Tell us why you're a great fit for this role..."
                    required
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    type="submit"
                    disabled={applying || (!user?.resume && !resumeFile)}
                    className="btn-primary flex-1"
                  >
                    {applying ? 'Submitting...' : 'Submit Application'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowApplyForm(false);
                      setResumeFile(null);
                    }}
                    className="btn-outline flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Job Description */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8">
            <h2 className="text-2xl font-bold mb-4">Job Description</h2>
            <div className="prose max-w-none text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
              {job.description}
            </div>

            {job.requirements && job.requirements.length > 0 && (
              <div className="mt-6">
                <h3 className="text-xl font-bold mb-3">Requirements</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300">
                  {job.requirements.map((req, index) => (
                    <li key={index}>{req}</li>
                  ))}
                </ul>
              </div>
            )}

            {job.responsibilities && job.responsibilities.length > 0 && (
              <div className="mt-6">
                <h3 className="text-xl font-bold mb-3">Responsibilities</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300">
                  {job.responsibilities.map((resp, index) => (
                    <li key={index}>{resp}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          {/* AI Match Score */}
          {matchData && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-6">
              <h3 className="text-lg font-bold mb-4">AI Match Analysis</h3>
              
              <div className="flex items-center justify-center mb-6">
                <div className="relative w-32 h-32">
                  <svg className="transform -rotate-90 w-32 h-32">
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="#e5e7eb"
                      strokeWidth="8"
                      fill="none"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="#3b82f6"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 56}`}
                      strokeDashoffset={`${2 * Math.PI * 56 * (1 - (matchData.matchScore || 0) / 100)}`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-3xl font-bold text-gray-900 dark:text-white">
                      {matchData.matchScore}%
                    </span>
                  </div>
                </div>
              </div>

              {matchData.strengths && matchData.strengths.length > 0 && (
                <div className="mb-4">
                  <h4 className="font-semibold text-green-600 mb-2">✓ Strengths</h4>
                  <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                    {matchData.strengths.map((strength, index) => (
                      <li key={index}>• {strength}</li>
                    ))}
                  </ul>
                </div>
              )}

              {matchData.gaps && matchData.gaps.length > 0 && (
                <div className="mb-4">
                  <h4 className="font-semibold text-orange-600 mb-2">⚠ Gaps</h4>
                  <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                    {matchData.gaps.map((gap, index) => (
                      <li key={index}>• {gap}</li>
                    ))}
                  </ul>
                </div>
              )}

              {matchData.recommendation && (
                <div className="bg-blue-50 rounded-lg p-4 mt-4">
                  <p className="text-sm text-blue-800">
                    <strong>AI Recommendation:</strong> {matchData.recommendation}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Company Info */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold mb-4">About the Company</h3>
            <p className="text-gray-700 dark:text-gray-300">{job.company}</p>
            {job.postedBy && job.postedBy.name && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-gray-600 dark:text-gray-400">Posted by</p>
                <p className="font-semibold text-gray-900 dark:text-white">{job.postedBy.name}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetail;
