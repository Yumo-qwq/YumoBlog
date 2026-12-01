'use strict';

const path = require('node:path');
const MarkdownIt = require('markdown-it');

// Register one Markdown renderer, using public APIs supported by Markdown-it 15.
const markdown = hexo.config.markdown;
const parser = new MarkdownIt(markdown.render);
for (const entry of markdown.plugins) {
  const name = typeof entry === 'string' ? entry : entry.name;
  const resolved = name.startsWith('.') ? path.resolve(hexo.base_dir, name) : name;
  const plugin = require(resolved);
  parser.use(plugin.full || plugin.default || plugin,
    typeof entry === 'string' ? undefined : entry.options);
}

function render(data, options) {
  const env = { postPath: data.path };
  return options && options.inline
    ? parser.renderInline(data.text, env)
    : parser.render(data.text, env);
}

for (const extension of ['md', 'markdown', 'mkd', 'mkdn', 'mdwn', 'mdtxt', 'mdtext']) {
  hexo.extend.renderer.register(extension, 'html', render, true);
}
