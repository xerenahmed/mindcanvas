import { JiraIssue } from '../types';

export const fetchJiraIssues = async (): Promise<JiraIssue[]> => {
  const response = await fetch('/api/current-issues');

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Failed to fetch Jira issues' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
};
