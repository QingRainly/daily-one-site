# 一日一站

每天新建一个有实际用途的网站。主站是目录页，每个每日网站放在 `sites/YYYY-MM-DD-slug/` 下，并登记到 `data/sites.json`。

## 结构

- `index.html`：主站目录
- `assets/`：主站样式与脚本
- `data/sites.json`：网站登记表
- `sites/`：每日网站，每个子目录自包含
- `DESIGN.md`：全站设计规范（简约、高级、专业），每个新站必须遵循

## 部署

静态站点，无构建步骤。Cloudflare Pages 输出目录为仓库根目录（`.`）。
