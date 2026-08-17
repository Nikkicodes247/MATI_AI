import app from './app.js';
import { startSimulator } from './simulator/runner.js';

const PORT = process.env.PORT || 5000;

if (process.env.DEMO_MODE !== 'false') {
  startSimulator(10000); // 10 second demo ticks
}

app.listen(PORT, () => {
  console.log(`🚀 MATiAi server running on http://localhost:${PORT}`);
});
