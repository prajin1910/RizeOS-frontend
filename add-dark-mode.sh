#!/bin/bash

# Script to add dark mode classes to all remaining frontend components
# This will systematically update class names with dark mode variants

echo "Adding dark mode classes to all frontend components..."

# Define files to update
files=(
  "src/pages/Profile.js"
  "src/pages/PublicProfile.js"
  "src/pages/Messages.js"
  "src/pages/Applications.js"
  "src/pages/JobDetail.js"
  "src/pages/PostJob.js"
  "src/pages/SearchResults.js"
  "src/pages/UserPosts.js"
  "src/pages/LandingPage.js"
  "src/pages/Login.js"
  "src/pages/Register.js"
  "src/components/Loading.js"
)

for file in "${files[@]}"; do
  if [ -f "$file" ]; then
    echo "Processing $file..."
    
    # Background colors
    sed -i '' 's/className="\([^"]*\)bg-white\([^"]*\)"/className="\1bg-white dark:bg-gray-800\2"/g' "$file"
    sed -i '' 's/className="\([^"]*\)bg-gray-50\([^"]*\)"/className="\1bg-gray-50 dark:bg-gray-800\2"/g' "$file"
    sed -i '' 's/className="\([^"]*\)bg-gray-100\([^"]*\)"/className="\1bg-gray-100 dark:bg-gray-700\2"/g' "$file"
    sed -i '' 's/className="\([^"]*\)bg-gray-200\([^"]*\)"/className="\1bg-gray-200 dark:bg-gray-600\2"/g' "$file"
    
    # Text colors
    sed -i '' 's/className="\([^"]*\)text-gray-900\([^"]*\)"/className="\1text-gray-900 dark:text-white\2"/g' "$file"
    sed -i '' 's/className="\([^"]*\)text-gray-800\([^"]*\)"/className="\1text-gray-800 dark:text-gray-100\2"/g' "$file"
    sed -i '' 's/className="\([^"]*\)text-gray-700\([^"]*\)"/className="\1text-gray-700 dark:text-gray-300\2"/g' "$file"
    sed -i '' 's/className="\([^"]*\)text-gray-600\([^"]*\)"/className="\1text-gray-600 dark:text-gray-400\2"/g' "$file"
    sed -i '' 's/className="\([^"]*\)text-gray-500\([^"]*\)"/className="\1text-gray-500 dark:text-gray-400\2"/g' "$file"
    
    # Border colors
    sed -i '' 's/className="\([^"]*\)border-gray-200\([^"]*\)"/className="\1border-gray-200 dark:border-gray-700\2"/g' "$file"
    sed -i '' 's/className="\([^"]*\)border-gray-300\([^"]*\)"/className="\1border-gray-300 dark:border-gray-600\2"/g' "$file"
    
    # Hover states
    sed -i '' 's/className="\([^"]*\)hover:bg-gray-50\([^"]*\)"/className="\1hover:bg-gray-50 dark:hover:bg-gray-700\2"/g' "$file"
    sed -i '' 's/className="\([^"]*\)hover:bg-gray-100\([^"]*\)"/className="\1hover:bg-gray-100 dark:hover:bg-gray-600\2"/g' "$file"
    
    echo "✓ Completed $file"
  else
    echo "✗ File not found: $file"
  fi
done

echo ""
echo "Dark mode classes added successfully!"
echo "Note: This is a bulk update. Some manual adjustments may be needed."
