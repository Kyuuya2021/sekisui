const { spawn } = require('child_process');
const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 8080 });
let wsClient = null;
wss.on('connection', (ws) => {
  wsClient = ws;
});

const py = spawn('venv/bin/python', ['keylogger.py']);

let keyEvents = [];
let lastKeyTime = null;
let flightTimes = [];
let errorCount = 0;
let startTime = Date.now();

py.stdout.on('data', (data) => {
  data.toString().split('\n').forEach(line => {
    if (line.trim()) {
      try {
        const event = JSON.parse(line);
        if (event.event === 'down') {
          keyEvents.push(event);
          if (lastKeyTime) {
            flightTimes.push(event.timestamp - lastKeyTime);
          }
          lastKeyTime = event.timestamp;
          if (event.key === 'Key.backspace' || event.key === 'Key.delete') {
            errorCount++;
          }
        }
      } catch (e) {}
    }
  });
});

setInterval(() => {
  const now = Date.now();
  const elapsedMin = (now - startTime) / 1000 / 60;
  const charKeyCount = keyEvents.filter(e => e.key.length === 1).length;
  const wpm = elapsedMin > 0 ? Math.round((charKeyCount / 5) / elapsedMin) : 0;

  let rhythm = 100;
  if (flightTimes.length > 1) {
    const avg = flightTimes.reduce((a, b) => a + b, 0) / flightTimes.length;
    const std = Math.sqrt(flightTimes.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / flightTimes.length);
    const cv = std / avg;
    rhythm = Math.max(0, Math.round(100 - cv * 100));
  }

  const totalKeyCount = keyEvents.length;
  const errorRate = totalKeyCount > 0 ? Math.round((errorCount / totalKeyCount) * 100) : 0;

  const metrics = { wpm, rhythm, errorRate };

  // WebSocketで送信
  if (wsClient && wsClient.readyState === WebSocket.OPEN) {
    wsClient.send(JSON.stringify(metrics));
  }

  // ローカルにも表示
  console.clear();
  console.log('キーボード効率度');
  console.log('WPM:', wpm, '語/分');
  console.log('リズム安定性:', rhythm, '%');
  console.log('エラー率:', errorRate, '%');
}, 1000);

py.stderr.on('data', (data) => {
  console.error(`stderr: ${data}`);
});

py.on('close', (code) => {
  console.log(`keylogger.py exited with code ${code}`);
}); 