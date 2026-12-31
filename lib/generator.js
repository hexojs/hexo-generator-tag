'use strict';

const pagination = require('hexo-pagination');

function lowercaseTags(tags, posts) {
  const groups = new Map();
  tags.forEach(tag => {
    if (!tag.length) return;
    const path = tag.path.toLowerCase();
    if (!groups.has(path)) groups.set(path, []);
    groups.get(path).push(tag);
  });

  return Array.from(groups, ([path, group]) => {
    const {name, length} = group[0];
    if (group.length === 1) return {name, path, length, posts: group[0].posts};

    const ids = new Set();
    group.forEach(tag => tag.posts.forEach(post => ids.add(post._id)));
    return {name, path, length: ids.size, posts: posts.filter(post => ids.has(post._id))};
  });
}

module.exports = function(locals) {
  const config = this.config;
  const perPage = config.tag_generator.per_page;
  const paginationDir = config.pagination_dir || 'page';
  const orderBy = config.tag_generator.order_by || '-date';
  const tags = locals.tags;
  let tagDir;

  const routes = config.tag_generator.lowercase ? lowercaseTags(tags, locals.posts) : tags;
  const pages = routes.reduce((result, tag) => {
    if (!tag.length) return result;

    const posts = tag.posts.sort(orderBy);
    const data = pagination(tag.path, posts, {
      perPage: perPage,
      layout: ['tag', 'archive', 'index'],
      format: paginationDir + '/%d/',
      data: {
        tag: tag.name
      }
    });

    return result.concat(data);
  }, []);

  // generate tag index page, usually /tags/index.html
  if (config.tag_generator.enable_index_page) {
    tagDir = config.tag_dir;
    if (tagDir[tagDir.length - 1] !== '/') {
      tagDir += '/';
    }

    pages.push({
      path: tagDir,
      layout: ['tag-index', 'tag', 'archive', 'index'],
      posts: locals.posts,
      data: {
        base: tagDir,
        total: 1,
        current: 1,
        current_url: tagDir,
        posts: locals.posts,
        prev: 0,
        prev_link: '',
        next: 0,
        next_link: '',
        tags: tags
      }
    });
  }

  return pages;
};
