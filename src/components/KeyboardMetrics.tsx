import React, { useEffect, useState } from 'react';

type Metrics = {
  wpm: number;
  rhythm: number;
  errorRate: number;
};

export const KeyboardMetrics: React.FC = () => {
  const [metrics, setMetrics] = useState<Metrics>({ wpm: 0, rhythm: 100, errorRate: 0 });

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8080');
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setMetrics(data);
      } catch {}
    };
    return () => ws.close();
  }, []);

  return (
    <div className="p-6 bg-gray-900 rounded-xl shadow-lg text-white w-80">
      <h2 className="text-lg font-bold mb-4">キーボード効率度</h2>
      <div className="mb-2">WPM: <span className="font-mono">{metrics.wpm}</span> 語/分</div>
      <div className="mb-2">リズム安定性: <span className="font-mono">{metrics.rhythm}%</span></div>
      <div className="mb-2">エラー率: <span className="font-mono">{metrics.errorRate}%</span></div>
    </div>
  );
}; 