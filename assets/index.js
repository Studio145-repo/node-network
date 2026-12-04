(function () {
  'use strict';
  var S = window.S145;
  function screenLine(p) {
    var offs = (p.accounts || []).filter(function (a) { return a.official; });
    if (!offs.length) {
      return '<div class="screenline">' + S.bandBadge(null) + ' ' + S.reviewBadge('Band data lacking — cannot screen') +
        '<div class="bline">Official v1.2 IG-RR not yet available. Public RR is not a band.</div></div>';
    }
    return '<div class="screenline">' + offs.map(function (a) {
      var o = a.official;
      var cave = o.review_caveat ? '<div class="bline">' + S.esc(o.review_caveat) + '</div>' : '';
      return '<div>' + S.esc(a.handle) + (a.display_name ? ' <b>' + S.esc(a.display_name) + '</b>' : '') + ' ' +
        S.bandBadge(o.official_band) + ' ' + S.reviewBadge(o.review_status) + S.rrExtra(o) +
        (o.page_type ? '<div class="bline">' + S.esc(o.page_type) + '</div>' : '') + cave +
        (o.former_handles_note ? '<div class="bline">' + S.esc(o.former_handles_note) + '</div>' : '') + '</div>';
    }).join('') + '</div>';
  }
  function screeningPanel(d) {
    var official = d.official;
    if (!official) return '';
    var acc = official.accounts || {};
    var groups = { review: [], dim: [], lacking: [] };
    Object.keys(acc).forEach(function (h) {
      var o = acc[h];
      var line = S.esc(h) + ' ' + S.bandBadge(o.official_band) + ' ' + S.reviewBadge(o.review_status) + S.rrExtra(o) +
        (o.page_type ? '<div class="bline">' + S.esc(o.page_type) + '</div>' : '') +
        (o.review_caveat ? '<div class="bline">' + S.esc(o.review_caveat) + '</div>' : '') +
        (o.former_handles_note ? '<div class="bline">' + S.esc(o.former_handles_note) + '</div>' : '') +
        S.officialFacts(o);
      if (o.review_status && o.review_status.indexOf('Consider for review') === 0) groups.review.push(line);
      else if (o.review_status && o.review_status.indexOf('Not qualifiable') === 0) groups.dim.push(line);
      else groups.lacking.push(line);
    });
    return '<div class="panel screenpanel"><div class="ptitle">QUALIFICATION SCREENING \u00b7 GROWTH PLAN v1.2</div>' +
      '<div class="lg"><div><b>Rule</b> Consider for review if the official weighted IG-RR band is above Dim (Steady / Bright / Outlier). Dim = not qualifiable for now. No official band = cannot screen. Public RR and net-score tiers are not used for this screen.</div>' +
      '<div><b>Consider for review</b></div><ul class="ul">' + (groups.review.length ? groups.review.map(function (x) { return '<li>' + x + '</li>'; }).join('') : '<li>None</li>') + '</ul>' +
      '<div><b>Not qualifiable for now (Dim)</b></div><ul class="ul">' + (groups.dim.length ? groups.dim.map(function (x) { return '<li>' + x + '</li>'; }).join('') : '<li>None</li>') + '</ul>' +
      '<div><b>Band data lacking</b></div><ul class="ul">' + (groups.lacking.length ? groups.lacking.map(function (x) { return '<li>' + x + '</li>'; }).join('') : '<li>None</li>') + '</ul>' +
      '<div class="bline">Slots and rights are follow-up after review, not blockers to entering review. Source dates live in data/official_bands.json.</div></div></div>';
  }
  function tile(d, slug) {
    var p = d.partners[slug], n = p.network;
    var rows = S.KEYS.map(function (k) {
      return '<div class="srow"><span class="ic">' + S.ICON[k] + '</span><span class="sl">' + S.LBL[k] +
        '</span><span class="sv">' + S.statval(n, k) + '</span><span class="sp">' + S.subpts(n.sub[k]) +
        '</span><span class="bar"><i style="width:' + S.barw(n.sub[k]) + '%"></i></span></div>';
    }).join('');
    var tags = p.pending.map(function () { return '<span class="tag">IG PENDING</span>'; }).join(' ');
    return '<a class="card" href="partner.html?id=' + encodeURIComponent(slug) + '" data-slug="' + S.esc(slug) + '">' +
      '<div class="chead"><img src="' + S.esc(p.avatar) + '" alt=""><div><div class="lv">NET SCORE <b>' + n.score +
      '</b></div><div class="cname">' + S.esc(p.short) + '</div><div class="cniche">' + S.esc(p.niche) + '</div></div></div>' +
      '<div class="cbadge">' + S.badge(n.tier) + ' ' + tags + '<span class="plat">' + S.plats(p) + '</span></div>' +
      (p.q1_status ? '<div class="bline">' + S.esc(p.q1_status) + '</div>' : '') +
      screenLine(p) +
      '<div class="stats">' + rows + '</div><div class="open">OPEN DASHBOARD \u25B8</div></a>';
  }
  function bench(d) {
    var p = d.partners[d.benchmark], n = p.network;
    var handles = p.accounts.map(function (a) { return S.PAB[a.platform] + ' ' + S.esc(a.handle); }).join(' \u00b7 ');
    return '<a class="card bench" href="partner.html?id=' + encodeURIComponent(d.benchmark) + '" data-slug="' + S.esc(d.benchmark) + '">' +
      '<div class="ptitle">OUR BENCHMARK</div><div class="cname">' + S.esc(p.short) + '</div><div class="lv">NET SCORE <b>' + n.score +
      '</b></div><div>' + S.badge(n.tier) + '</div><div class="bline">Net score is a public-capture benchmark only, not the qualification screen.</div><div class="bline">' + handles +
      '</div>' + screenLine(p) + '<div class="open">OPEN DASHBOARD \u25B8</div></a>';
  }
  S.load(function (d) {
    var sm = d.summary, lead = d.order[0];
    var tiers = Object.keys(sm.tiers).filter(function (t) { return sm.tiers[t]; });
    var acct = d.ig ? '<div class="section">STUDIO 145 ACCOUNT VIEWS (INSTAGRAM API)</div>' + S.acctBanners(d.ig) + '<div class="section">PARTNER NETWORK \u00b7 SAMPLED POSTS</div>' : '';
    var banners = acct + '<div class="banners">' +
      S.banner('PARTNERS \u00b7 SAMPLED POSTS TOTAL (' + sm.views_posts + ' POSTS)', S.ICON.views, S.full(sm.total_views), 'sum of views on recent sampled posts only (Nov 21 public capture), not account views for a period',
        'All ' + sm.partners + ' partners. ' + sm.views_posts + ' scored posts. Pinned posts left out.') +
      S.banner('PARTNERS \u00b7 SAMPLED POSTS ENGAGEMENT', S.ICON_ENG, S.full(sm.total_engagement), S.engLabel(sm),
        S.full(sm.total_likes) + ' likes + ' + S.full(sm.total_comments) + ' comments, same posts. Hidden counts are left out, not read as 0.') + '</div>';
    var glance = '<div class="glance small"><div><b>' + S.f(sm.total_followers) + '</b><span>followers across ' + sm.partners + ' partners</span></div>' +
      '<div><b>' + sm.accounts + '</b><span>public accounts checked</span></div>' +
      '<div><b>' + sm.sampled_posts + '</b><span>recent posts scored</span></div>' +
      '<div><b>' + tiers.map(function (t) { return sm.tiers[t]; }).join(' \u00b7 ') + '</b><span>' + tiers.join(' \u00b7 ') + '</span></div></div>';
    var legend = '<div class="legend panel"><div class="ptitle">HOW THE SCORE WORKS (PUBLIC CAPTURE — NOT THE QUALIFICATION SCREEN)</div><div class="lg">' +
      '<div><b>Weights</b> Reach 25 \u00b7 Median views 25 \u00b7 Public RR 25 \u00b7 Consistency 15 \u00b7 Coverage 10</div>' +
      '<div><b>Tiers</b> ' + ['Rookie', 'Champion', 'Ultimate', 'Mega'].map(S.badge).join(' ') + ' &nbsp;0-39 \u00b7 40-59 \u00b7 60-79 \u00b7 80-100. These tiers are not used to qualify pages.</div>' +
      '<div><b>Public RR</b> = (Comments\u00d73 + Likes) \u00f7 Views \u00d7 1000. Median per account. Not comparable to internal IG-RR and not a qualification band.</div>' +
      '<div><b>Official IG-RR</b> = (Comments\u00d73 + Shares\u00d73 + Saves\u00d72) \u00f7 Views \u00d7 1000 (Growth Plan v1.2). Bands: Dim &lt;14.44 \u00b7 Steady 14.44\u2013&lt;23.36 \u00b7 Bright 23.36\u2013&lt;33.13 \u00b7 Outlier \u226533.13. Consider for review if above Dim.</div>' +
      '<div><b>Blanks</b> A blank value shows as \u2014. It never counts as 0. Unconfirmed handles are not scored. Missing official bands stay unknown, not Dim.</div></div></div>';
    var gaps = '<div class="two"><div class="panel"><div class="ptitle">DATA GAPS</div><ul class="ul">' +
      d.gaps.map(function (g) { return '<li>' + S.esc(g) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="panel"><div class="ptitle">TOP FIX PER PARTNER</div><ul class="ul">' +
      d.order.map(function (s) { var p = d.partners[s]; return '<li><b class="o">' + S.esc(p.short) + '</b> ' + S.esc(p.fixes[0] || '') + '</li>'; }).join('') +
      '</ul></div></div>';
    document.getElementById('app').innerHTML =
      '<div class="top"><div class="kicker">STUDIO 145 \u00b7 PARTNER NETWORK</div><h1>Network status: <span class="o">' + sm.partners + ' partners</span></h1>' +
      '<div class="sub">' + S.esc(d.partners[lead].short) + ' leads at ' + S.esc(d.partners[lead].network.tier) + '. Click a tile to open that partner\u2019s dashboard.</div></div>' +
      banners + glance + screeningPanel(d) + '<div class="grid">' + d.order.map(function (s) { return tile(d, s); }).join('') + bench(d) + '</div>' +
      legend + gaps + S.foot(d);
  });
})();
