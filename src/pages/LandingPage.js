import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <nav className="bg-white dark:bg-gray-800 dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <span className="text-3xl font-bold text-primary-600 dark:text-primary-400">JobHub</span>
            <div className="space-x-4">
              <Link to="/login" className="btn-outline">
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {/* Hero */}
        <div className="text-center mb-20">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white dark:text-white mb-6">
            Connect, Work, and Grow
            <span className="block text-primary-600 dark:text-primary-400 mt-2">
              with Web3 & AI
            </span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 dark:text-gray-400 mb-8 max-w-3xl mx-auto">
            The next-generation job and networking platform powered by blockchain
            payments and intelligent AI matching. Find your dream job or hire top
            talent seamlessly.
          </p>
          <div className="flex justify-center space-x-4">
            <Link to="/register" className="btn-primary text-lg px-8 py-3">
              Start Free
            </Link>
            <Link to="/login" className="btn-outline text-lg px-8 py-3">
              Explore Jobs
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mb-20">
          <div className="bg-white dark:bg-gray-800 dark:bg-gray-800 p-8 rounded-xl shadow-lg card-hover">
            <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/40 rounded-lg flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6 text-primary-600 dark:text-primary-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white dark:text-white mb-2">AI-Powered Matching</h3>
            <p className="text-gray-600 dark:text-gray-400 dark:text-gray-400">
              Get intelligent job recommendations based on your skills, experience,
              and career goals using advanced AI algorithms.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 dark:bg-gray-800 p-8 rounded-xl shadow-lg card-hover">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/40 rounded-lg flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6 text-green-600 dark:text-green-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white dark:text-white mb-2">Web3 Payments</h3>
            <p className="text-gray-600 dark:text-gray-400 dark:text-gray-400">
              Secure, transparent blockchain payments via MetaMask or Phantom. Pay
              platform fees with ETH, MATIC, or SOL tokens.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 dark:bg-gray-800 p-8 rounded-xl shadow-lg card-hover">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/40 rounded-lg flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6 text-purple-600 dark:text-purple-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white dark:text-white mb-2">Smart Features</h3>
            <p className="text-gray-600 dark:text-gray-400 dark:text-gray-400">
              Auto skill extraction, cover letter generation, job description
              enhancement, and personalized career suggestions.
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-white dark:bg-gray-800 dark:bg-gray-800 rounded-xl shadow-lg p-10 mb-20">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">10K+</div>
              <div className="text-gray-600 dark:text-gray-400 dark:text-gray-400">Active Users</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">5K+</div>
              <div className="text-gray-600 dark:text-gray-400 dark:text-gray-400">Job Listings</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">98%</div>
              <div className="text-gray-600 dark:text-gray-400 dark:text-gray-400">Match Accuracy</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">24/7</div>
              <div className="text-gray-600 dark:text-gray-400 dark:text-gray-400">AI Support</div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="bg-gradient-to-r from-primary-600 to-blue-600 rounded-xl shadow-2xl p-12 text-center text-white">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Transform Your Career?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of professionals already using JobHub
          </p>
          <Link
            to="/register"
            className="inline-block bg-white dark:bg-gray-800 text-primary-600 px-10 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 dark:hover:bg-gray-600 dark:bg-gray-700 transition-colors"
          >
            Create Free Account
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-10 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-2xl font-bold text-primary-400">JobHub</span>
            <p className="mt-4 text-gray-400">
              © 2024 JobHub. All rights reserved.
            </p>
            <p className="mt-2 text-gray-400">
              Powered by Web3 & AI Technology
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
