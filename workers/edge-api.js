/**
 * KEAN Spaceship – Cloudflare Workers Edge API
 * Caching, Routing, Analytics
 */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    
    // CORS Headers
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };
    
    // Handle CORS Preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }
    
    // Routes
    try {
      // Static Assets (Web Shell)
      if (path === '/' || path.startsWith('/static/')) {
        return env.ASSETS.fetch(request);
      }
      
      // API Proxy (mit Caching)
      if (path.startsWith('/api/')) {
        return handleAPIRequest(request, env, corsHeaders);
      }
      
      // Analytics Track
      if (path === '/track') {
        return handleAnalytics(request, env, corsHeaders);
      }
      
      // Health Check
      if (path === '/health') {
        return new Response(
          JSON.stringify({ status: 'healthy', edge: 'cloudflare', timestamp: new Date().toISOString() }),
          { headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }
      
      // Fallback: Return index.html for SPA routing
      return env.ASSETS.fetch(new URL('/', request.url));
      
    } catch (error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }
  },
};

// ========== API Proxy mit Caching ==========
async function handleAPIRequest(request, env, corsHeaders) {
  const url = new URL(request.url);
  const cacheKey = `api:${url.pathname}${url.search}`;
  
  // Check KV Cache (nur für GET)
  if (request.method === 'GET') {
    const cached = await env.CACHE.get(cacheKey);
    if (cached) {
      return new Response(cached, {
        headers: {
          'Content-Type': 'application/json',
          'X-Cache': 'HIT',
          ...corsHeaders
        }
      });
    }
  }
  
  // Proxy to Backend
  const backendURL = new URL(url.pathname, env.API_BASE);
  backendURL.search = url.search;
  
  const backendRequest = new Request(backendURL, {
    method: request.method,
    headers: request.headers,
    body: request.method !== 'GET' ? request.body : undefined,
  });
  
  const response = await fetch(backendRequest);
  const data = await response.text();
  
  // Cache GET requests (5 minutes)
  if (request.method === 'GET' && response.ok) {
    await env.CACHE.put(cacheKey, data, { expirationTtl: 300 });
  }
  
  return new Response(data, {
    status: response.status,
    headers: {
      'Content-Type': 'application/json',
      'X-Cache': 'MISS',
      ...corsHeaders
    }
  });
}

// ========== Analytics ==========
async function handleAnalytics(request, env, corsHeaders) {
  try {
    const data = await request.json();
    
    // Store in D1 (optional)
    if (env.DB) {
      await env.DB.prepare(
        'INSERT INTO analytics (event, path, meta, timestamp) VALUES (?, ?, ?, ?)'
      ).bind(
        data.event,
        data.path,
        JSON.stringify(data.meta || {}),
        new Date().toISOString()
      ).run();
    }
    
    // Or forward to backend
    await fetch(`${env.API_BASE}/analytics/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    return new Response(
      JSON.stringify({ success: true }),
      { headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }
}


