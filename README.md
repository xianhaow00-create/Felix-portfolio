# Felix Wu · Portfolio

中国风 × 现代交互的作品集网站（React 18 + Vite 5）。

## 本地开发
```bash
npm install
npm run dev        # http://localhost:5173
```

## 构建
```bash
npm run build      # 产物输出到 dist/
npm run preview    # 本地预览构建结果
```

## 部署（GitHub + Netlify）
- 仓库根即项目根，`netlify.toml` 已配置：
  - Build command: `npm run build`
  - Publish directory: `dist`
  - SPA 重定向：`public/_redirects`（`/* → /index.html`）
- 在 Netlify 选择 "Deploy from Git" → 关联本仓库即可，无需额外设置。

## 注意
- `index.html`（根目录）是中国风石头 Hero 的源文件，改动后需重新 `npm run build` 才会进入 `dist/`。
- `node_modules/`、`dist/`、`dist-*/` 等已被 `.gitignore` 排除，请勿提交。
