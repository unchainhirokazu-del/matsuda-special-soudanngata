# 松田スペシャル 排水管工事サイト（試作）

排水管工事会社のホームページの見本です。会社情報・料金・事例・記事は架空の内容で、フォームはどこにも送信されません。

## 公開

GitHub Pages の Settings → Pages で「Deploy from a branch」、`main` / `(root)` を選びます。

## 編集

- 文章と料金: `src/content.mjs`、ページの構成: `src/build.mjs`
- 写真: `src/photos/` の JPEG を差し替えて `python3 src/images.py`（Pillow が必要）
- 変更後に `node src/build.mjs` を実行すると `index.html` が書き出されます
- 本番公開の前に、`src/build.mjs` の `noindex` の行を外してください

## 素材

写真は Unsplash（Unsplash License）、アイコンは Phosphor Icons（MIT）、動きは GSAP（Standard License）です。
