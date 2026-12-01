'use strict';

const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { parse } = require('hexo-front-matter');

// Use committed article history, not checkout times, for the update notice.
hexo.extend.filter.register('before_generate', async function() {
  const git = args => execFileSync('git', args, {
    cwd: this.base_dir,
    encoding: 'utf8',
    timeout: 10000,
    stdio: ['ignore', 'pipe', 'pipe']
  }).trim();

  let hasHistory = false;
  try {
    // Partial history cannot provide reliable update times for every article.
    hasHistory = git(['rev-parse', '--is-shallow-repository']) === 'false';
  } catch {
    // Source archives and machines without Git can still build the blog.
  }
  if (!hasHistory) {
    this.log.warn('Complete Git history unavailable; using article publication dates for update times');
  }

  for (const post of this.model('Post').toArray()) {
    // Explicit front-matter dates continue to take priority.
    if (parse(post.raw).updated) continue;

    const file = path.relative(this.base_dir,
      path.join(this.source_dir, post.source)).split(path.sep).join('/');
    let date = '';
    if (hasHistory) {
      try {
        date = git(['log', '-1', '--follow', '--format=%cI', '--', file]);
      } catch {
        this.log.warn(`Git history unavailable for ${file}; using its publication date`);
      }
    }
    // Untracked articles use their publication date until the first commit.
    const updated = date
      ? Math.max(post.date.valueOf(), Date.parse(date))
      : post.date.valueOf();

    post.updated = new Date(updated);
    await post.save();
  }
}, 5);
