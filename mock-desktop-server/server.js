/**
 * Mock Desktop Server
 * Simulates the Wails desktop application for testing
 * 
 * Run with: bun run server.js
 */

const PORT = 9876;

// State
let currentUser = null;
let isRecording = false;
let recordingStartedAt = null;

// CORS headers
const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
};

// Request handler
async function handleRequest(req) {
    const url = new URL(req.url);
    const path = url.pathname;

    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: corsHeaders });
    }

    console.log(`[${new Date().toISOString()}] ${req.method} ${path}`);

    try {
        // Health check
        if (path === '/api/health' && req.method === 'GET') {
            return Response.json({
                status: 'ok',
                version: '1.0.0',
                recording: { isRecording, startedAt: recordingStartedAt },
                currentUser
            }, { headers: corsHeaders });
        }

        // Handle login
        if (path === '/api/login' && req.method === 'POST') {
            const body = await req.json();
            const { payload } = body;

            console.log('📥 LOGIN received:', payload);

            currentUser = payload;
            isRecording = true;
            recordingStartedAt = new Date().toISOString();

            console.log('🔴 Recording STARTED for user:', payload.email || payload.userId);

            return Response.json({
                success: true,
                message: 'Login received, recording started',
                recording: { isRecording, startedAt: recordingStartedAt }
            }, { headers: corsHeaders });
        }

        // Handle logout
        if (path === '/api/logout' && req.method === 'POST') {
            const body = await req.json();
            const { payload } = body;

            console.log('📤 LOGOUT received:', payload);

            const previousUser = currentUser;
            currentUser = null;
            isRecording = false;
            recordingStartedAt = null;

            console.log('⬛ Recording STOPPED for user:', previousUser?.email || payload?.userId);

            return Response.json({
                success: true,
                message: 'Logout received, recording stopped'
            }, { headers: corsHeaders });
        }

        // 404 for unknown routes
        return Response.json({
            error: 'Not found',
            path
        }, { status: 404, headers: corsHeaders });

    } catch (error) {
        console.error('Error handling request:', error);
        return Response.json({
            error: error.message
        }, { status: 500, headers: corsHeaders });
    }
}

// Start server
const server = Bun.serve({
    port: PORT,
    fetch: handleRequest
});

console.log('');
console.log('╔═══════════════════════════════════════════════════════════╗');
console.log('║           🖥️  Mock Desktop Server (Simulates Wails)        ║');
console.log('╠═══════════════════════════════════════════════════════════╣');
console.log(`║  Server running at: http://localhost:${PORT}                 ║`);
console.log('║                                                           ║');
console.log('║  Endpoints:                                               ║');
console.log('║    GET  /api/health  - Check server status                ║');
console.log('║    POST /api/login   - Handle login event                 ║');
console.log('║    POST /api/logout  - Handle logout event                ║');
console.log('╚═══════════════════════════════════════════════════════════╝');
console.log('');
console.log('Waiting for extension requests...');
console.log('');
