import express from 'express';
import cookieParser from 'cookie-parser';
import axios from 'axios';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.set('trust proxy', 1);

app.use(express.json());
app.use(cookieParser());

// Strava OAuth Configuration
const STRAVA_CLIENT_ID = process.env.STRAVA_CLIENT_ID;
const STRAVA_CLIENT_SECRET = process.env.STRAVA_CLIENT_SECRET;

// Helper to get the redirect URI
const getRedirectUri = (req: express.Request) => {
  // In production/preview, use APP_URL. In local dev, use localhost.
  const baseUrl = process.env.APP_URL || `http://localhost:${PORT}`;
  return `${baseUrl}/auth/callback`;
};

// API Routes

// 1. Get Auth URL
app.get('/api/auth/url', (req, res) => {
  if (!STRAVA_CLIENT_ID) {
    return res.status(500).json({ error: 'STRAVA_CLIENT_ID not configured' });
  }

  const redirectUri = req.query.redirect_uri as string || getRedirectUri(req);
  const params = new URLSearchParams({
    client_id: STRAVA_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'read,activity:read_all',
  });

  const authUrl = `https://www.strava.com/oauth/authorize?${params.toString()}`;
  res.json({ url: authUrl });
});

// 2. OAuth Callback
app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
  const { code, error } = req.query;

  if (error) {
    return res.send(`
      <html><body>
        <p>Error during authentication: ${error}</p>
        <script>
          setTimeout(() => window.close(), 3000);
        </script>
      </body></html>
    `);
  }

  if (!code) {
    return res.status(400).send('No code provided');
  }

  try {
    const response = await axios.post('https://www.strava.com/oauth/token', {
      client_id: STRAVA_CLIENT_ID,
      client_secret: STRAVA_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
    });

    const { access_token, refresh_token, expires_at, athlete } = response.data;

    res.send(`
      <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ 
                type: 'OAUTH_AUTH_SUCCESS',
                payload: {
                  accessToken: '${access_token}',
                  refreshToken: '${refresh_token}',
                  expiresAt: ${expires_at},
                  athlete: ${JSON.stringify(athlete)}
                }
              }, '*');
              window.close();
            } else {
              window.location.href = '/';
            }
          </script>
          <p>Autenticación exitosa. Esta ventana se cerrará automáticamente.</p>
        </body>
      </html>
    `);
  } catch (err: any) {
    console.error('Error exchanging token:', err.response?.data || err.message);
    res.status(500).send('Error exchanging token');
  }
});

// 3. Refresh Token
app.post('/api/auth/refresh', async (req, res) => {
  const { refresh_token } = req.body;
  if (!refresh_token) {
    return res.status(400).json({ error: 'No refresh token provided' });
  }

  try {
    const response = await axios.post('https://www.strava.com/oauth/token', {
      client_id: STRAVA_CLIENT_ID,
      client_secret: STRAVA_CLIENT_SECRET,
      grant_type: 'refresh_token',
      refresh_token: refresh_token,
    });

    res.json({
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
      expiresAt: response.data.expires_at,
    });
  } catch (err: any) {
    console.error('Error refreshing token:', err.response?.data || err.message);
    res.status(401).json({ error: 'Failed to refresh token' });
  }
});

// Middleware to check auth
const requireAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  // Attach token to request for downstream use
  (req as any).stravaToken = authHeader.split(' ')[1];
  next();
};

// 5. Get Activities
app.get('/api/activities', requireAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const perPage = parseInt(req.query.per_page as string) || 30;

    const response = await axios.get('https://www.strava.com/api/v3/athlete/activities', {
      headers: {
        Authorization: `Bearer ${(req as any).stravaToken}`,
      },
      params: {
        page,
        per_page: perPage,
      },
    });

    res.json(response.data);
  } catch (err: any) {
    console.error('Error fetching activities:', err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to fetch activities' });
  }
});

// 6. Get Activity Streams (for map and heart rate)
app.get('/api/activities/:id/streams', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const response = await axios.get(`https://www.strava.com/api/v3/activities/${id}/streams`, {
      headers: {
        Authorization: `Bearer ${(req as any).stravaToken}`,
      },
      params: {
        keys: 'latlng,heartrate,time,distance,altitude,velocity_smooth,temp',
        key_by_type: true,
      },
    });

    res.json(response.data);
  } catch (err: any) {
    console.error('Error fetching activity streams:', err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to fetch activity streams' });
  }
});

// 7. Get Weather (using Open-Meteo Historical API)
app.get('/api/weather', async (req, res) => {
  try {
    const { lat, lon, date } = req.query;
    if (!lat || !lon || !date) {
      return res.status(400).json({ error: 'Missing lat, lon, or date' });
    }

    // date should be YYYY-MM-DD
    const dateStr = (date as string).split('T')[0];

    const response = await axios.get('https://archive-api.open-meteo.com/v1/archive', {
      params: {
        latitude: lat,
        longitude: lon,
        start_date: dateStr,
        end_date: dateStr,
        hourly: 'temperature_2m,weathercode,relative_humidity_2m,cloud_cover,wind_speed_10m,wind_direction_10m,precipitation,surface_pressure,apparent_temperature',
        timezone: 'auto',
      },
    });

    res.json(response.data);
  } catch (err: any) {
    console.error('Error fetching weather:', err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to fetch weather' });
  }
});

// Remove types for session since we don't use it anymore
async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
