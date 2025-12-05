import { lazy, Suspense } from 'react';
import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import Loading from './components/Loading';
import Navbar from './components/Navbar';
import { useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Lazy load pages for better performance
const Applications = lazy(() => import('./pages/Applications'));
const Connections = lazy(() => import('./pages/Connections'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Feed = lazy(() => import('./pages/Feed'));
const JobDetail = lazy(() => import('./pages/JobDetail'));
const Jobs = lazy(() => import('./pages/Jobs'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
const Login = lazy(() => import('./pages/Login'));
const Messages = lazy(() => import('./pages/Messages'));
const PostJob = lazy(() => import('./pages/PostJob'));
const Profile = lazy(() => import('./pages/Profile'));
const PublicProfile = lazy(() => import('./pages/PublicProfile'));
const Register = lazy(() => import('./pages/Register'));
const SearchResults = lazy(() => import('./pages/SearchResults'));
const UserPosts = lazy(() => import('./pages/UserPosts'));

function App() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <Loading />;
  }

  return (
    <ThemeProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
          {isAuthenticated && <Navbar />}
          <Suspense fallback={<Loading />}>
            <Routes>
          {/* Public routes */}
          <Route
            path="/"
            element={
              isAuthenticated ? <Navigate to="/dashboard" /> : <LandingPage />
            }
          />
          <Route
            path="/login"
            element={
              isAuthenticated ? <Navigate to="/dashboard" /> : <Login />
            }
          />
          <Route
            path="/register"
            element={
              isAuthenticated ? <Navigate to="/dashboard" /> : <Register />
            }
          />

          {/* Protected routes */}
          <Route
            path="/dashboard"
            element={
              isAuthenticated ? <Dashboard /> : <Navigate to="/login" />
            }
          />
          <Route
            path="/profile"
            element={
              isAuthenticated ? <Profile /> : <Navigate to="/login" />
            }
          />
          <Route
            path="/profile/:userId"
            element={
              isAuthenticated ? <PublicProfile /> : <Navigate to="/login" />
            }
          />
          <Route
            path="/profile/:userId/posts"
            element={
              isAuthenticated ? <UserPosts /> : <Navigate to="/login" />
            }
          />
          <Route
            path="/jobs"
            element={
              isAuthenticated ? <Jobs /> : <Navigate to="/login" />
            }
          />
          <Route
            path="/jobs/:jobId"
            element={
              isAuthenticated ? <JobDetail /> : <Navigate to="/login" />
            }
          />
          <Route
            path="/post-job"
            element={
              isAuthenticated ? <PostJob /> : <Navigate to="/login" />
            }
          />
          <Route
            path="/applications"
            element={
              isAuthenticated ? <Applications /> : <Navigate to="/login" />
            }
          />
          <Route
            path="/feed"
            element={
              isAuthenticated ? <Feed /> : <Navigate to="/login" />
            }
          />
          <Route
            path="/connections"
            element={
              isAuthenticated ? <Connections /> : <Navigate to="/login" />
            }
          />
          <Route
            path="/messages"
            element={
              isAuthenticated ? <Messages /> : <Navigate to="/login" />
            }
          />
          <Route
            path="/search"
            element={
              isAuthenticated ? <SearchResults /> : <Navigate to="/login" />
            }
          />

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
          </Suspense>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
