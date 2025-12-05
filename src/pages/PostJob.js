import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import { aiAPI, jobAPI, paymentAPI } from '../utils/api';

const PostJob = () => {
  const navigate = useNavigate();
  const { account, walletType, connectMetaMask, connectPhantom, sendEthPayment, sendSolPayment } = useWeb3();

  const [step, setStep] = useState(1); // 1: Form, 2: Payment, 3: Success
  const [loading, setLoading] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const [fees, setFees] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    company: '',
    location: '',
    jobType: 'full-time',
    workMode: 'remote',
    skills: [],
    experienceLevel: 'mid',
    salary: {
      min: '',
      max: '',
      currency: 'USD',
      period: 'year',
    },
  });

  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    fetchFees();
  }, []);

  const fetchFees = async () => {
    try {
      const response = await paymentAPI.getFees();
      setFees(response.data);
    } catch (error) {
      console.error('Fetch fees error:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('salary.')) {
      const salaryField = name.split('.')[1];
      setFormData({
        ...formData,
        salary: {
          ...formData.salary,
          [salaryField]: value,
        },
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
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

  const handleEnhanceDescription = async () => {
    if (!formData.title || !formData.description) {
      setMessage({ type: 'error', text: 'Please add title and description first' });
      return;
    }

    setEnhancing(true);
    try {
      const response = await aiAPI.enhanceJobDescription({
        title: formData.title,
        description: formData.description,
      });

      setFormData({
        ...formData,
        description: response.data.enhancedDescription,
      });

      setMessage({ type: 'success', text: 'Description enhanced with AI!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to enhance description' });
    } finally {
      setEnhancing(false);
    }
  };

  const handleSubmitForm = (e) => {
    e.preventDefault();

    if (!formData.title || !formData.description || !formData.company || !formData.location) {
      setMessage({ type: 'error', text: 'Please fill in all required fields' });
      return;
    }

    if (formData.skills.length === 0) {
      setMessage({ type: 'error', text: 'Please add at least one skill' });
      return;
    }

    setStep(2); // Move to payment step
  };

  const handlePayment = async () => {
    if (!account) {
      setMessage({ type: 'error', text: 'Please connect your wallet first' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      let paymentResult;
      let blockchain;

      if (walletType === 'metamask') {
        // Ethereum/Polygon payment
        const adminWallet = fees.ethereum.adminWallet;
        const amount = fees.ethereum.amount;

        paymentResult = await sendEthPayment(adminWallet, amount);
        blockchain = 'ethereum';
      } else {
        // Solana payment
        const adminWallet = fees.solana.adminWallet;
        const amount = fees.solana.amount;

        paymentResult = await sendSolPayment(adminWallet, amount);
        blockchain = 'solana';
      }

      if (!paymentResult.success) {
        setMessage({ type: 'error', text: paymentResult.error });
        setLoading(false);
        return;
      }

      // Verify payment on backend
      const verifyData = {
        transactionHash: paymentResult.transactionHash || paymentResult.signature,
        blockchain,
        fromAddress: account,
      };

      if (blockchain === 'solana') {
        await paymentAPI.verifySolPayment(verifyData);
      } else {
        await paymentAPI.verifyEthPayment(verifyData);
      }

      // Create job posting
      const jobData = {
        ...formData,
        transactionHash: paymentResult.transactionHash || paymentResult.signature,
        blockchain,
      };

      await jobAPI.createJob(jobData);

      setStep(3); // Success
      setMessage({ type: 'success', text: 'Job posted successfully!' });
    } catch (error) {
      console.error('Payment/Job posting error:', error);
      setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to post job' });
    } finally {
      setLoading(false);
    }
  };

  const renderFormStep = () => (
    <form onSubmit={handleSubmitForm} className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Job Details</h2>
          <button
            type="button"
            onClick={handleEnhanceDescription}
            disabled={enhancing}
            className="text-sm btn-outline"
          >
            {enhancing ? 'Enhancing...' : '✨ AI Enhance'}
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Job Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="input-field"
              placeholder="e.g., Senior Full Stack Developer"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Company *
            </label>
            <input
              type="text"
              name="company"
              value={formData.company}
              onChange={handleChange}
              className="input-field"
              placeholder="Company name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Job Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="textarea-field h-40"
              placeholder="Describe the role, responsibilities, and requirements..."
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Location *
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., San Francisco, CA"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Job Type *
              </label>
              <select
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
                className="input-field"
              >
                <option value="full-time">Full Time</option>
                <option value="part-time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="freelance">Freelance</option>
                <option value="internship">Internship</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Work Mode *
              </label>
              <select
                name="workMode"
                value={formData.workMode}
                onChange={handleChange}
                className="input-field"
              >
                <option value="remote">Remote</option>
                <option value="onsite">On-site</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Experience Level
              </label>
              <select
                name="experienceLevel"
                value={formData.experienceLevel}
                onChange={handleChange}
                className="input-field"
              >
                <option value="entry">Entry Level</option>
                <option value="mid">Mid Level</option>
                <option value="senior">Senior Level</option>
                <option value="lead">Lead Level</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Salary Range (Optional)
            </label>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="number"
                name="salary.min"
                value={formData.salary.min}
                onChange={handleChange}
                className="input-field"
                placeholder="Min"
              />
              <input
                type="number"
                name="salary.max"
                value={formData.salary.max}
                onChange={handleChange}
                className="input-field"
                placeholder="Max"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Required Skills *</h2>
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
            className="input-field flex-1"
            placeholder="Add a skill (e.g., React, Python)"
          />
          <button
            type="button"
            onClick={handleAddSkill}
            className="btn-primary"
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.skills.map((skill, index) => (
            <span
              key={index}
              className="badge badge-primary flex items-center gap-2"
            >
              {skill}
              <button
                type="button"
                onClick={() => handleRemoveSkill(skill)}
                className="text-primary-600 hover:text-primary-800"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        {formData.skills.length === 0 && (
          <p className="text-sm text-red-600 mt-2">Please add at least one skill</p>
        )}
      </div>

      <div className="flex justify-end gap-4">
        <button
          type="button"
          onClick={() => navigate('/jobs')}
          className="btn-secondary"
        >
          Cancel
        </button>
        <button type="submit" className="btn-primary">
          Continue to Payment →
        </button>
      </div>
    </form>
  );

  const renderPaymentStep = () => (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Payment Required</h2>
        <p className="text-gray-700 dark:text-gray-300 mb-6">
          To post your job and ensure quality listings, a small platform fee is required.
          This payment is processed securely via blockchain.
        </p>

        {!account ? (
          <div>
            <p className="text-gray-700 dark:text-gray-300 mb-4 font-medium">
              Please connect your wallet to proceed:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={connectMetaMask}
                className="flex items-center justify-center px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary-500 transition-colors"
              >
                <span className="font-medium">Connect MetaMask</span>
              </button>
              <button
                onClick={connectPhantom}
                className="flex items-center justify-center px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:border-primary-500 transition-colors"
              >
                <span className="font-medium">Connect Phantom</span>
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <p className="text-green-700 font-medium">✓ Wallet Connected</p>
              <p className="text-sm text-green-600 mt-1">
                {account.slice(0, 10)}...{account.slice(-8)}
              </p>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-700 dark:text-gray-300">Platform Fee:</span>
                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                  {walletType === 'metamask'
                    ? `${fees?.ethereum?.amount} ETH`
                    : `${fees?.solana?.amount} SOL`}
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                This fee helps us maintain the platform and verify job postings.
              </p>
            </div>

            <button
              onClick={handlePayment}
              disabled={loading}
              className="w-full btn-primary py-3 text-lg font-semibold disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <div className="spinner mr-2"></div>
                  Processing Payment...
                </span>
              ) : (
                'Pay & Post Job'
              )}
            </button>
          </div>
        )}
      </div>

      <div className="flex justify-start">
        <button
          onClick={() => setStep(1)}
          disabled={loading}
          className="btn-secondary disabled:opacity-50"
        >
          ← Back to Form
        </button>
      </div>
    </div>
  );

  const renderSuccessStep = () => (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-12 text-center">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <svg
          className="w-10 h-10 text-green-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>
      <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4 flex items-center justify-center gap-2">
        Job Posted Successfully!
        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </h2>
      <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
        Your job posting is now live and visible to thousands of candidates.
      </p>
      <div className="flex justify-center gap-4">
        <button
          onClick={() => navigate('/jobs')}
          className="btn-primary"
        >
          View All Jobs
        </button>
        <button
          onClick={() => navigate('/dashboard')}
          className="btn-outline"
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Post a Job</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Find the perfect candidate for your role
        </p>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-center">
          <div className="flex items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step >= 1
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              1
            </div>
            <div
              className={`w-24 h-1 ${
                step >= 2 ? 'bg-primary-600' : 'bg-gray-200'
              }`}
            />
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step >= 2
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              2
            </div>
            <div
              className={`w-24 h-1 ${
                step >= 3 ? 'bg-primary-600' : 'bg-gray-200'
              }`}
            />
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step >= 3
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              3
            </div>
          </div>
        </div>
        <div className="flex justify-between mt-2 text-sm text-gray-600 dark:text-gray-400">
          <span className="text-center" style={{ width: '33%' }}>
            Job Details
          </span>
          <span className="text-center" style={{ width: '33%' }}>
            Payment
          </span>
          <span className="text-center" style={{ width: '33%' }}>
            Complete
          </span>
        </div>
      </div>

      {/* Messages */}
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

      {/* Render current step */}
      {step === 1 && renderFormStep()}
      {step === 2 && renderPaymentStep()}
      {step === 3 && renderSuccessStep()}
    </div>
  );
};

export default PostJob;
