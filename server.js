import express from 'express';

const app = express();
const PORT = 3001;

app.get('/api/current-issues', async (req, res) => {
  const { JIRA_DOMAIN, JIRA_EMAIL, JIRA_API_TOKEN } = process.env;

  if (!JIRA_DOMAIN || !JIRA_EMAIL || !JIRA_API_TOKEN) {
    return res.status(500).json({ error: 'Missing Jira credentials in environment variables' });
  }

  let baseUrl = JIRA_DOMAIN.trim();
  if (!baseUrl.startsWith('http')) {
    baseUrl = `https://${baseUrl}`;
  }
  baseUrl = baseUrl.replace(/\/$/, '');

  const auth = Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString('base64');

  try {
    const response = await fetch(`${baseUrl}/rest/api/3/search/jql`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        jql: 'assignee = currentUser() and sprint in openSprints()',
        fields: ['summary', 'description', 'status'],
        maxResults: 20
      })
    });

    if (!response.ok) {
      if (response.status === 401) {
        return res.status(401).json({ error: 'Authentication failed. Check your Jira credentials.' });
      }
      return res.status(response.status).json({ error: `Jira API Error: ${response.status} ${response.statusText}` });
    }

    const data = await response.json();

    const issues = data.issues.map((issue) => ({
      key: issue.key,
      summary: issue.fields.summary,
      status: issue.fields.status?.name || 'Unknown',
      description: typeof issue.fields.description === 'string'
        ? issue.fields.description
        : `Jira Task: ${issue.key}\nStatus: ${issue.fields.status?.name || 'Unknown'}`,
      link: `${baseUrl}/browse/${issue.key}`
    }));

    res.json(issues);
  } catch (error) {
    console.error('Jira fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch Jira issues' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
