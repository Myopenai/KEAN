#!/bin/bash

echo "🔨 Building KEAN Web Shell for Cloudflare Pages"
echo "==============================================="

# Create build directory
mkdir -p public/static/{css,js,icons}

# Copy service worker
if [ -f "public/service-worker.js" ]; then
  echo "✅ Service Worker ready"
else
  echo "⚠️  Service Worker not found"
fi

# Copy manifest
if [ ! -f "public/manifest.json" ]; then
  cat > public/manifest.json << 'EOF'
{
  "name": "KEAN Spaceship",
  "short_name": "KEAN",
  "description": "Grenzüberschreitende Regionalplattform",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#6366f1",
  "icons": [
    {
      "src": "/static/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/static/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
EOF
  echo "✅ Manifest created"
fi

# Create offline page
if [ ! -f "public/offline.html" ]; then
  cat > public/offline.html << 'EOF'
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Offline – KEAN Spaceship</title>
  <style>
    body { font-family: sans-serif; text-align: center; padding: 50px; }
    h1 { color: #6366f1; }
  </style>
</head>
<body>
  <h1>🛸 Offline</h1>
  <p>Du bist offline. Bitte überprüfe deine Internetverbindung.</p>
  <button onclick="window.location.reload()">🔄 Neu laden</button>
</body>
</html>
EOF
  echo "✅ Offline page created"
fi

# Create _headers file for Cloudflare Pages
cat > public/_headers << 'EOF'
/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(self), microphone=(), camera=()

/service-worker.js
  Cache-Control: public, max-age=0, must-revalidate
  Service-Worker-Allowed: /

/static/*
  Cache-Control: public, max-age=31536000, immutable

/api/*
  Cache-Control: no-cache, no-store, must-revalidate
EOF

echo "✅ Headers configured"

# Create _redirects for SPA routing
cat > public/_redirects << 'EOF'
# API calls to backend
/api/* https://kean-api.railway.app/api/:splat 200

# SPA routing
/*    /index.html   200
EOF

echo "✅ Redirects configured"

# Minify JS (optional)
if command -v uglifyjs &> /dev/null; then
  echo "🔧 Minifying JavaScript..."
  uglifyjs public/static/js/app.js -c -m -o public/static/js/app.min.js
  mv public/static/js/app.min.js public/static/js/app.js
fi

# Minify CSS (optional)
if command -v cssnano &> /dev/null; then
  echo "🎨 Minifying CSS..."
  cssnano public/static/css/styles.css public/static/css/styles.min.css
  mv public/static/css/styles.min.css public/static/css/styles.css
fi

echo ""
echo "✅ Build complete!"
echo ""
echo "📦 Output: public/"
echo "🚀 Deploy with: npm run deploy"


