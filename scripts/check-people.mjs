import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script, runInNewContext} from 'node:vm';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const inlineScripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)]
  .filter(([, attributes]) => !attributes.includes('src=') && !attributes.includes('application/ld+json'));
for (const [, , source] of inlineScripts) new Script(source);
const dataScript = inlineScripts.find(([, , source]) => source.includes('const founders ='))[2];
const {founders, leadership} = runInNewContext(`${dataScript}; ({founders, leadership})`);
assert.equal(founders.map(p => p.name).join(','), 'Manoj,Aarti');
assert.equal(leadership.map(p => p.name).join(','), 'Satish,Roopa,Adam');
for (const person of [...founders, ...leadership]) {
  assert.match(person.name, /^\S+$/);
  assert.match(person.linkedin, /^https:\/\/www.linkedin.com\/in\//);
  assert(person.role);
}
for (const file of ['team-members.txt', 'alumni-members.txt']) {
  const rows = readFileSync(new URL(file, root), 'utf8').trim().split('\n');
  assert.equal(rows.shift(), 'name,linked-in,title,image');
  for (const row of rows) {
    const [name, linkedin, role] = row.split(',');
    assert.match(name, /^\S+$/, `${file}: ${name}`);
    if (linkedin) assert.match(linkedin, /^https:\/\/www.linkedin.com\/in\//);
    assert(role);
  }
  assert(html.includes(`/${file}?v=20261229-first-names`));
}
for (const file of ['index.html', 'blog.html', '2022/09/19/announcing-newsfetch.html', 'llms.txt']) {
  assert.equal(readFileSync(new URL(file, root), 'utf8').includes('Bharadwaj'), false, file);
}
const partners = html.split('id="partners"')[1].split('</section>')[0];
assert.match(partners, /id="associated-entity"/);
assert.match(partners, /Associated entity/);
assert.match(partners, /href="https:\/\/gowriai.ventures\/"/);
assert.match(partners, /class="associated-entity-mark"[^>]+src="\/assets\/images\/gowriai-mark.svg"/);
assert.match(partners, /<span>GowriAI<\/span>/);
assert.equal(partners.includes('GowriAI.Ventures'), false);
console.log('CloudCosmos checks passed: first names, preserved profile links, CSV loading, associated entity, and script syntax.');
