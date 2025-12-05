import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWeb3 } from '../context/Web3Context';
import { aiAPI, postAPI, userAPI } from '../utils/api';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const { account, walletType, connectMetaMask, connectPhantom, isMetaMaskInstalled, isPhantomInstalled } = useWeb3();
  
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [extractingSkills, setExtractingSkills] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [parsingResume, setParsingResume] = useState(false);
  const [generatingBio, setGeneratingBio] = useState(false);
  const [userPosts, setUserPosts] = useState([]);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    headline: user?.headline || '',
    phone: user?.phone || '',
    linkedinUrl: user?.linkedinUrl || '',
    githubUrl: user?.githubUrl || '',
    portfolioUrl: user?.portfolioUrl || '',
    websiteUrl: user?.websiteUrl || '',
    skills: user?.skills || [],
    location: user?.location || '',
    address: {
      street: user?.address?.street || '',
      city: user?.address?.city || '',
      state: user?.address?.state || '',
      zipCode: user?.address?.zipCode || '',
      country: user?.address?.country || ''
    },
    experience: user?.experience || [],
    education: user?.education || []
  });
  const [newSkill, setNewSkill] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  // Fetch user posts
  useEffect(() => {
    const fetchUserPosts = async () => {
      try {
        const response = await postAPI.getUserPosts(user._id);
        setUserPosts(response.data.posts.slice(0, 3)); // Get only 3 recent posts
      } catch (error) {
        console.error('Error fetching posts:', error);
      }
    };
    
    if (user?._id) {
      fetchUserPosts();
    }
  }, [user?._id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Handle nested address fields
    if (name.startsWith('address.')) {
      const addressField = name.split('.')[1];
      setFormData({
        ...formData,
        address: {
          ...formData.address,
          [addressField]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleAddExperience = () => {
    setFormData({
      ...formData,
      experience: [
        ...formData.experience,
        { title: '', company: '', location: '', startDate: '', endDate: '', current: false, description: '' }
      ]
    });
  };

  const handleRemoveExperience = (index) => {
    setFormData({
      ...formData,
      experience: formData.experience.filter((_, i) => i !== index)
    });
  };

  const handleExperienceChange = (index, field, value) => {
    const updated = [...formData.experience];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, experience: updated });
  };

  const handleAddEducation = () => {
    setFormData({
      ...formData,
      education: [
        ...formData.education,
        { degree: '', institution: '', location: '', startYear: '', endYear: '', fieldOfStudy: '', gpa: '' }
      ]
    });
  };

  const handleRemoveEducation = (index) => {
    setFormData({
      ...formData,
      education: formData.education.filter((_, i) => i !== index)
    });
  };

  const handleEducationChange = (index, field, value) => {
    const updated = [...formData.education];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, education: updated });
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData({
        ...formData,
        skills: [...formData.skills, newSkill.trim()],
      });
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter((skill) => skill !== skillToRemove),
    });
  };

  const handleExtractSkills = async () => {
    if (!formData.bio) {
      setMessage({ type: 'error', text: 'Please add a bio first' });
      return;
    }

    setExtractingSkills(true);
    try {
      const response = await aiAPI.extractSkills({ text: formData.bio });
      const extractedSkills = response.data.skills;

      // Merge with existing skills
      const uniqueSkills = [...new Set([...formData.skills, ...extractedSkills])];

      setFormData({
        ...formData,
        skills: uniqueSkills,
      });

      setMessage({ type: 'success', text: 'Skills extracted successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to extract skills' });
    } finally {
      setExtractingSkills(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await userAPI.updateProfile(formData);
      updateUser(response.data.user);
      setIsEditing(false);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update profile' });
    } finally {
      setLoading(false);
    }
  };

  const handleConnectWallet = async (type) => {
    try {
      const result = type === 'metamask' ? await connectMetaMask() : await connectPhantom();
      
      if (result.success) {
        await userAPI.updateWallet({
          walletAddress: result.address,
          walletType: type,
        });
        
        setMessage({ type: 'success', text: 'Wallet connected successfully!' });
      } else {
        setMessage({ type: 'error', text: result.error });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to connect wallet' });
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset file input to avoid duplicate selection
    e.target.value = '';

    // Validate file type
    if (!file.name.endsWith('.pdf') && !file.name.endsWith('.txt')) {
      setMessage({ 
        type: 'error', 
        text: 'Please upload a PDF or TXT file' 
      });
      return;
    }

    setUploadingResume(true);
    setParsingResume(true);
    setMessage({ type: 'info', text: 'Uploading and parsing resume with AI...' });

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('resume', file);

      // Upload and parse with backend
      const response = await userAPI.uploadResumePDF(formData);
      const parsedData = response.data.parsedData;

      setMessage({ 
        type: 'success', 
        text: 'Resume parsed successfully! Click "Auto-fill Profile" below.' 
      });

      // Store parsed data for auto-fill
      window.parsedResumeData = parsedData;
      updateUser(response.data.user);
      
    } catch (error) {
      console.error('Resume upload error:', error);
      const errorMsg = error.response?.data?.error || 'Failed to upload/parse resume';
      setMessage({ type: 'error', text: errorMsg });
    } finally {
      setParsingResume(false);
      setUploadingResume(false);
    }
  };

  const handleAutoFillProfile = async () => {
    if (!window.parsedResumeData) {
      setMessage({ type: 'error', text: 'Please upload a resume first' });
      return;
    }

    setLoading(true);
    try {
      const response = await userAPI.autoFillProfile({ parsedData: window.parsedResumeData });
      updateUser(response.data.user);
      
      // Update form data
      setFormData({
        name: response.data.user.name || '',
        bio: response.data.user.bio || '',
        headline: response.data.user.headline || '',
        phone: response.data.user.phone || '',
        linkedinUrl: response.data.user.linkedinUrl || '',
        githubUrl: response.data.user.githubUrl || '',
        portfolioUrl: response.data.user.portfolioUrl || '',
        websiteUrl: response.data.user.websiteUrl || '',
        skills: response.data.user.skills || [],
        location: response.data.user.location || '',
        address: response.data.user.address || { street: '', city: '', state: '', zipCode: '', country: '' },
        experience: response.data.user.experience || [],
        education: response.data.user.education || []
      });

      setMessage({ type: 'success', text: 'Profile auto-filled from resume successfully!' });
      window.parsedResumeData = null; // Clear after use
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to auto-fill profile' });
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateBio = async () => {
    if (!user?.resume?.parsed) {
      setMessage({ type: 'error', text: 'Please upload a resume first to generate bio' });
      return;
    }

    setGeneratingBio(true);
    setMessage({ type: 'info', text: 'AI is generating your professional bio...' });

    try {
      const response = await userAPI.generateBio();
      const generatedBio = response.data.bio;

      setFormData({
        ...formData,
        bio: generatedBio
      });

      setMessage({ type: 'success', text: 'Bio generated successfully!' });
      setIsEditing(true);
    } catch (error) {
      console.error('Generate bio error:', error);
      const errorMsg = error.response?.data?.error || 'Failed to generate bio';
      setMessage({ type: 'error', text: errorMsg });
    } finally {
      setGeneratingBio(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {message.text && (
        <div
          className={`mb-6 p-4 rounded-lg ${
            message.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start flex-1">
            <div className="w-24 h-24 bg-primary-600 rounded-full flex items-center justify-center text-white text-4xl font-bold flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="ml-6 flex-1">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{user?.name}</h1>
              
              {/* Headline - Prominent Display */}
              <div className="mt-2">
                {isEditing ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Professional Headline
                    </label>
                    <input
                      type="text"
                      name="headline"
                      value={formData.headline}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="e.g., Senior Software Engineer | Full Stack Developer"
                    />
                  </div>
                ) : (
                  <p className="text-lg text-gray-600 dark:text-gray-400">
                    {user?.headline || (
                      <span className="italic text-gray-400">Add your professional headline</span>
                    )}
                  </p>
                )}
              </div>

              <p className="text-gray-600 dark:text-gray-400 mt-2">{user?.email}</p>
              {user?.location && (
                <p className="text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {user.location}
                </p>
              )}
            </div>
          </div>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="btn-outline flex-shrink-0"
          >
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>
      </div>

      {/* Resume Upload Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Resume Upload & AI Auto-fill
        </h2>
        <div className="space-y-4">
          {user?.resume?.filename && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <p className="text-blue-700 font-medium">✓ Resume Uploaded</p>
              <p className="text-sm text-blue-600 mt-1">{user.resume.filename}</p>
              <p className="text-xs text-blue-500 mt-1">
                Uploaded on {new Date(user.resume.uploadedAt).toLocaleDateString()}
              </p>
            </div>
          )}
          
          <div className="flex flex-col gap-4">
            <input
              type="file"
              accept=".pdf,.txt"
              onChange={handleResumeUpload}
              className="hidden"
              id="resume-upload"
              disabled={uploadingResume || parsingResume}
            />
            <button
              type="button"
              className={`btn-primary w-full text-center ${uploadingResume || parsingResume ? 'opacity-50 cursor-not-allowed' : ''}`}
              onClick={() => !uploadingResume && !parsingResume && document.getElementById('resume-upload')?.click()}
              disabled={uploadingResume || parsingResume}
            >
              {parsingResume ? '🤖 AI Parsing Resume...' : uploadingResume ? 'Uploading...' : '📤 Upload Resume (PDF or TXT)'}
            </button>
            
            {window.parsedResumeData && (
              <button
                onClick={handleAutoFillProfile}
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? 'Auto-filling...' : '✨ Auto-fill All Profile Fields'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Wallet Connection */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">Web3 Wallet</h2>
        {account ? (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-700 font-medium">✓ Wallet Connected</p>
                <p className="text-sm text-green-600 mt-1">
                  {account.slice(0, 10)}...{account.slice(-8)}
                </p>
                <p className="text-xs text-green-500 mt-1">
                  {walletType === 'metamask' ? 'MetaMask' : 'Phantom Wallet'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Connect your wallet to post jobs and access premium features
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => handleConnectWallet('metamask')}
                disabled={!isMetaMaskInstalled}
                className="flex items-center justify-center px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="font-medium">Connect MetaMask</span>
              </button>
              <button
                onClick={() => handleConnectWallet('phantom')}
                disabled={!isPhantomInstalled}
                className="flex items-center justify-center px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="font-medium">Connect Phantom</span>
              </button>
            </div>
            {!isMetaMaskInstalled && !isPhantomInstalled && (
              <p className="text-sm text-red-600 mt-2">
                Please install MetaMask or Phantom wallet extension
              </p>
            )}
          </div>
        )}
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Bio */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">About</h2>
            {isEditing && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleGenerateBio}
                  disabled={generatingBio}
                  className="text-sm btn-primary"
                >
                  {generatingBio ? '🤖 Generating...' : '🤖 AI Generate Bio'}
                </button>
                <button
                  type="button"
                  onClick={handleExtractSkills}
                  disabled={extractingSkills}
                  className="text-sm btn-outline"
                >
                  {extractingSkills ? 'Extracting...' : '✨ AI Extract Skills'}
                </button>
              </div>
            )}
          </div>
          {isEditing ? (
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              className="textarea-field h-32"
              placeholder="Tell us about yourself, your experience, and what you're looking for..."
            />
          ) : (
            <p className="text-gray-700 dark:text-gray-300">
              {user?.bio || 'No bio added yet. Click Edit Profile to add one.'}
            </p>
          )}
        </div>

        {/* Skills */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">Skills</h2>
          {isEditing && (
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                className="input-field flex-1"
                placeholder="Add a skill (e.g., JavaScript, Leadership)"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="btn-primary"
              >
                Add
              </button>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {formData.skills.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400">No skills added yet</p>
            ) : (
              formData.skills.map((skill, index) => (
                <span
                  key={index}
                  className="badge badge-primary flex items-center gap-2"
                >
                  {skill}
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="text-primary-600 hover:text-primary-800"
                    >
                      ×
                    </button>
                  )}
                </span>
              ))
            )}
          </div>
        </div>

        {/* Additional Info */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">Contact Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Full Name *
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              ) : (
                <p className="text-gray-700 dark:text-gray-300">{user?.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email
              </label>
              <p className="text-gray-700 dark:text-gray-300">{user?.email}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Phone Number
              </label>
              {isEditing ? (
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="+1 (555) 123-4567"
                />
              ) : (
                <p className="text-gray-700 dark:text-gray-300">{user?.phone || 'Not specified'}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Current Location
              </label>
              {isEditing ? (
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="e.g., San Francisco, CA"
                />
              ) : (
                <p className="text-gray-700 dark:text-gray-300">{user?.location || 'Not specified'}</p>
              )}
            </div>
          </div>

          {isEditing && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-3">Full Address (Optional)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Street Address
                  </label>
                  <input
                    type="text"
                    name="address.street"
                    value={formData.address.street}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="123 Main St, Apt 4B"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    City
                  </label>
                  <input
                    type="text"
                    name="address.city"
                    value={formData.address.city}
                    onChange={handleChange}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    State/Province
                  </label>
                  <input
                    type="text"
                    name="address.state"
                    value={formData.address.state}
                    onChange={handleChange}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    ZIP/Postal Code
                  </label>
                  <input
                    type="text"
                    name="address.zipCode"
                    value={formData.address.zipCode}
                    onChange={handleChange}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Country
                  </label>
                  <input
                    type="text"
                    name="address.country"
                    value={formData.address.country}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="e.g., United States"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Resume Display - View Mode Only */}
        {!isEditing && user?.resume && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Resume
            </h2>
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 dark:text-white">{user.resume.filename}</p>
                    {user.resume.uploadedAt && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Uploaded {new Date(user.resume.uploadedAt).toLocaleDateString()}
                      </p>
                    )}
                    {user.resume.parsed && (
                      <div className="mt-3 space-y-2">
                        {user.resume.parsed.skills && user.resume.parsed.skills.length > 0 && (
                          <div>
                            <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Parsed Skills:</p>
                            <div className="flex flex-wrap gap-1">
                              {user.resume.parsed.skills.slice(0, 10).map((skill, idx) => (
                                <span key={idx} className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                                  {skill}
                                </span>
                              ))}
                              {user.resume.parsed.skills.length > 10 && (
                                <span className="text-xs text-gray-500 dark:text-gray-400">+{user.resume.parsed.skills.length - 10} more</span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                {user.resume.url && (
                  <a
                    href={user.resume.url}
                    download={user.resume.filename}
                    className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Download
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Profile Links */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">Professional Links</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                LinkedIn Profile
              </label>
              {isEditing ? (
                <input
                  type="url"
                  name="linkedinUrl"
                  value={formData.linkedinUrl}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="https://linkedin.com/in/your-profile"
                />
              ) : (
                <p className="text-gray-700 dark:text-gray-300">
                  {user?.linkedinUrl ? (
                    <a
                      href={user.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:underline"
                    >
                      {user.linkedinUrl} →
                    </a>
                  ) : (
                    'Not specified'
                  )}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                GitHub Profile
              </label>
              {isEditing ? (
                <input
                  type="url"
                  name="githubUrl"
                  value={formData.githubUrl}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="https://github.com/username"
                />
              ) : (
                <p className="text-gray-700 dark:text-gray-300">
                  {user?.githubUrl ? (
                    <a
                      href={user.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:underline"
                    >
                      {user.githubUrl} →
                    </a>
                  ) : (
                    'Not specified'
                  )}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Portfolio Website
              </label>
              {isEditing ? (
                <input
                  type="url"
                  name="portfolioUrl"
                  value={formData.portfolioUrl}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="https://yourportfolio.com"
                />
              ) : (
                <p className="text-gray-700 dark:text-gray-300">
                  {user?.portfolioUrl ? (
                    <a
                      href={user.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:underline"
                    >
                      {user.portfolioUrl} →
                    </a>
                  ) : (
                    'Not specified'
                  )}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Personal Website
              </label>
              {isEditing ? (
                <input
                  type="url"
                  name="websiteUrl"
                  value={formData.websiteUrl}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="https://yourwebsite.com"
                />
              ) : (
                <p className="text-gray-700 dark:text-gray-300">
                  {user?.websiteUrl ? (
                    <a
                      href={user.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:underline"
                    >
                      {user.websiteUrl} →
                    </a>
                  ) : (
                    'Not specified'
                  )}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Experience Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Work Experience</h2>
            {isEditing && (
              <button
                type="button"
                onClick={handleAddExperience}
                className="btn-outline text-sm"
              >
                + Add Experience
              </button>
            )}
          </div>
          {formData.experience.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400">No experience added yet</p>
          ) : (
            <div className="space-y-4">
              {formData.experience.map((exp, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <h3 className="font-medium text-gray-900 dark:text-white">Experience #{index + 1}</h3>
                        <button
                          type="button"
                          onClick={() => handleRemoveExperience(index)}
                          className="text-red-600 hover:text-red-700"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={exp.title}
                          onChange={(e) => handleExperienceChange(index, 'title', e.target.value)}
                          className="input-field"
                          placeholder="Job Title *"
                        />
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => handleExperienceChange(index, 'company', e.target.value)}
                          className="input-field"
                          placeholder="Company *"
                        />
                        <input
                          type="text"
                          value={exp.location}
                          onChange={(e) => handleExperienceChange(index, 'location', e.target.value)}
                          className="input-field"
                          placeholder="Location"
                        />
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={exp.current}
                            onChange={(e) => handleExperienceChange(index, 'current', e.target.checked)}
                            className="rounded"
                          />
                          <label className="text-sm">Current Position</label>
                        </div>
                        <input
                          type="text"
                          value={exp.startDate}
                          onChange={(e) => handleExperienceChange(index, 'startDate', e.target.value)}
                          className="input-field"
                          placeholder="Start Date (e.g., Jan 2020)"
                        />
                        {!exp.current && (
                          <input
                            type="text"
                            value={exp.endDate}
                            onChange={(e) => handleExperienceChange(index, 'endDate', e.target.value)}
                            className="input-field"
                            placeholder="End Date (e.g., Dec 2022)"
                          />
                        )}
                      </div>
                      <textarea
                        value={exp.description}
                        onChange={(e) => handleExperienceChange(index, 'description', e.target.value)}
                        className="textarea-field h-24"
                        placeholder="Describe your responsibilities and achievements..."
                      />
                    </div>
                  ) : (
                    <div>
                      <h3 className="font-semibold text-lg text-gray-900 dark:text-white">{exp.title}</h3>
                      <p className="text-primary-600 font-medium">{exp.company}</p>
                      {exp.location && <p className="text-sm text-gray-600 dark:text-gray-400">{exp.location}</p>}
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                      </p>
                      {exp.description && (
                        <p className="text-gray-700 dark:text-gray-300 mt-2 whitespace-pre-wrap">{exp.description}</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Education Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Education</h2>
            {isEditing && (
              <button
                type="button"
                onClick={handleAddEducation}
                className="btn-outline text-sm"
              >
                + Add Education
              </button>
            )}
          </div>
          {formData.education.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400">No education added yet</p>
          ) : (
            <div className="space-y-4">
              {formData.education.map((edu, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <h3 className="font-medium text-gray-900 dark:text-white">Education #{index + 1}</h3>
                        <button
                          type="button"
                          onClick={() => handleRemoveEducation(index)}
                          className="text-red-600 hover:text-red-700"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => handleEducationChange(index, 'degree', e.target.value)}
                          className="input-field"
                          placeholder="Degree *"
                        />
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => handleEducationChange(index, 'institution', e.target.value)}
                          className="input-field"
                          placeholder="Institution *"
                        />
                        <input
                          type="text"
                          value={edu.fieldOfStudy}
                          onChange={(e) => handleEducationChange(index, 'fieldOfStudy', e.target.value)}
                          className="input-field"
                          placeholder="Field of Study"
                        />
                        <input
                          type="text"
                          value={edu.location}
                          onChange={(e) => handleEducationChange(index, 'location', e.target.value)}
                          className="input-field"
                          placeholder="Location"
                        />
                        <input
                          type="text"
                          value={edu.startYear}
                          onChange={(e) => handleEducationChange(index, 'startYear', e.target.value)}
                          className="input-field"
                          placeholder="Start Year (e.g., 2016)"
                        />
                        <input
                          type="text"
                          value={edu.endYear}
                          onChange={(e) => handleEducationChange(index, 'endYear', e.target.value)}
                          className="input-field"
                          placeholder="End Year (e.g., 2020)"
                        />
                        <input
                          type="text"
                          value={edu.gpa}
                          onChange={(e) => handleEducationChange(index, 'gpa', e.target.value)}
                          className="input-field"
                          placeholder="GPA (Optional)"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <h3 className="font-semibold text-lg text-gray-900 dark:text-white">{edu.degree}</h3>
                      <p className="text-primary-600 font-medium">{edu.institution}</p>
                      {edu.fieldOfStudy && <p className="text-sm text-gray-600 dark:text-gray-400">{edu.fieldOfStudy}</p>}
                      {edu.location && <p className="text-sm text-gray-600 dark:text-gray-400">{edu.location}</p>}
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {edu.startYear} - {edu.endYear}
                      </p>
                      {edu.gpa && <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">GPA: {edu.gpa}</p>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Posts Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Posts</h2>
            {userPosts.length > 0 && (
              <Link 
                to={`/profile/${user._id}/posts`}
                className="text-primary-600 hover:text-primary-700 font-medium text-sm"
              >
                See all posts →
              </Link>
            )}
          </div>

          {userPosts.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9.5a2.5 2.5 0 00-2.5-2.5H15" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No posts yet</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">Share your thoughts and ideas with your network</p>
              <Link to="/feed" className="btn-primary inline-block">
                Create your first post
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {userPosts.map((post) => (
                <div key={post._id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-gray-300 dark:border-gray-600 transition-colors">
                  <p className="text-gray-900 dark:text-white whitespace-pre-wrap mb-3 line-clamp-3">{post.content}</p>
                  
                  {/* Post Images */}
                  {post.images && post.images.length > 0 && (
                    <div className={`grid gap-2 mb-3 ${post.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                      {post.images.slice(0, 4).map((image, index) => (
                        <div key={index} className="relative">
                          <img
                            src={image}
                            alt={`Post ${index + 1}`}
                            className="w-full h-48 object-cover rounded-lg"
                          />
                          {index === 3 && post.images.length > 4 && (
                            <div className="absolute inset-0 bg-black bg-opacity-60 rounded-lg flex items-center justify-center">
                              <span className="text-white text-2xl font-bold">+{post.images.length - 4}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center space-x-4">
                      <span className="flex items-center space-x-1">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                        </svg>
                        <span>{post.likes.length}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        <span>{post.comments.length}</span>
                      </span>
                    </div>
                    <span className="text-gray-500 dark:text-gray-400">
                      {new Date(post.createdAt).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Save Button */}
        {isEditing && (
          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

export default Profile;
