import api from './api.js';

const leaderboardService = {
  // Get leaderboard — type: 'hours' | 'events' | 'donations'
  getLeaderboard: (type = 'hours', limit = 10) =>
    api.get(`/leaderboard?type=${type}&limit=${limit}`),

  // Get personal impact dashboard
  getImpactDashboard: () =>
    api.get('/impact'),
};

export default leaderboardService;