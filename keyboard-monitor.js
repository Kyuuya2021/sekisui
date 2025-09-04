const WebSocket = require('ws');
const readline = require('readline');

// WebSocketサーバーを8080ポートで起動
const wss = new WebSocket.Server({ port: 8080 });
let clients = [];

console.log('🔌 WebSocketサーバーがポート8080で起動しました');

wss.on('connection', (ws) => {
  clients.push(ws);
  console.log('📱 クライアントが接続しました');
  
  ws.on('close', () => {
    clients = clients.filter(c => c !== ws);
    console.log('📱 クライアントが切断されました');
  });
});

// キーボード入力のシミュレーション（実際の実装では、より高度な監視システムを使用）
let keyEvents = [];
let lastCalcTime = Date.now();
let isMonitoring = true;

// キーボード入力のシミュレーション
function simulateKeyboardInput() {
  if (!isMonitoring) return;
  
  // ランダムなキー入力をシミュレート
  const now = Date.now();
  const event = {
    event: 'keypress',
    key: String.fromCharCode(97 + Math.floor(Math.random() * 26)), // a-z
    timestamp: now / 1000,
    type: Math.random() > 0.1 ? 'correct' : 'error' // 90%正解、10%エラー
  };
  
  keyEvents.push(event);
  
  // 1秒ごとに指標を計算して送信
  if (now - lastCalcTime >= 1000) {
    sendMetrics();
    lastCalcTime = now;
  }
}

// 効率指標の計算
function calculateMetrics() {
  const now = Date.now();
  // 直近60秒のイベントのみ
  keyEvents = keyEvents.filter(e => now - e.timestamp * 1000 < 60000);
  
  if (keyEvents.length === 0) {
    return { wpm: 0, rhythm: 100, errorRate: 0, keyCount: 0 };
  }
  
  const correctKeys = keyEvents.filter(e => e.type === 'correct');
  const errorKeys = keyEvents.filter(e => e.type === 'error');
  
  // WPM計算（5文字=1単語）
  const wpm = Math.round((correctKeys.length / 5) * 60); // 1分間の単語数
  
  // リズム安定性（キー間隔の標準偏差→安定性%）
  let rhythm = 100;
  if (keyEvents.length > 1) {
    const intervals = keyEvents.slice(1).map((e, i) => e.timestamp - keyEvents[i].timestamp);
    const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const std = Math.sqrt(intervals.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / intervals.length);
    rhythm = Math.max(0, 100 - std * 10); // stdが大きいほど不安定
  }
  
  // エラー率
  const errorRate = keyEvents.length > 0 ? Math.round((errorKeys.length / keyEvents.length) * 100) : 0;
  
  return { 
    wpm: wpm, 
    rhythm: Math.round(rhythm), 
    errorRate: errorRate,
    keyCount: keyEvents.length
  };
}

// 指標を全クライアントに送信
function sendMetrics() {
  const metrics = calculateMetrics();
  const msg = JSON.stringify(metrics);
  
  console.log('📊 指標を送信:', metrics);
  
  clients.forEach(ws => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(msg);
    }
  });
}

// マウス操作のシミュレーション
function simulateMouseActivity() {
  if (!isMonitoring) return;
  
  // ランダムなマウス活動をシミュレート
  const mouseEvent = {
    type: 'mouse',
    x: Math.floor(Math.random() * 1920),
    y: Math.floor(Math.random() * 1080),
    timestamp: Date.now() / 1000
  };
  
  // マウスイベントも送信（必要に応じて）
  // clients.forEach(ws => {
  //   if (ws.readyState === WebSocket.OPEN) {
  //     ws.send(JSON.stringify(mouseEvent));
  //   }
  // });
}

// メインループ
function mainLoop() {
  if (!isMonitoring) return;
  
  // キーボード入力をシミュレート（実際の実装では、システムイベントを監視）
  simulateKeyboardInput();
  
  // マウス活動をシミュレート
  simulateMouseActivity();
  
  // 100msごとに実行
  setTimeout(mainLoop, 100);
}

// コマンドラインインターフェース
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🎯 キーボード監視システムが起動しました');
console.log('📝 コマンド:');
console.log('  start  - 監視開始');
console.log('  stop   - 監視停止');
console.log('  status - 現在の状態');
console.log('  quit   - 終了');

rl.on('line', (input) => {
  const command = input.trim().toLowerCase();
  
  switch (command) {
    case 'start':
      isMonitoring = true;
      console.log('✅ 監視を開始しました');
      mainLoop();
      break;
      
    case 'stop':
      isMonitoring = false;
      console.log('⏸️ 監視を停止しました');
      break;
      
    case 'status':
      console.log(`📊 現在の状態: ${isMonitoring ? '監視中' : '停止中'}`);
      console.log(`🔌 接続クライアント数: ${clients.length}`);
      console.log(`📝 累計キーイベント数: ${keyEvents.length}`);
      break;
      
    case 'quit':
      console.log('👋 システムを終了します');
      process.exit(0);
      break;
      
    default:
      console.log('❓ 不明なコマンドです。start, stop, status, quit のいずれかを入力してください');
  }
});

// 初期起動
console.log('🚀 監視を開始します...');
mainLoop();

// エラーハンドリング
process.on('SIGINT', () => {
  console.log('\n👋 システムを終了します');
  process.exit(0);
});

process.on('uncaughtException', (err) => {
  console.error('❌ 予期しないエラーが発生しました:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ 未処理のPromise拒否:', reason);
});
