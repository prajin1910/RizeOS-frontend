import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { jobAPI, userAPI } from '../utils/api';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState({
    people: [],
    jobs: [],
    totalPeople: 0,
    totalJobs: 0
  });

  useEffect(() => {
    if (query) {
      performSearch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, activeTab]);

  const performSearch = async () => {
    setLoading(true);
    try {
      const [peopleRes, jobsRes] = await Promise.all([
        userAPI.searchUsers({ query }),
        jobAPI.getAllJobs({ search: query })
      ]);

      setResults({
        people: peopleRes.data.users || [],
        jobs: jobsRes.data.jobs || [],
        totalPeople: peopleRes.data.count || 0,
        totalJobs: jobsRes.data.jobs?.length || 0
      });
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredResults = () => {
    switch (activeTab) {
      case 'people':
        return { people: results.people, jobs: [] };
      case 'jobs':
        return { people: [], jobs: results.jobs };
      default:
        return results;
    }
  };

  const currentResults = filteredResults();

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 dark:border-primary-400"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white dark:text-white">
          Search results for "{query}"
        </h1>
        <p className="text-gray-600 dark:text-gray-400 dark:text-gray-400 mt-1">
          {results.totalPeople + results.totalJobs} results found
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white dark:bg-gray-800 dark:bg-gray-800 rounded-lg shadow-sm mb-6">
        <div className="flex border-b border-gray-200 dark:border-gray-700 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'all'
                ? 'border-primary-600 dark:border-primary-400 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
            }`}
          >
            All ({results.totalPeople + results.totalJobs})
          </button>
          <button
            onClick={() => setActiveTab('people')}
            className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'people'
                ? 'border-primary-600 dark:border-primary-400 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
            }`}
          >
            People ({results.totalPeople})
          </button>
          <button
            onClick={() => setActiveTab('jobs')}
            className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'jobs'
                ? 'border-primary-600 dark:border-primary-400 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
            }`}
          >
            Jobs ({results.totalJobs})
          </button>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-6">
        {/* People Results */}
        {(activeTab === 'all' || activeTab === 'people') && currentResults.people.length > 0 && (
          <div>
            {activeTab === 'all' && (
              <h2 className="text-xl font-bold text-gray-900 dark:text-white dark:text-white mb-4">People</h2>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {currentResults.people.map((person) => (
                <Link
                  key={person._id}
                  to={`/profile/${person._id}`}
                  className="bg-white dark:bg-gray-800 dark:bg-gray-800 rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      {person.profilePicture ? (
                        <img
                          src={person.profilePicture}
                          alt={person.name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-semibold text-xl">
                          {person.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 dark:text-white dark:text-white truncate">{person.name}</h3>
                      {person.headline && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 dark:text-gray-400 line-clamp-2 mt-1">{person.headline}</p>
                      )}
                      {person.location && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-400 mt-1 flex items-center">
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          {person.location}
                        </p>
                      )}
                      {person.skills && person.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {person.skills.slice(0, 3).map((skill, idx) => (
                            <span
                              key={idx}
                              className="text-xs px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Jobs Results */}
        {(activeTab === 'all' || activeTab === 'jobs') && currentResults.jobs.length > 0 && (
          <div>
            {activeTab === 'all' && (
              <h2 className="text-xl font-bold text-gray-900 dark:text-white dark:text-white mb-4 mt-8">Jobs</h2>
            )}
            <div className="space-y-4">
              {currentResults.jobs.map((job) => (
                <Link
                  key={job._id}
                  to={`/jobs/${job._id}`}
                  className="bg-white dark:bg-gray-800 dark:bg-gray-800 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow block"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white dark:text-white hover:text-primary-600 dark:hover:text-primary-400">
                        {job.title}
                      </h3>
                      <p className="text-primary-600 dark:text-primary-400 font-medium mt-1">{job.company}</p>
                      <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400 dark:text-gray-400">
                        <span className="flex items-center">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          {job.location}
                        </span>
                        <span className="flex items-center capitalize">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          {job.jobType.replace('-', ' ')}
                        </span>
                        <span className="flex items-center capitalize">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                          </svg>
                          {job.workMode}
                        </span>
                      </div>
                      {job.skills && job.skills.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {job.skills.slice(0, 5).map((skill, idx) => (
                            <span
                              key={idx}
                              className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 dark:bg-gray-700 text-gray-700 dark:text-gray-300 dark:text-gray-300 rounded"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    {job.matchScore && (
                      <div className="ml-4 flex-shrink-0">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-bold text-lg">
                          {job.matchScore}%
                        </div>
                        <p className="text-xs text-center text-gray-600 dark:text-gray-400 dark:text-gray-400 mt-1">Match</p>
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* No Results */}
        {currentResults.people.length === 0 && currentResults.jobs.length === 0 && (
          <div className="bg-white dark:bg-gray-800 dark:bg-gray-800 rounded-lg shadow-md p-12 text-center">
            <svg className="w-16 h-16 text-gray-400 dark:text-gray-500 dark:text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white dark:text-white mb-2">No results found</h3>
            <p className="text-gray-600 dark:text-gray-400 dark:text-gray-400">
              Try searching with different keywords or check your spelling
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResults;
