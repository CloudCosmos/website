import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../assets/analytics.js', import.meta.url), 'utf8');
for (const [hostname, preferences, expected] of [
  ['cloudcosmos.tech', {}, 2], ['www.cloudcosmos.tech', {}, 2],
  ['localhost', {}, 0], ['cloudcosmos.github.io', {}, 0],
  ['cloudcosmos.tech', {globalPrivacyControl: true}, 0],
  ['cloudcosmos.tech', {doNotTrack: '1'}, 0],
]) {
  const scripts = [];
  const context = vm.createContext({
    location: {hostname}, navigator: preferences,
    document: {
      querySelector: () => scripts[0], createElement: () => ({dataset: {}}),
      head: {append: script => scripts.push(script)},
    },
  });
  vm.runInContext(source, context);
  vm.runInContext(source, context);
  assert.equal(scripts.length, expected, hostname);
  if (expected) {
    assert.equal(scripts[0].dataset.websiteId, '5f7b036e-59f3-4887-83cb-d82186e5d28f');
    assert.equal(scripts[0].dataset.excludeSearch, 'true');
    assert.equal(scripts[1].type, 'module');
    assert.equal(JSON.parse(scripts[1].dataset.cfBeacon).token, 'cb8871f1445a4eaba2bfea1373c71bf3');
  }
}
for (const path of ['index.html', 'blog.html', '2022/09/19/announcing-newsfetch.html']) {
  const html = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  assert.equal(html.split('src="/assets/analytics.js?v=1"').length - 1, 1, path);
  assert.equal(html.includes('https://cloud.umami.is/script.js'), false, path);
  assert.equal(html.includes('https://static.cloudflareinsights.com/beacon.min.js'), false, path);
}
console.log('CloudCosmos analytics checks passed for all three public pages.');
