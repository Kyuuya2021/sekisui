# プロジェクト構造 📁

このドキュメントでは、Sekisuiプロジェクトのファイル構造と各コンポーネントの役割について説明します。

## 🏗️ 全体構造

```
sekisui/
├── public/                 # 静的ファイル
│   ├── models/            # face-api.jsモデルファイル
│   └── favicon.ico        # ファビコン
├── src/                   # ソースコード
│   ├── components/        # Reactコンポーネント
│   ├── services/          # ビジネスロジックサービス
│   ├── hooks/             # カスタムReactフック
│   ├── contexts/          # Reactコンテキスト
│   ├── types/             # TypeScript型定義
│   ├── utils/             # ユーティリティ関数
│   ├── styles/            # スタイルファイル
│   ├── App.tsx            # メインアプリケーション
│   └── main.tsx           # エントリーポイント
├── venv/                  # Python仮想環境
├── requirements.txt       # Python依存関係
├── package.json           # Node.js依存関係
├── tsconfig.json          # TypeScript設定
├── vite.config.ts         # Vite設定
├── tailwind.config.js     # Tailwind CSS設定
├── README.md              # プロジェクト概要
├── PROJECT_STRUCTURE.md   # このファイル
└── .gitignore            # Git除外設定
```

## 📁 詳細構造

### `/public` - 静的ファイル

```
public/
├── models/                    # face-api.jsモデルファイル
│   ├── tiny_face_detector_model/    # 軽量顔検出モデル
│   ├── face_landmark_68_model/      # 68点顔ランドマークモデル
│   └── face_recognition_model/      # 顔認識モデル
└── favicon.ico               # ブラウザタブアイコン
```

**役割**: 
- 視線追跡に必要な機械学習モデル
- ブラウザで直接アクセス可能な静的ファイル

### `/src` - ソースコード

#### `/src/components` - Reactコンポーネント

```
components/
├── WebcamTracker.tsx         # 視線追跡メインコンポーネント
├── FocusDashboard.tsx        # 集中力ダッシュボード
├── LearningAnalytics.tsx     # 学習分析コンポーネント
├── SmartBreakSystem.tsx      # スマートブレークシステム
├── NotificationCenter.tsx    # 通知センター
├── SettingsPanel.tsx         # 設定パネル
├── CalibrationWizard.tsx    # キャリブレーションウィザード
└── common/                   # 共通コンポーネント
    ├── Button.tsx           # カスタムボタン
    ├── Modal.tsx            # モーダルダイアログ
    ├── Chart.tsx            # チャートコンポーネント
    └── Loading.tsx          # ローディング表示
```

**主要コンポーネント**:

- **WebcamTracker.tsx**: 視線追跡の核となるコンポーネント
  - カメラの初期化と管理
  - 視線追跡の開始/停止
  - リアルタイムデータの表示
  - キャリブレーション機能

- **FocusDashboard.tsx**: 集中力の可視化
  - リアルタイム集中度表示
  - 学習セッションの統計
  - パフォーマンス指標

- **LearningAnalytics.tsx**: 学習データの分析
  - 学習パターンの分析
  - 進捗の可視化
  - AI学習コーチの提案

#### `/src/services` - ビジネスロジックサービス

```
services/
├── EyeTrackingService.ts     # 視線追跡サービス
├── FocusDataService.ts       # 集中力データ管理
├── NotificationService.ts    # 通知管理
├── DataPersistenceService.ts # データ永続化
├── KeyboardMetricsService.ts # キーボードメトリクス
├── MouseMetricsService.ts    # マウスメトリクス
├── BiometricService.ts       # 生体データ処理
└── AILearningCoach.ts        # AI学習コーチ
```

**主要サービス**:

- **EyeTrackingService.ts**: 視線追跡の核となるサービス
  - face-api.jsとの統合
  - 顔検出と視線推定
  - キャリブレーション処理
  - 品質指標の計算

- **FocusDataService.ts**: 集中力データの管理
  - リアルタイムデータの収集
  - データの正規化と分析
  - WebSocket通信の管理

- **NotificationService.ts**: 通知システム
  - 優先度別通知管理
  - デスクトップ通知
  - 音声通知

#### `/src/hooks` - カスタムReactフック

```
hooks/
├── useFocusData.ts           # 集中力データ管理フック
├── useEyeTracking.ts         # 視線追跡フック
├── useNotifications.ts       # 通知管理フック
├── useSettings.ts            # 設定管理フック
├── useWebSocket.ts           # WebSocket通信フック
└── useLocalStorage.ts        # ローカルストレージフック
```

**主要フック**:

- **useFocusData.ts**: 集中力データの状態管理
  - リアルタイムデータの更新
  - データの永続化
  - 統計計算

- **useEyeTracking.ts**: 視線追跡の状態管理
  - カメラの状態管理
  - 追跡状態の管理
  - エラーハンドリング

#### `/src/contexts` - Reactコンテキスト

```
contexts/
├── LanguageContext.tsx       # 多言語対応
├── ThemeContext.tsx          # テーマ管理
├── UserContext.tsx           # ユーザー情報
├── SettingsContext.tsx       # 設定管理
└── NotificationContext.tsx   # 通知状態
```

**主要コンテキスト**:

- **LanguageContext.tsx**: 日本語/英語の切り替え
- **ThemeContext.tsx**: ダーク/ライトテーマの管理
- **UserContext.tsx**: ユーザー設定とデータの管理

#### `/src/types` - TypeScript型定義

```
types/
├── EyeTracking.ts            # 視線追跡関連の型
├── FocusData.ts              # 集中力データの型
├── Notifications.ts          # 通知関連の型
├── User.ts                   # ユーザー関連の型
├── Settings.ts               # 設定関連の型
└── Common.ts                 # 共通の型定義
```

**主要型定義**:

- **EyeTracking.ts**: 視線追跡のデータ構造
- **FocusData.ts**: 集中力と学習データの構造
- **Notifications.ts**: 通知システムの型定義

#### `/src/utils` - ユーティリティ関数

```
utils/
├── calculations.ts            # 計算ユーティリティ
├── formatters.ts             # データフォーマット
├── validators.ts             # バリデーション
├── constants.ts              # 定数定義
└── helpers.ts                # ヘルパー関数
```

**主要ユーティリティ**:

- **calculations.ts**: 統計計算と分析
- **formatters.ts**: 日時、数値のフォーマット
- **validators.ts**: データの検証

### `/venv` - Python仮想環境

```
venv/
├── bin/                      # Python実行ファイル
├── lib/                      # Pythonライブラリ
└── include/                  # ヘッダーファイル
```

**役割**: 
- キーロガー機能の実行環境
- Python依存関係の分離

## 🔧 設定ファイル

### `package.json` - Node.js設定
- 依存関係の管理
- スクリプトの定義
- プロジェクトメタデータ

### `tsconfig.json` - TypeScript設定
- コンパイルオプション
- 型チェック設定
- パス解決設定

### `vite.config.ts` - Vite設定
- ビルド設定
- 開発サーバー設定
- プラグイン設定

### `tailwind.config.js` - Tailwind CSS設定
- カスタムカラー
- レスポンシブ設定
- プラグイン設定

## 🚀 開発フロー

### 1. 開発環境の起動
```bash
npm run dev          # フロントエンド開発サーバー
source venv/bin/activate  # Python仮想環境の有効化
```

### 2. 視線追跡のテスト
```bash
# ブラウザで http://localhost:5176 にアクセス
# カメラ権限を許可
# 視線追跡機能をテスト
```

### 3. ビルドとデプロイ
```bash
npm run build        # 本番ビルド
npm run preview      # ビルド結果のプレビュー
```

## 📊 データフロー

```
カメラ → WebcamTracker → EyeTrackingService → FocusDataService → UI表示
   ↓
face-api.js → 顔検出 → 視線推定 → データ分析 → 可視化
```

## 🔍 デバッグとトラブルシューティング

### よくある問題

1. **カメラが起動しない**
   - ブラウザの権限設定を確認
   - HTTPS環境での実行を確認

2. **視線追跡が動作しない**
   - face-api.jsモデルの読み込みを確認
   - コンソールエラーを確認

3. **データが保存されない**
   - IndexedDBの権限を確認
   - ブラウザのストレージ設定を確認

### デバッグツール

- **ブラウザ開発者ツール**: コンソール、ネットワーク、ストレージ
- **React Developer Tools**: コンポーネントの状態確認
- **TypeScript**: 型エラーの早期発見

## 📈 パフォーマンス最適化

### 実装済みの最適化

- **Web Workers**: 重い処理のバックグラウンド実行
- **Canvas API**: 効率的な画像処理
- **WebGL**: GPU加速による高速処理
- **メモ化**: Reactコンポーネントの最適化

### 今後の最適化計画

- [ ] 仮想化による大量データの効率的表示
- [ ] Service Workerによるオフライン対応
- [ ] WebAssemblyによる高速計算
- [ ] ストリーミング処理によるリアルタイム性向上

---

この構造により、Sekisuiは保守性が高く、拡張しやすいアーキテクチャを実現しています。
