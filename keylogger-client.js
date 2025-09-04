const { spawn } = require('child_process');
const WebSocket = require('ws');

const py = spawn('venv/bin/python', ['keylogger.py']); // 仮想環境のpythonを指定

// WebSocketサーバーを8080ポートで起動
const wss = new WebSocket.Server({ port: 8080 });
let clients = [];
wss.on('connection', (ws) => {
  clients.push(ws);
  ws.on('close', () => {
    clients = clients.filter(c => c !== ws);
  });
});

// 効率指標計算用のバッファ
let keyEvents = [];
let lastCalcTime = Date.now();

function calculateMetrics() {
  const now = Date.now();
  // 直近60秒のイベントのみ
  keyEvents = keyEvents.filter(e => now - e.timestamp * 1000 < 60000);
  const downs = keyEvents.filter(e => e.event === 'down');
  // WPM計算（5文字=1単語）
  const wpm = downs.length / 5;
  // リズム安定性（キー間隔の標準偏差→安定性%）
  let rhythm = 100;
  if (downs.length > 1) {
    const intervals = downs.slice(1).map((e, i) => e.timestamp - downs[i].timestamp);
    const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const std = Math.sqrt(intervals.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / intervals.length);
    rhythm = Math.max(0, 100 - std * 100); // stdが大きいほど不安定
  }
  // エラー率（バックスペースの割合）
  const errorCount = downs.filter(e => e.key === 'Key.backspace' || e.key === 'Key.delete').length;
  const errorRate = downs.length > 0 ? Math.round((errorCount / downs.length) * 100) : 0;
  return { wpm: Math.round(wpm), rhythm: Math.round(rhythm), errorRate };
}

// Pythonからのイベント受信
py.stdout.on('data', (data) => {
  data.toString().split('\n').forEach(line => {
    if (line.trim()) {
      try {
        const event = JSON.parse(line);
        keyEvents.push(event);
      } catch (e) {
        console.error('JSON parse error:', e, line);
      }
    }
  });
});

// 1秒ごとに効率指標を計算して全クライアントに送信
setInterval(() => {
  const metrics = calculateMetrics();
  const msg = JSON.stringify(metrics);
  clients.forEach(ws => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(msg);
    }
  });
}, 1000);

py.stderr.on('data', (data) => {
  console.error(`stderr: ${data}`);
});

py.on('close', (code) => {
  console.log(`keylogger.py exited with code ${code}`);
}); 