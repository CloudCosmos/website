(() => {
  if (!['cloudcosmos.tech', 'www.cloudcosmos.tech'].includes(location.hostname)) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  if (document.querySelector('script[data-cloudcosmos-analytics]')) return;

  const umami = document.createElement('script');
  umami.src = 'https://cloud.umami.is/script.js';
  umami.defer = true;
  Object.assign(umami.dataset, {
    cloudcosmosAnalytics: 'umami',
    websiteId: '5f7b036e-59f3-4887-83cb-d82186e5d28f',
    domains: 'cloudcosmos.tech,www.cloudcosmos.tech',
    excludeSearch: 'true', excludeHash: 'true', doNotTrack: 'true',
  });
  document.head.append(umami);

  const cloudflare = document.createElement('script');
  cloudflare.type = 'module';
  cloudflare.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  cloudflare.dataset.cloudcosmosAnalytics = 'cloudflare';
  cloudflare.dataset.cfBeacon = JSON.stringify({token: 'cb8871f1445a4eaba2bfea1373c71bf3'});
  document.head.append(cloudflare);
})();
