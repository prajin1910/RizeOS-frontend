import { useState } from 'react';

const ResumeModal = ({ resume, applicantName, onClose }) => {
  const [loading, setLoading] = useState(true);

  if (!resume) return null;

  const handleDownload = () => {
    // Create a download link for the resume
    const link = document.createElement('a');
    link.href = resume.url || '#';
    link.download = resume.filename || 'resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isPDF = resume.filename?.toLowerCase().endsWith('.pdf');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Resume Preview</h2>
            <p className="text-sm text-gray-600 mt-1">{applicantName}</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleDownload}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Download
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Resume Info */}
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="font-medium">{resume.filename}</span>
            </div>
            {resume.uploadedAt && (
              <span className="text-gray-500">
                Uploaded: {new Date(resume.uploadedAt).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>

        {/* Resume Content */}
        <div className="flex-1 overflow-auto bg-gray-100">
          {resume.url ? (
            <div className="h-full relative">
              {loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white">
                  <div className="text-center">
                    <div className="spinner mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading resume...</p>
                  </div>
                </div>
              )}
              {isPDF ? (
                <iframe
                  src={`${resume.url}#view=FitH`}
                  className="w-full h-full border-0"
                  onLoad={() => setLoading(false)}
                  title="Resume Preview"
                />
              ) : (
                <div className="p-8">
                  <div className="bg-white rounded-lg shadow-md p-6 text-center">
                    <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-gray-600 mb-4">
                      Preview not available for this file format
                    </p>
                    <button
                      onClick={handleDownload}
                      className="btn-primary"
                    >
                      Download to View
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : resume.parsed ? (
            <div className="p-8">
              <div className="bg-white rounded-lg shadow-md p-8 max-w-3xl mx-auto">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Parsed Resume Data</h3>
                
                {resume.parsed.contactInfo && (
                  <div className="mb-6">
                    <h4 className="text-lg font-semibold text-gray-800 mb-3">Contact Information</h4>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      {resume.parsed.contactInfo.email && (
                        <div>
                          <span className="text-gray-600">Email:</span>
                          <span className="ml-2 text-gray-900">{resume.parsed.contactInfo.email}</span>
                        </div>
                      )}
                      {resume.parsed.contactInfo.phone && (
                        <div>
                          <span className="text-gray-600">Phone:</span>
                          <span className="ml-2 text-gray-900">{resume.parsed.contactInfo.phone}</span>
                        </div>
                      )}
                      {resume.parsed.contactInfo.location && (
                        <div className="col-span-2">
                          <span className="text-gray-600">Location:</span>
                          <span className="ml-2 text-gray-900">{resume.parsed.contactInfo.location}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {resume.parsed.skills && resume.parsed.skills.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-lg font-semibold text-gray-800 mb-3">Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {resume.parsed.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {resume.parsed.experience && resume.parsed.experience.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-lg font-semibold text-gray-800 mb-3">Experience</h4>
                    <div className="space-y-4">
                      {resume.parsed.experience.map((exp, index) => (
                        <div key={index} className="border-l-2 border-primary-600 pl-4">
                          <h5 className="font-semibold text-gray-900">{exp.title}</h5>
                          <p className="text-sm text-gray-600">{exp.company}</p>
                          {exp.duration && (
                            <p className="text-xs text-gray-500 mt-1">{exp.duration}</p>
                          )}
                          {exp.description && (
                            <p className="text-sm text-gray-700 mt-2">{exp.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {resume.parsed.education && resume.parsed.education.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-lg font-semibold text-gray-800 mb-3">Education</h4>
                    <div className="space-y-3">
                      {resume.parsed.education.map((edu, index) => (
                        <div key={index}>
                          <h5 className="font-semibold text-gray-900">{edu.degree}</h5>
                          <p className="text-sm text-gray-600">{edu.institution}</p>
                          {edu.year && (
                            <p className="text-xs text-gray-500">{edu.year}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-gray-600">No resume data available</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeModal;
