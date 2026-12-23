# kba977の空想庭院

个人博客源码，基于 [Hexo](https://hexo.io/) 8 + [NexT](https://theme-next.js.org/) 主题，线上地址：<https://kba977.github.io/>

## 分支

- `hexo`：源码（默认分支），在这里写文章
- `master`：生成的静态页面，由 GitHub Pages 托管，不要手动修改

## 本地开发

```bash
npm ci
npx hexo new "文章标题"   # 新建文章，生成在 source/_posts/
npx hexo server           # 本地预览 http://localhost:4000
```

## 上传照片

```bash
npm run photos -- ~/Pictures/黄山 travel/2026/huangshan
```

压缩文件夹里的照片（JPG、PNG、WebP、HEIC）、去掉 GPS 等信息后上传到腾讯云 COS，并输出可以直接粘贴进文章的 Markdown。原图不会改动；加 `--dry-run` 只处理不上传。

需要先安装并配置 [coscli](https://github.com/tencentyun/coscli)；HEIC 只支持在 macOS 上处理。

## 发布

推送到 `hexo` 分支后，GitHub Actions（`.github/workflows/deploy.yml`）会自动构建并发布到 `master`。

也可以在本地手动发布：`npx hexo clean && npx hexo deploy`
