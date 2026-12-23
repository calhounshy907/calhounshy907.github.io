# 博客维护指南（给 agent）

个人博客，Hexo 8 + NexT 8（Muse 方案），线上地址 <https://kba977.github.io/>。早期以技术文章为主，之后主要记录旅行、徒步、健身、读书、影视。

**仓库是公开的**：提交的任何内容，包括草稿和 Git 历史，外人都能看到，事后很难彻底清除。

## 分支与发布

- `hexo`：源码，默认分支，所有修改都在这里。
- `master`：自动生成的网页，GitHub Pages 从这里发布。不要手动修改，也不要和 `hexo` 互相合并（两者没有共同历史）。
- 推送到 `hexo` 就等于上线：GitHub Actions 会构建并发布。只在用户明确要求时才 commit 和 push。
- 动手前先 `git fetch`，确认本地没有落后于 `origin/hexo`。
- 推送后确认 Deploy 工作流成功，再打开线上页面检查；页面更新可能晚一两分钟。
- Commit message 用英文，遵循 Conventional Commits。

## 常用命令

```bash
npm ci                                          # 安装依赖
npx hexo new post --path "旅行/标题" "标题"       # 新建文章
npx hexo server                                 # 本地预览 http://localhost:4000
npx hexo clean && npx hexo generate             # 完整构建，提交前必跑，不能有 ERROR
npm run photos -- <照片文件夹> <COS 路径>         # 上传照片，输出 Markdown
```

## 写文章

- 文件放在 `source/_posts/<分类>/`。网址由发布日期、目录名和文件名组成，**已发布的文章不要移动、改名或改日期**，否则旧链接会失效。
- 分类写在 front matter 里就会自动生成，不用提前创建：

  ```yaml
  ---
  title: 标题
  date: 2026-01-01 12:00:00
  tags: [标签]
  categories: [旅行]
  ---
  ```

- 首段之后加 `<!-- more -->`，首页只显示它前面的内容。
- 经历、数据、评分和感受以用户提供的为准，缺了就问，不要编造。

| 分类 | COS 路径示例 | 写法 |
|---|---|---|
| 旅行 | `travel/2026/huangshan` | 一次行程一篇 |
| 徒步 | `hiking/2026/wugongshan` | 一条路线一篇，记距离、爬升、用时 |
| 健身 | `fitness/2026/12` | 每月一篇小结 |
| 读书 | `books/2026` | 有感想的单独写，其余放进年度书单 |
| 影视 | `movies/2026` | 有感想的单独写，其余放进年度片单 |

写法是建议，以用户的要求为准。

## 作品页

`source/projects/index.md`，每个作品是一个 `<div class="project">` 卡片（截图、名称、介绍、链接）。截图用 1280×800 窗口，上传到 COS 的 `projects`。放哪些作品由用户决定，不要自行增加。

## 图片（腾讯云 COS）

- 图片存在 COS 桶 `blog-1256977701`（`ap-chengdu`），不要提交到仓库。
- 一律用 `npm run photos` 上传，不要直接传原图：脚本会去掉 GPS 等信息并压缩。加 `--dry-run` 只处理不上传。
- 用 `coscli` 管理桶，配置在用户本机的 `~/.cos.yaml`。里面有密钥，不要输出、复制或提交它的内容。
- COS 上的删除按不可恢复处理：先列出清单，核对有没有文章在引用，备份到本地，用户确认后再删。
- 2015–2020 年的旧文章也引用桶里的图片（中文目录），不要当作无用文件清理。

## 隐私

发布前检查文字和图片，发现以下内容先提醒用户：手机号、微信、住址、证件、车牌、他人正脸，以及能看出住处的轨迹图。行程中的实时位置，建议回来后再发。

## 容易踩的坑

- 主题装在 `node_modules` 里，配置改 `_config.next.yml`；不要改 `node_modules`，升级会丢。
- 辅助脚本放 `tools/`，不要放 `scripts/`：Hexo 会自动执行 `scripts/` 里的 JS。
- `package.json` 里 `overrides` 的 `parse5` 和 `domutils` 用于修复安全漏洞，等上游更新后可以删除。
- npm 使用 npmmirror 源时 `npm audit` 不可用，要加 `--registry=https://registry.npmjs.org`。
- 报错 `Could not load the "sharp" module`：多半是用到了 ChatGPT 应用自带的 Node。用 `which node` 检查，换成 nvm 的 Node。
- 自定义域名已停用，不要恢复 `CNAME` 文件。
- 左下角的猫来自 `hexo-helper-live2d`，在 `_config.yml` 的 `live2d` 里配置。
