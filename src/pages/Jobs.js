import { memo, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { aiAPI, jobAPI } from '../utils/api';

const Jobs = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matchScores, setMatchScores] = useState({});
  const [filters, setFilters] = useState({
    search: '',
    skills: '',
    location: '',
    jobType: '',
    workMode: '',
    timeFilter: '', // New: '1h', '24h', 'week', 'month'
    sort: '-createdAt', // New: sorting option
  });

  useEffect(() => {
    fetchJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchJobs = async () => {
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.skills) params.skills = filters.skills;
      if (filters.location) params.location = filters.location;
      if (filters.jobType) params.jobType = filters.jobType;
      if (filters.workMode) params.workMode = filters.workMode;
      if (filters.timeFilter) params.timeFilter = filters.timeFilter;
      if (filters.sort) params.sort = filters.sort;

      const response = await jobAPI.getAllJobs(params);
      const fetchedJobs = response.data.jobs;
      setJobs(fetchedJobs);

      // Fetch match scores for each job
      if (user && fetchedJobs.length > 0) {
        console.log('Fetching AI match scores for', fetchedJobs.length, 'jobs...');
        const scores = {};
        await Promise.all(
          fetchedJobs.slice(0, 10).map(async (job) => { // Limit to first 10 for performance
            try {
              console.log('Requesting match for job:', job._id, job.title);
              const matchRes = await aiAPI.getJobMatch({ jobId: job._id });
              console.log('Match response for', job.title, ':', matchRes.data);
              scores[job._id] = matchRes.data.matchData;
            } catch (error) {
              console.error(`Match error for job ${job._id} (${job.title}):`, error.response?.data || error.message);
            }
          })
        );
        console.log('All match scores fetched:', scores);
        setMatchScores(scores);
      }
    } catch (error) {
      console.error('Fetch jobs error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const getMatchBadge = (jobId) => {
    const match = matchScores[jobId];
    if (!match || !match.matchCategory) return null;

    const badgeStyles = {
      'Gold Match': 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white',
      'Strong Match': 'bg-gradient-to-r from-blue-500 to-blue-700 text-white',
      'Good Match': 'bg-green-100 text-green-800',
      'Partial Match': 'bg-gray-100 text-gray-700'
    };

    return (
      <span className={`text-xs font-bold px-3 py-1 rounded-full ${badgeStyles[match.matchCategory] || 'bg-gray-100 text-gray-700'}`}>
        {match.matchScore}% {match.matchCategory}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center py-20">
          <div className="spinner mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading jobs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Browse Jobs</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">{jobs.length} opportunities available</p>
        </div>
        <Link to="/post-job" className="btn-primary">
          Post a Job
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 sticky top-20">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Filters</h2>

            <form onSubmit={handleSearch} className="space-y-4">
              {/* Time Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Posted
                </label>
                <select
                  name="timeFilter"
                  value={filters.timeFilter}
                  onChange={handleFilterChange}
                  className="input-field text-sm"
                >
                  <option value="">Any time</option>
                  <option value="1h">Last 1 hour</option>
                  <option value="24h">Last 24 hours</option>
                  <option value="week">Last week</option>
                  <option value="month">Last month</option>
                </select>
              </div>

              {/* Sort Order */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Sort by
                </label>
                <select
                  name="sort"
                  value={filters.sort}
                  onChange={handleFilterChange}
                  className="input-field text-sm"
                >
                  <option value="-createdAt">Most Recent</option>
                  <option value="createdAt">Oldest First</option>
                  <option value="-views">Most Viewed</option>
                  <option value="-applicants">Most Applied</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Search
                </label>
                <input
                  type="text"
                  name="search"
                  value={filters.search}
                  onChange={handleFilterChange}
                  className="input-field text-sm"
                  placeholder="Keywords..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={filters.location}
                  onChange={handleFilterChange}
                  className="input-field text-sm"
                  placeholder="City, State"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Skills
                </label>
                <input
                  type="text"
                  name="skills"
                  value={filters.skills}
                  onChange={handleFilterChange}
                  className="input-field text-sm"
                  placeholder="e.g., React, Python"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Job Type
                </label>
                <select
                  name="jobType"
                  value={filters.jobType}
                  onChange={handleFilterChange}
                  className="input-field text-sm"
                >
                  <option value="">All Types</option>
                  <option value="full-time">Full Time</option>
                  <option value="part-time">Part Time</option>
                  <option value="contract">Contract</option>
                  <option value="freelance">Freelance</option>
                  <option value="internship">Internship</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Work Mode
                </label>
                <select
                  name="workMode"
                  value={filters.workMode}
                  onChange={handleFilterChange}
                  className="input-field text-sm"
                >
                  <option value="">All Modes</option>
                  <option value="remote">Remote</option>
                  <option value="onsite">On-site</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>

              <button type="submit" className="w-full btn-primary text-sm">
                Apply Filters
              </button>

              <button
                type="button"
                onClick={() => {
                  setFilters({
                    search: '',
                    skills: '',
                    location: '',
                    jobType: '',
                    workMode: '',
                    timeFilter: '',
                    sort: '-createdAt',
                  });
                  fetchJobs();
                }}
                className="w-full btn-secondary text-sm"
              >
                Clear Filters
              </button>
            </form>
          </div>
        </div>

        {/* Jobs List */}
        <div className="lg:col-span-3">
          {jobs.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-12 text-center">
              <svg
                className="w-16 h-16 text-gray-400 dark:text-gray-500 mx-auto mb-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-2">No jobs found</p>
              <p className="text-gray-500 dark:text-gray-500">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <Link
                  key={job._id}
                  to={`/jobs/${job._id}`}
                  className="block bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                          {job.title}
                        </h3>
                        {getMatchBadge(job._id)}
                      </div>
                      <p className="text-lg text-gray-700 dark:text-gray-300">{job.company}</p>
                    </div>
                    {job.paymentVerified && (
                      <span className="badge badge-success flex-shrink-0 ml-2">✓ Verified</span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-3 mb-4 text-sm text-gray-600 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      {job.jobType.replace('-', ' ')}
                    </span>
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                      </svg>
                      {job.workMode}
                    </span>
                    {job.salary && job.salary.min && job.salary.max && (
                      <span className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        ${job.salary.min.toLocaleString()} - ${job.salary.max.toLocaleString()} / {job.salary.period}
                      </span>
                    )}
                  </div>

                  <p className="text-gray-700 dark:text-gray-300 mb-4 line-clamp-2">
                    {job.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {job.skills.slice(0, 5).map((skill, idx) => (
                      <span
                        key={idx}
                        className="text-sm bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-3 py-1 rounded-full"
                      >
                        {skill}
                      </span>
                    ))}
                    {job.skills.length > 5 && (
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        +{job.skills.length - 5} more
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                    <span>
                      Posted by {job.postedBy?.name}
                    </span>
                    <span>
                      {job.applicants?.length || 0} applicants
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(Jobs);
