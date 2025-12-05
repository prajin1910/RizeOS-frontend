import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { postAPI, userAPI } from '../utils/api';

const UserPosts = () => {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserAndPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const fetchUserAndPosts = async () => {
    try {
      const [userRes, postsRes] = await Promise.all([
        userAPI.getProfile(userId),
        postAPI.getUserPosts(userId)
      ]);
      setUser(userRes.data.user);
      setPosts(postsRes.data.posts);
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (postId) => {
    try {
      await postAPI.likePost(postId);
      setPosts(posts.map(post => {
        if (post._id === postId) {
          const isLiked = post.likes.includes(currentUser._id);
          return {
            ...post,
            likes: isLiked 
              ? post.likes.filter(id => id !== currentUser._id)
              : [...post.likes, currentUser._id]
          };
        }
        return post;
      }));
    } catch (error) {
      console.error('Like error:', error);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 dark:border-primary-400 mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white dark:text-white">{user?.name}'s Posts</h1>
          <p className="text-gray-600 dark:text-gray-400 dark:text-gray-400 mt-1">{posts.length} {posts.length === 1 ? 'post' : 'posts'}</p>
        </div>
        <Link
          to={userId === currentUser._id ? '/profile' : `/profile/${userId}`}
          className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium"
        >
          ← Back to Profile
        </Link>
      </div>

      {/* Posts */}
      {posts.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 dark:bg-gray-800 rounded-xl shadow-md p-12 text-center">
          <svg className="w-16 h-16 text-gray-400 dark:text-gray-500 dark:text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9.5a2.5 2.5 0 00-2.5-2.5H15" />
          </svg>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white dark:text-white mb-2">No posts yet</h3>
          <p className="text-gray-600 dark:text-gray-400 dark:text-gray-400">This user hasn't shared any posts</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <div key={post._id} className="bg-white dark:bg-gray-800 dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
              {/* Post Header */}
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-semibold text-lg">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white dark:text-white">{user.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-400">
                        {new Date(post.createdAt).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric', 
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Post Content */}
                <p className="text-gray-900 dark:text-white dark:text-white whitespace-pre-wrap mb-3">{post.content}</p>

                {/* Post Images */}
                {post.images && post.images.length > 0 && (
                  <div className={`grid gap-2 mb-3 ${post.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    {post.images.map((image, index) => (
                      <img
                        key={index}
                        src={image}
                        alt={`Post ${index + 1}`}
                        className="w-full h-64 object-cover rounded-lg"
                      />
                    ))}
                  </div>
                )}

                {/* Post Stats */}
                <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 dark:text-gray-400 pt-3 border-t border-gray-200 dark:border-gray-700 dark:border-gray-700">
                  <button
                    onClick={() => handleLike(post._id)}
                    className={`flex items-center space-x-2 ${
                      post.likes.includes(currentUser._id) ? 'text-primary-600 dark:text-primary-400' : 'text-gray-600 dark:text-gray-400'
                    } hover:text-primary-600 dark:hover:text-primary-400`}
                  >
                    <svg className="w-5 h-5" fill={post.likes.includes(currentUser._id) ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                    </svg>
                    <span>{post.likes.length}</span>
                  </button>
                  <span>{post.comments.length} comments</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserPosts;
