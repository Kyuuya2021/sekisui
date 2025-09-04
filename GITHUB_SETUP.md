# GitHubリポジトリのセットアップ手順 🚀

このドキュメントでは、SekisuiプロジェクトをGitHubにアップロードする手順を説明します。

## 📋 前提条件

- GitHubアカウントを持っている
- Gitがローカルにインストールされている
- プロジェクトが既にGitリポジトリとして初期化されている

## 🔧 手順

### 1. GitHubでリポジトリを作成

1. **GitHubにログイン**
   - [github.com](https://github.com) にアクセス
   - アカウントにログイン

2. **新しいリポジトリを作成**
   - 右上の「+」ボタンをクリック
   - 「New repository」を選択

3. **リポジトリ情報を入力**
   ```
   Repository name: sekisui
   Description: 次世代学習支援システム - AI技術と視線追跡を活用した革新的な学習体験
   Visibility: Public（推奨）または Private
   Initialize this repository with: チェックを外す（既存のリポジトリがあるため）
   ```

4. **リポジトリを作成**
   - 「Create repository」をクリック

### 2. リモートリポジトリを追加

```bash
# リモートリポジトリを追加（YOUR_USERNAMEを実際のユーザー名に置き換え）
git remote add origin https://github.com/YOUR_USERNAME/sekisui.git

# リモートリポジトリの確認
git remote -v
```

### 3. メインブランチをプッシュ

```bash
# メインブランチをプッシュ
git push -u origin main

# 今後のプッシュは以下でOK
git push
```

### 4. ブランチ戦略の設定

```bash
# 開発用ブランチを作成
git checkout -b develop

# 開発ブランチをプッシュ
git push -u origin develop

# メインブランチに戻る
git checkout main
```

## 🌟 GitHubリポジトリの設定

### 1. リポジトリの説明を充実

- **About**セクションに詳細な説明を追加
- **Topics**に適切なタグを追加：
  ```
  eye-tracking, learning-analytics, ai-education, react, typescript, 
  face-api, machine-learning, educational-technology, focus-monitoring
  ```

### 2. README.mdの表示確認

- リポジトリのトップページでREADME.mdが正しく表示されることを確認
- 画像やリンクが正しく表示されることを確認

### 3. リポジトリの設定

- **Settings** → **General**でリポジトリ名と説明を確認
- **Settings** → **Pages**でGitHub Pagesの設定（必要に応じて）

## 📁 ファイル構成の確認

アップロード後、以下のファイルが正しく表示されることを確認：

```
sekisui/
├── README.md              # プロジェクト概要（⭐重要）
├── PROJECT_STRUCTURE.md   # プロジェクト構造の詳細説明
├── LICENSE                # MITライセンス
├── .gitignore            # Git除外設定
├── package.json           # Node.js依存関係
├── tsconfig.json          # TypeScript設定
├── vite.config.ts         # Vite設定
├── tailwind.config.js     # Tailwind CSS設定
├── src/                   # ソースコード
├── public/                # 静的ファイル
└── venv/                  # Python仮想環境（.gitignoreで除外）
```

## 🔍 アップロード後の確認事項

### 1. ファイルの表示確認
- [ ] README.mdが正しく表示される
- [ ] プロジェクト構造が分かりやすい
- [ ] ライセンス情報が表示される
- [ ] コードが正しく表示される

### 2. 機能の説明確認
- [ ] 視線追跡システムの説明
- [ ] AI学習コーチの機能
- [ ] 技術スタックの説明
- [ ] インストール手順
- [ ] 使用方法の説明

### 3. 開発者向け情報
- [ ] セットアップ手順
- [ ] 開発環境の構築
- [ ] テスト方法
- [ ] コントリビューション方法

## 🚀 次のステップ

### 1. リリースの作成
```bash
# タグを作成
git tag -a v1.0.0 -m "Initial release: 基本的な視線追跡システム"

# タグをプッシュ
git push origin v1.0.0
```

### 2. GitHub Pagesの設定（オプション）
- **Settings** → **Pages**
- Source: Deploy from a branch
- Branch: main
- フォルダ: / (root)

### 3. プロジェクトの宣伝
- 適切なタグと説明でリポジトリを検索しやすくする
- 関連するコミュニティで共有
- 技術ブログで紹介

## 🔧 トラブルシューティング

### よくある問題

1. **ファイルサイズが大きすぎる**
   ```bash
   # .gitignoreで大きなファイルを除外
   echo "*.zip" >> .gitignore
   echo "*.mp4" >> .gitignore
   ```

2. **機密情報が含まれている**
   ```bash
   # 機密情報を削除してから再コミット
   git filter-branch --force --index-filter \
     'git rm --cached --ignore-unmatch .env' \
     --prune-empty --tag-name-filter cat -- --all
   ```

3. **履歴が長すぎる**
   ```bash
   # 履歴をリセット（注意: 履歴が失われます）
   git checkout --orphan latest_branch
   git add -A
   git commit -am "Initial commit"
   git branch -D main
   git branch -m main
   git push -f origin main
   ```

## 📞 サポート

問題が発生した場合は：

1. **GitHub Issues**で問題を報告
2. **GitHub Discussions**で質問
3. **Stack Overflow**でタグ`git`、`github`を使用して質問

---

**Sekisui**プロジェクトのGitHubアップロードが完了したら、世界中の開発者と共有できます！🚀
