
const Loading = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-800 dark:bg-gray-900">
      <div className="text-center">
        <div className="spinner mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400 dark:text-gray-400 text-lg">Loading...</p>
      </div>
    </div>
  );
};

export default Loading;
