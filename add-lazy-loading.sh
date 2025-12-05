#!/bin/bash

# Script to add lazy loading to all images
echo "Adding lazy loading to all image tags..."

files=(
  "src/pages/Profile.js"
  "src/pages/PublicProfile.js"
  "src/pages/Messages.js"
  "src/pages/Applications.js"
  "src/pages/JobDetail.js"
  "src/pages/Dashboard.js"
  "src/pages/Jobs.js"
  "src/pages/Feed.js"
  "src/pages/Connections.js"
  "src/pages/SearchResults.js"
  "src/pages/UserPosts.js"
  "src/pages/LandingPage.js"
  "src/components/Navbar.js"
)

for file in "${files[@]}"; do
  if [ -f "$file" ]; then
    echo "Processing $file..."
    
    # Add loading="lazy" to img tags that don't already have it
    # This regex looks for <img tags without loading attribute and adds it
    sed -i '' 's/<img \([^>]*\)src=\([^>]*\)>/<img \1src=\2 loading="lazy">/g' "$file"
    sed -i '' 's/loading="lazy" loading="lazy"/loading="lazy"/g' "$file"  # Remove duplicates
    
    echo "✓ Completed $file"
  fi
done

echo ""
echo "Lazy loading attributes added successfully!"
