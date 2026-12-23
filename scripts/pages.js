'use strict';

// 页面正文里的占位注释，在渲染时换成自动生成的内容：
//   <!-- taxonomy -->   全部分类和标签
//   <!-- books --> <!-- movies --> <!-- games -->   source/_data/shelf.yml 里的清单
const { escapeHTML } = require('hexo-util');

const urlFor = path => hexo.extend.helper.get('url_for').call(hexo, path);

const chips = (items, prefix) => items.filter(item => item.length).sort('-length').map(item =>
  `<a href="${urlFor(item.path)}">${prefix}${escapeHTML(item.name)}<span>${item.length}</span></a>`).join('');

const taxonomy = site => `<h2>分类</h2><div class="taxonomy taxonomy-categories">${chips(site.categories, '')}</div>
<h2>标签</h2><div class="taxonomy">${chips(site.tags, '# ')}</div>`;

const shelf = name => site => Object.entries(site.data.shelf[name]).map(([group, items]) =>
  `<h2>${escapeHTML(group)}<span class="shelf-count">${items.length}</span></h2><div class="shelf">${items.map(({ title, cover }) =>
    `<figure><img src="${cover}" alt="${escapeHTML(title)}" loading="lazy"><figcaption>${escapeHTML(title)}</figcaption></figure>`).join('')}</div>`).join('\n');

const blocks = { taxonomy, books: shelf('books'), movies: shelf('movies'), games: shelf('games') };
const placeholder = /<!-- (taxonomy|books|movies|games) -->/g;

hexo.extend.filter.register('template_locals', locals => {
  const { page, site } = locals;
  if (page.layout !== 'page' || !page.content) return;
  const content = page.content.replace(placeholder, (_, name) => blocks[name](site));
  // 不改动原页面，否则本地预览刷新后占位注释就没了
  if (content !== page.content) locals.page = Object.create(page, { content: { value: content, enumerable: true } });
});
