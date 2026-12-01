'use strict';

const highlight = require('highlight.js');
const slugify = require('uslug');

// Preserve existing article anchors and code styles when upgrading Markdown-it.
module.exports = function markdownCompat(md) {
  const escape = md.utils.escapeHtml;
  md.linkify.set({ fuzzyLink: true, fuzzyEmail: true });
  md.options.highlight = (code, language) => {
    let content = escape(code);
    if (language && highlight.getLanguage(language)) {
      content = highlight.highlight(code, { language, ignoreIllegals: true }).value;
    }
    return `<pre class="highlight"><code class="${escape(language || '')}">${content}</code></pre>`;
  };

  md.core.ruler.push('blog_heading_ids', state => {
    const counts = new Map();
    const headings = [];
    for (let i = 0; i < state.tokens.length; i++) {
      const token = state.tokens[i];
      const inline = state.tokens[i + 1];
      if (token.type !== 'heading_open' || !inline || inline.type !== 'inline') continue;
      const children = inline.children || [];
      const title = children[0] && children[0].type === 'link_open'
        ? children[1].content
        : children.reduce((text, child) => text + child.content, '');
      const base = slugify(title);
      const count = (counts.get(base) || 0) + 1;
      counts.set(base, count);
      const id = base + (count > 1 ? `-${count}` : '');
      token.attrSet('id', id);
      headings.push({ id, title, level: Number(token.tag.slice(1)) });
    }
    state.env.blogHeadings = headings;
  });

  md.renderer.rules.heading_open = (tokens, index, options, env, renderer) => {
    const id = escape(tokens[index].attrGet('id'));
    return renderer.renderToken(tokens, index, options) +
      `<a class="markdownIt-Anchor" href="#${id}"></a> `;
  };

  // Keep @[toc] support without reparsing heading text as HTML or Markdown.
  md.inline.ruler.after('emphasis', 'blog_toc', (state, silent) => {
    const match = /^@\[toc\]/i.exec(state.src.slice(state.pos));
    if (!match || silent) return false;
    state.push('blog_toc', '', 0);
    state.pos += match[0].length;
    return true;
  });
  md.renderer.rules.blog_toc = (tokens, index, options, env) => {
    const root = { children: [] };
    const stack = [{ level: 1, node: root }];
    for (const heading of env.blogHeadings || []) {
      if (heading.level < 2) continue;
      while (stack.length > 1 && stack[stack.length - 1].level >= heading.level) stack.pop();
      const node = { ...heading, children: [] };
      stack[stack.length - 1].node.children.push(node);
      stack.push({ level: heading.level, node });
    }
    const list = (nodes, top) => `<ul${top ? ' class="markdownIt-TOC"' : ''}>` +
      nodes.map(node => `<li><a href="#${escape(node.id)}">${escape(node.title)}</a>` +
        (node.children.length ? list(node.children, false) : '') + '</li>').join('') + '</ul>';
    return root.children.length ? list(root.children, true) : '';
  };
};
