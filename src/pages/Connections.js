import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { userAPI } from '../utils/api';

const Connections = () => {
  const [connections, setConnections] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('connections'); // 'connections' or 'suggestions'
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [connectionsRes, suggestionsRes] = await Promise.all([
        userAPI.getConnections(),
        userAPI.getSuggestedConnections(),
      ]);

      setConnections(connectionsRes.data.connections || []);
      setSuggestions(suggestionsRes.data.suggestions || []);
    } catch (error) {
      console.error('Fetch connections error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (userId) => {
    try {
      await userAPI.connect(userId);
      // Move from suggestions to connections
      const connectedUser = suggestions.find(s => s._id === userId);
      if (connectedUser) {
        setConnections([...connections, connectedUser]);
        setSuggestions(suggestions.filter(s => s._id !== userId));
      }
    } catch (error) {
      console.error('Connect error:', error);
    }
  };

  const handleDisconnect = async (userId) => {
    if (!window.confirm('Are you sure you want to disconnect?')) return;

    try {
      await userAPI.disconnect(userId);
      setConnections(connections.filter(c => c._id !== userId));
    } catch (error) {
      console.error('Disconnect error:', error);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearching(true);
    try {
      const response = await userAPI.searchUsers({ query: searchQuery });
      // Backend already filters out current user
      setSearchResults(response.data.users || []);
      setActiveTab('search');
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="text-center py-20">
          <div className="spinner mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading connections...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Network</h1>
        <p className="text-gray-600 mt-2">Grow and manage your professional network</p>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <form onSubmit={handleSearch} className="flex gap-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for professionals by name, skills, or location..."
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          <button
            type="submit"
            disabled={searching}
            className="btn-primary px-6"
          >
            {searching ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-md mb-6">
        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              onClick={() => setActiveTab('connections')}
              className={`flex-1 px-6 py-4 text-center font-medium ${
                activeTab === 'connections'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Connections ({connections.length})
            </button>
            <button
              onClick={() => setActiveTab('suggestions')}
              className={`flex-1 px-6 py-4 text-center font-medium ${
                activeTab === 'suggestions'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Suggestions ({suggestions.length})
            </button>
            {searchResults.length > 0 && (
              <button
                onClick={() => setActiveTab('search')}
                className={`flex-1 px-6 py-4 text-center font-medium ${
                  activeTab === 'search'
                    ? 'text-primary-600 border-b-2 border-primary-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Search Results ({searchResults.length})
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === 'connections' ? (
            connections.length === 0 ? (
              <div className="text-center py-12">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No connections yet</h3>
                <p className="text-gray-600 mb-4">Start building your network by connecting with professionals</p>
                <button
                  onClick={() => setActiveTab('suggestions')}
                  className="btn-primary"
                >
                  View Suggestions
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {connections.map((connection) => (
                  <ConnectionCard
                    key={connection._id}
                    user={connection}
                    isConnected={true}
                    onDisconnect={handleDisconnect}
                  />
                ))}
              </div>
            )
          ) : activeTab === 'suggestions' ? (
            suggestions.length === 0 ? (
              <div className="text-center py-12">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">All caught up!</h3>
                <p className="text-gray-600">No new connection suggestions at the moment</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {suggestions.map((suggestion) => (
                  <ConnectionCard
                    key={suggestion._id}
                    user={suggestion}
                    isConnected={false}
                    onConnect={handleConnect}
                  />
                ))}
              </div>
            )
          ) : (
            // Search results tab
            searchResults.length === 0 ? (
              <div className="text-center py-12">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No results found</h3>
                <p className="text-gray-600">Try searching with different keywords</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {searchResults.map((result) => {
                  const isConnected = connections.some(c => c._id === result._id);
                  return (
                    <ConnectionCard
                      key={result._id}
                      user={result}
                      isConnected={isConnected}
                      onConnect={isConnected ? undefined : handleConnect}
                      onDisconnect={isConnected ? handleDisconnect : undefined}
                    />
                  );
                })}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};

const ConnectionCard = ({ user, isConnected, onConnect, onDisconnect }) => {
  const navigate = useNavigate();
  
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow">
      {/* Avatar */}
      <div className="flex flex-col items-center">
        <div className="w-20 h-20 bg-gradient-to-r from-primary-500 to-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-3">
          {user.name.charAt(0).toUpperCase()}
        </div>
        
        <Link
          to={`/profile/${user._id}`}
          className="text-lg font-semibold text-gray-900 hover:text-primary-600 text-center"
        >
          {user.name}
        </Link>
        
        <p className="text-sm text-gray-600 text-center mt-1">
          {user.email}
        </p>

        {/* Skills */}
        {user.skills && user.skills.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3 justify-center">
            {user.skills.slice(0, 3).map((skill, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full"
              >
                {skill}
              </span>
            ))}
            {user.skills.length > 3 && (
              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                +{user.skills.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Mutual Connections */}
        {user.mutualConnections > 0 && (
          <p className="text-sm text-gray-500 mt-2">
            {user.mutualConnections} mutual connection{user.mutualConnections > 1 ? 's' : ''}
          </p>
        )}
        {/* Action Button */}
        <div className="w-full mt-4 flex gap-2">
          {isConnected ? (
            <>
              <button
                onClick={() => navigate(`/messages?user=${user._id}`)}
                className="flex-1 px-4 py-2 text-white bg-primary-600 hover:bg-primary-700 rounded-lg font-medium transition-colors"
              >
                Message
              </button>
              <button
                onClick={() => onDisconnect(user._id)}
                className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
              >
                Disconnect
              </button>
            </>
          ) : (
            <button
              onClick={() => onConnect(user._id)}
              className="w-full btn-primary"
            >
              Connect
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Connections;
