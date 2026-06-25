export const APP_URL = 'http://localhost:5173/';

// BEST PRACTICE NOTE: 
// For a real production repository, you should NEVER hardcode credentials. 
// Instead, you should store these in a `.env` file (using the dotenv package) 
// and reference them like process.env.SEEKER_EMAIL.
// For now, storing them in a dedicated data file separates your data from your page objects.

export const USERS = {
  seeker: {
    email: 'anaselbaioomy789@gmail.com',
    password: 'P12345678'
  },
  recruiter: {
    email: 'anashr1@gmail.com',
    password: '12345678'
  },
  admin: {
    email: 'admin@revup.com',
    password: 'Admin@1234'
  }
};
