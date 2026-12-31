/* Granny Go source tracking: remembers where a visitor first came from
   (UTM tags, ?ref=, or the referring site) so every form and account
   sign-up can record it. First touch is kept; a later tagged visit
   updates the last touch. No personal data is collected. */
(function () {
  var KEY = 'gg_source_v1';
  function clean(v) { return String(v == null ? '' : v).trim().slice(0, 300); }
  function hostOf(url) {
    try { return new URL(url).hostname.replace(/^www\./, '').toLowerCase(); }
    catch (e) { return ''; }
  }
  function labelFor(host, utmSource) {
    var s = clean(utmSource).toLowerCase();
    var map = {
      reddit: 'Reddit', facebook: 'Facebook', fb: 'Facebook',
      instagram: 'Instagram', ig: 'Instagram', linkedin: 'LinkedIn',
      google: 'Google search', bing: 'Google search',
      kijiji: 'Kijiji', poster: 'Poster or flyer', flyer: 'Poster or flyer',
      qr: 'Poster or flyer', friend: 'Friend or family', referral: 'Friend or family'
    };
    if (map[s]) return map[s];
    if (s) return clean(utmSource);
    var h = host || '';
    if (h.indexOf('reddit.') > -1) return 'Reddit';
    if (h.indexOf('facebook.') > -1 || h === 'fb.com' || h.indexOf('fb.') === 0) return 'Facebook';
    if (h.indexOf('instagram.') > -1) return 'Instagram';
    if (h.indexOf('linkedin.') > -1) return 'LinkedIn';
    if (h.indexOf('google.') > -1 || h.indexOf('bing.') > -1 || h.indexOf('duckduckgo.') > -1) return 'Google search';
    if (h.indexOf('kijiji.') > -1) return 'Kijiji';
    return h || '';
  }
  var params = new URLSearchParams(location.search);
  var refParam = clean(params.get('ref') || params.get('src') || params.get('source'));
  var referrer = clean(document.referrer);
  var refHost = hostOf(referrer);
  if (refHost && refHost === location.hostname.replace(/^www\./, '').toLowerCase()) {
    referrer = ''; refHost = '';
  }
  var touch = {
    utm_source: clean(params.get('utm_source')) || refParam,
    utm_medium: clean(params.get('utm_medium')),
    utm_campaign: clean(params.get('utm_campaign')),
    utm_content: clean(params.get('utm_content')),
    utm_term: clean(params.get('utm_term')),
    referrer: referrer,
    landing_page: location.pathname,
    seen_at: new Date().toISOString()
  };
  touch.channel = labelFor(refHost, touch.utm_source);
  var hasSignal = !!(touch.utm_source || touch.utm_medium || touch.utm_campaign || touch.utm_content || referrer);
  var stored = null;
  try { stored = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { stored = null; }
  if (!stored || !stored.first) {
    stored = { first: touch, last: touch };
  } else if (hasSignal) {
    stored.last = touch;
  }
  try { localStorage.setItem(KEY, JSON.stringify(stored)); } catch (e) {}
  function data(howHeard) {
    var f = stored.first || touch, l = stored.last || f;
    return {
      how_heard: clean(howHeard) || l.channel || f.channel || '',
      channel: l.channel || f.channel || '',
      utm_source: l.utm_source || f.utm_source || '',
      utm_medium: l.utm_medium || f.utm_medium || '',
      utm_campaign: l.utm_campaign || f.utm_campaign || '',
      utm_content: l.utm_content || f.utm_content || '',
      utm_term: l.utm_term || f.utm_term || '',
      referrer: l.referrer || f.referrer || '',
      landing_page: f.landing_page || location.pathname,
      first_seen_at: f.seen_at || ''
    };
  }
  function line(howHeard) {
    var d = data(howHeard);
    var parts = [
      'how_heard=' + (d.how_heard || '(not given)'),
      'utm_source=' + (d.utm_source || '(none)'),
      'utm_medium=' + (d.utm_medium || '(none)'),
      'utm_campaign=' + (d.utm_campaign || '(none)')
    ];
    parts.push('utm_content=' + (d.utm_content || '(none)'));
    if (d.utm_term) parts.push('utm_term=' + d.utm_term);
    parts.push('referrer=' + (d.referrer || '(direct)'));
    parts.push('landing_page=' + d.landing_page);
    if (d.first_seen_at) parts.push('first_seen=' + d.first_seen_at);
    return 'Source: ' + parts.join(' | ');
  }
  window.GGSource = {
    data: data,
    line: line,
    channel: function () { return data('').channel; },
    /* Pre-select / pre-fill a "How did you hear about us?" field. */
    prefill: function (el) {
      if (!el || el.value) return;
      var c = data('').channel;
      if (!c) return;
      if (el.tagName === 'SELECT') {
        for (var i = 0; i < el.options.length; i++) {
          if (el.options[i].value === c || el.options[i].text === c) { el.selectedIndex = i; return; }
        }
      } else {
        el.value = c;
      }
    }
  };
})();
