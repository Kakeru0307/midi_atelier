# midi-atelier

雰囲気文から form MIDI を生成し、履歴で WAV 再生するサイト。

## 構成

| 層 | 置き場 |
|---|---|
| UI | Vercel + Next.js（`web/`） |
| 生成 | Modal Starter（本線）／ローカル FastAPI（`server/`・開発） |
| ユーザー・履歴 | Supabase Postgres |
| 音源 | Supabase Storage（再生のみ・DL UI なし） |
| 認証 | Supabase Auth（Google）＋ `ALLOWED_EMAIL` 自分のみ |

本線生成: `kenkyuu/prttype/generate_form.py`（VA は `jp_condition_last` 固定。XLM-R 不使用）。

## 画面

| パス | 責務 |
|---|---|
| `/` | MIDI のメリット・複数ジャンル・生成へ |
| `/generate` | 文送信 → ジョブ。モーダルは閉じ可・数秒で消え、結果は履歴 |
| `/history` | 自分の生成の再生のみ |

## API（Modal / ローカル共通）

- `POST /api/generate` + `Authorization: Bearer <supabase_jwt>` `{ "text": "..." }` → `{ "id": "<generation_id>" }`
- ジョブが form → WAV → Storage → `generations.status=ready|failed`
- 履歴・再生 URL はフロントが Supabase（RLS）経由

## 環境変数

### `web/`（Vercel）

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_MODAL_API_URL`（またはローカル `http://127.0.0.1:8000`）
- `NEXT_PUBLIC_ALLOWED_EMAIL`

### Modal / `server/`

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ALLOWED_EMAIL`
- ckpt・SoundFont は Volume / ローカルパス（`SOUNDFONT` 可）

## セットアップ概要

1. Supabase でプロジェクト作成 → SQL Editor で `supabase/migrations/001_init.sql` を実行
2. Authentication → Providers → Google を有効化。Redirect URL に `http://localhost:3000/auth/callback` と Vercel URL を追加
3. `web/.env.local` と `server/.env` を `.env.example` から作成し、`ALLOWED_EMAIL` を自分の Google メールに
4. ローカル:  
   - `cd web && npm run dev`  
   - `cd server && pip install -r requirements.txt && python app_local.py`  
   （venv は kenkyuu 側を使い、`PYTHONPATH` に `kenkyuu/prttype` が通る状態が安全）
5. Modal（公開生成）: Volume に ckpt / `server` / `prttype` を載せ `modal deploy modal_app.py`。Secret `midi-atelier-secrets` に Supabase キーと `ALLOWED_EMAIL`
6. Vercel に `web/` をデプロイ（Root Directory = `midi-atelier/web`）

## やらないこと

- Vercel 上での `generate_form`
- XLM-R
- MIDI/WAV ダウンロード UI
