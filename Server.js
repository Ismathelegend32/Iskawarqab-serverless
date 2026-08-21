const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 3000;

// Only spin up app.listen when running locally in development mode
if (process.env.NODE_ENV !== 'production' || require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`🚀 Iskawarqab backend running locally at http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start local server due to DB connection error:', err);
    });
}

module.exports = app;
