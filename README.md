# Sekisui - 次世代学習支援システム 🚀

Sekisuiは、AI技術と視線追跡を活用した革新的な学習支援システムです。学習者の集中力、視線の動き、生体データをリアルタイムで分析し、パーソナライズされた学習体験を提供します。

## ✨ 主要機能

### 🎯 視線追跡システム
- **リアルタイム顔検出**: face-api.jsを使用した高精度な顔認識
- **視線推定**: 両目の動きから視線の位置を推定
- **まばたき検出**: 目の開閉状態を監視し、疲労度を測定
- **注視点分析**: 画面のどの部分に注目しているかを追跡
- **キャリブレーション**: 高精度な視線追跡のための自動調整

### 🧠 AI学習コーチ
- **集中力分析**: 視線データから学習者の集中度を評価
- **学習パターン認識**: 個人の学習習慣をAIが分析
- **パーソナライズされたアドバイス**: 学習効率向上のための提案
- **適応型学習**: 集中力に応じて学習内容を動的に調整

### 📊 包括的なデータ分析
- **キーボードメトリクス**: WPM、リズム、エラー率、正確性
- **マウスメトリクス**: 安定性、精度、クリック数、移動量
- **生体データ**: HRV、ストレスレベル、アルファ波、心拍数
- **視線データ**: 注視時間、視線の軌跡、まばたき頻度

### 🎮 スマートブレークシステム
- **集中力監視**: リアルタイムでの集中度測定
- **疲労検出**: 目の疲労とストレスレベルの監視
- **最適なタイミング**: 学習効率を最大化するブレーク提案
- **アクティブブレーク**: 目の体操とリラクゼーションの提案

### 🔔 インテリジェント通知システム
- **優先度別通知**: 重要度に応じた通知レベル
- **学習リマインダー**: 最適なタイミングでの学習促進
- **健康管理**: 目の疲労やストレスに関する警告
- **カスタム通知**: ユーザー設定に基づく個別化

## 🚀 技術スタック

### フロントエンド
- **React 18**: 最新のReact機能を活用
- **TypeScript**: 型安全性と開発効率の向上
- **Vite**: 高速な開発環境とビルド
- **Tailwind CSS**: モダンでレスポンシブなUI
- **Lucide React**: 美しいアイコンライブラリ

### 視線追跡
- **face-api.js**: TensorFlow.jsベースの顔認識ライブラリ
- **WebRTC**: カメラストリームの取得と処理
- **Canvas API**: リアルタイム画像処理
- **WebGL**: GPU加速による高速処理

### データ処理
- **WebSocket**: リアルタイムデータ通信
- **IndexedDB**: ローカルデータの永続化
- **Chart.js**: データの可視化
- **Web Workers**: バックグラウンド処理

### バックエンド連携
- **Python**: キーロガーとデータ処理
- **pynput**: キーボード・マウスイベントの監視
- **Node.js**: プロセス管理とデータ中継

## 📦 インストール

### 前提条件
- Node.js 18.0.0以上
- npm 8.0.0以上
- Python 3.8以上（キーロガー機能用）
- カメラ付きデバイス（視線追跡用）

### セットアップ手順

1. **リポジトリのクローン**
```bash
git clone https://github.com/yourusername/sekisui.git
cd sekisui
```

2. **依存関係のインストール**
```bash
# Node.js依存関係
npm install

# Python依存関係
python -m venv venv
source venv/bin/activate  # macOS/Linux
# venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

3. **環境変数の設定**
```bash
cp .env.example .env
# .envファイルを編集して必要な設定を行ってください
```

4. **開発サーバーの起動**
```bash
npm run dev
```

5. **ブラウザでアクセス**
```
http://localhost:5176
```

## 🎯 使用方法

### 基本的な視線追跡

1. **カメラの初期化**
   - 「カメラ初期化」ボタンをクリック
   - カメラへのアクセスを許可

2. **視線追跡の開始**
   - 「視線追跡」ボタンをクリック
   - 顔が検出されると自動的に追跡開始

3. **キャリブレーション**
   - 「高精度キャリブレーション」ボタンをクリック
   - 画面の指示に従ってキャリブレーションを実行

### 学習データの監視

1. **リアルタイムモニタリング**
   - 集中度、視線の動き、まばたき頻度をリアルタイムで表示
   - 学習パターンの可視化

2. **データの分析**
   - 学習セッションの詳細な分析
   - 集中力の推移と改善点の特定

3. **AI学習コーチ**
   - 個人の学習パターンに基づくアドバイス
   - 学習効率向上のための提案

## 🔧 設定とカスタマイズ

### 視線追跡の設定
```typescript
// src/services/EyeTrackingService.ts
const config: EyeTrackingConfig = {
  trackingInterval: 100,        // 追跡間隔（ms）
  minFaceConfidence: 0.7,      // 最小顔信頼度
  minEyeConfidence: 0.6,       // 最小目信頼度
  maxFaceDistance: 100,        // 最大顔距離
  minLightingLevel: 0.3,       // 最小照明レベル
  smoothingFactor: 0.8,        // 平滑化係数
  calibrationRequired: true,    // キャリブレーション必須
  qualityThreshold: 0.5        // 品質閾値
};
```

### 通知設定
```typescript
// src/services/NotificationService.ts
const notificationSettings = {
  enableSound: true,           // 音声通知
  enableDesktop: true,         // デスクトップ通知
  focusReminders: true,        // 集中力リマインダー
  breakReminders: true,        // ブレークリマインダー
  healthWarnings: true         // 健康警告
};
```

## 📊 データ構造

### 視線追跡データ
```typescript
interface EyeTrackingResult {
  faceDetected: boolean;           // 顔検出状態
  faceConfidence: number;          // 顔検出信頼度
  leftEye: EyeData;               // 左目のデータ
  rightEye: EyeData;              // 右目のデータ
  gazePoint: GazePoint;           // 視線の位置
  landmarks: Landmark[];          // 顔のランドマーク
  quality: QualityMetrics;        // 品質指標
  metadata: ProcessingMetadata;   // 処理メタデータ
}
```

### 学習データ
```typescript
interface LearningData {
  sessionId: string;              // セッションID
  timestamp: Date;                // タイムスタンプ
  focusLevel: number;             // 集中レベル
  eyeStrain: number;              // 目の疲労度
  learningTime: number;           // 学習時間
  breaks: BreakData[];           // ブレーク情報
  metrics: PerformanceMetrics;    // パフォーマンス指標
}
```

## 🧪 テスト

### ユニットテスト
```bash
npm run test
```

### E2Eテスト
```bash
npm run test:e2e
```

### 視線追跡のテスト
```bash
npm run test:eyetracking
```

## 🚀 デプロイ

### 本番ビルド
```bash
npm run build
```

### Dockerでの実行
```bash
docker build -t sekisui .
docker run -p 3000:3000 sekisui
```

### Vercelでのデプロイ
```bash
npm install -g vercel
vercel --prod
```

## 🤝 コントリビューション

1. このリポジトリをフォーク
2. フィーチャーブランチを作成 (`git checkout -b feature/amazing-feature`)
3. 変更をコミット (`git commit -m 'Add amazing feature'`)
4. ブランチにプッシュ (`git push origin feature/amazing-feature`)
5. プルリクエストを作成

## 📝 ライセンス

このプロジェクトはMITライセンスの下で公開されています。詳細は[LICENSE](LICENSE)ファイルを参照してください。

## 🙏 謝辞

- [face-api.js](https://github.com/justadudewhohacks/face-api.js) - 顔認識ライブラリ
- [TensorFlow.js](https://www.tensorflow.org/js) - 機械学習フレームワーク
- [React](https://reactjs.org/) - UIライブラリ
- [Tailwind CSS](https://tailwindcss.com/) - CSSフレームワーク

## 📞 サポート

- **Issues**: [GitHub Issues](https://github.com/yourusername/sekisui/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/sekisui/discussions)
- **Wiki**: [プロジェクトWiki](https://github.com/yourusername/sekisui/wiki)

## 🔮 今後の計画

- [ ] モバイルアプリの開発
- [ ] クラウド同期機能
- [ ] 高度なAI分析
- [ ] 多言語対応
- [ ] アクセシビリティの向上
- [ ] リアルタイムコラボレーション

---

**Sekisui** - 未来の学習を、今日から始めましょう 🚀

*このプロジェクトは、学習効率の向上と健康管理を目的として開発されています。*
