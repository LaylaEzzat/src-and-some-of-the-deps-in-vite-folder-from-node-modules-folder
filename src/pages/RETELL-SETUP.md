# 🎙️ Setting Up Hyla with Retell AI

## What is Retell AI?
Retell AI is a voice AI platform (like ElevenLabs) that powers Hyla's voice conversations.

## What You Have:
- Hyla's agent configuration (from the JSON you sent)
- Agent ID: (need to get from Retell dashboard)

## Setup Steps:

### 1. Get Retell API Key

1. Go to: https://app.retellai.com/
2. Sign up / Login
3. Go to **Settings** → **API Keys**
4. Copy your API key

### 2. Get Hyla's Agent ID

1. In Retell dashboard, go to **Agents**
2. Find "Hila the hybrid" agent
3. Copy the Agent ID (starts with `agent_`)

### 3. Create Backend Endpoint

Add this to your `server/routes/` folder:

**File: `server/routes/retell.ts`**
```typescript
import { Router } from 'express';

const router = Router();

// Retell API endpoint
router.post('/start-call', async (req, res) => {
  try {
    const { agent_id } = req.body;
    
    const response = await fetch('https://api.retellai.com/v2/create-web-call', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RETELL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        agent_id: agent_id,
      }),
    });

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Retell error:', error);
    res.status(500).json({ error: 'Failed to create call' });
  }
});

export default router;
```

### 4. Add to server/index.ts

```typescript
import retellRoutes from './routes/retell';

// Add this line
app.use('/api/retell', retellRoutes);
```

### 5. Add to server/.env

```
RETELL_API_KEY=your_retell_api_key_here
```

### 6. Update HylaVoiceCall.tsx

Once backend is set up, uncomment the API call in HylaVoiceCall.tsx:

```typescript
const startCall = async (client: any) => {
  const response = await fetch('http://localhost:3000/api/retell/start-call', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ agent_id: 'YOUR_HYLA_AGENT_ID' })
  });
  
  const { access_token, call_id } = await response.json();
  await client.startCall({ accessToken: access_token });
};
```

## Simpler Alternative: Use ElevenLabs Instead

If Retell is too complicated, I can convert Hyla to use ElevenLabs like Mae!

Just let me know and I'll:
1. Create Hyla agent in ElevenLabs
2. Update HylaVoiceCall.tsx to use ElevenLabs widget
3. Much simpler - just needs agent ID!

