/* Shared code for every page: data access, labels, header/footer, filtering,
   organization cards and URL helpers. Plain JavaScript, no build step.
   Loaded after data/organizations.js. Exposes window.CCDRN. */
(function () {
  'use strict'

  var DATA = window.CCDRN_DATA || { meta: null, organizations: [] }
  var ORGS = DATA.organizations || []

  // ---------------------------------------------------------------- taxonomies
  var COUNTIES = [
    { id: 'montgomery', label: 'Montgomery County' },
    { id: 'prince-georges', label: "Prince George's County" },
    { id: 'frederick', label: 'Frederick County' },
    { id: 'statewide', label: 'Throughout Maryland' },
    { id: 'other', label: 'Other counties / DC / VA' },
  ]
  var POPULATIONS = [
    { id: 'low-income', label: 'Low-income residents' },
    { id: 'disabilities', label: 'People with disabilities' },
    { id: 'older-adults', label: 'Older adults' },
    { id: 'youth', label: 'Youth' },
    { id: 'english-learners', label: 'English-language learners' },
    { id: 'veterans', label: 'Veterans' },
    { id: 'formerly-incarcerated', label: 'Formerly incarcerated individuals' },
    { id: 'rural', label: 'Rural communities' },
  ]
  var ACTIVITY_OPTIONS = [
    { id: 'all', label: 'All organizations' },
    { id: 'seeking', label: 'Seeking assistance', hint: 'Includes organizations that also provide' },
    { id: 'providing', label: 'Providing assistance', hint: 'Includes organizations that also seek' },
    { id: 'both', label: 'Both seeking and providing' },
    { id: 'neither', label: 'Neither indicated', hint: 'Answered no to both questions on the roster' },
  ]
  var COUNTY_FILTER_OPTIONS = [{ id: 'all', label: 'All locations' }].concat(COUNTIES, [
    { id: 'unspecified', label: 'Location not specified', hint: 'No geographic category was marked on the roster' },
  ])
  var POPULATION_FILTER_OPTIONS = POPULATIONS.concat([{ id: 'unspecified', label: 'Population not specified' }])
  var SORT_OPTIONS = [
    { id: 'name-asc', label: 'Name (A to Z)' },
    { id: 'name-desc', label: 'Name (Z to A)' },
  ]
  var INTENTS = {
    'find-providers': {
      title: 'Showing organizations that indicated they can provide assistance',
      body: 'Based on what representatives reported at the fair. Specific services have not yet been confirmed, so add a location or population to narrow the list, then contact organizations directly.',
    },
    'find-seekers': {
      title: 'Showing organizations that indicated they are seeking assistance',
      body: 'Based on what representatives reported at the fair. Specific needs have not yet been confirmed.',
    },
    'my-county': {
      title: 'Showing organizations in the location you selected',
      body: 'Organizations that marked “Throughout Maryland” are listed under that option. Change the location filter to compare areas.',
    },
    community: {
      title: 'Showing organizations serving the population you selected',
      body: 'Change the population filter to compare communities, or add an assistance status.',
    },
    both: {
      title: 'Showing organizations that both seek and provide assistance',
      body: 'These organizations may be the most natural partners for reciprocal collaboration.',
    },
  }
  var RECORD_STATUS = {
    verified: { label: 'Verified', description: 'Information confirmed with the organization.' },
    'imported-unverified': {
      label: 'Imported, not yet verified',
      description:
        'Imported from the Capital Counties Digital Resource Fair participant roster and awaiting confirmation by the organization. Assistance status reflects what its representatives reported at the event.',
    },
  }

  function labelOf(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].label
    return id
  }
  var countyLabel = function (id) { return labelOf(COUNTIES, id) }
  var populationLabel = function (id) { return labelOf(POPULATIONS, id) }
  var countyFilterLabel = function (id) { return labelOf(COUNTY_FILTER_OPTIONS, id) }
  var populationFilterLabel = function (id) { return labelOf(POPULATION_FILTER_OPTIONS, id) }
  var hasId = function (list, id) { return list.some(function (o) { return o.id === id }) }

  // ---------------------------------------------------------------- helpers
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many || one + 's') }
  function midSentence(label) { return label.replace(/^[A-Z](?=[a-z])/, function (c) { return c.toLowerCase() }) }

  var ICONS = {
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    'map-pin': '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    sliders: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
    sort: '<path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/>',
    'shield-check': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    compass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',
    'hand-helping': '<path d="M11 12h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 14"/><path d="m7 18 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"/><path d="m2 13 6 6"/>',
    'book-open': '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    'external-link': '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    'search-x': '<path d="m13.5 8.5-5 5"/><path d="m8.5 8.5 5 5"/><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    filter: '<path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"/>',
    lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    laptop: '<path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/>',
  }
  function icon(name, size) {
    size = size || 18
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>'
  }

  // ---------------------------------------------------------------- URL state
  var PARAM = { query: 'q', activity: 'activity', county: 'county', populations: 'pop', sort: 'sort', intent: 'intent' }
  var DEFAULTS = { query: '', activity: 'all', county: 'all', populations: [], sort: 'name-asc', intent: null }

  function parseFilters(search) {
    var p = new URLSearchParams(search || '')
    var activity = p.get(PARAM.activity)
    var county = p.get(PARAM.county)
    var sort = p.get(PARAM.sort)
    var intent = p.get(PARAM.intent)
    var pops = (p.get(PARAM.populations) || '').split(',').map(function (s) { return s.trim() }).filter(function (s) { return s && hasId(POPULATION_FILTER_OPTIONS, s) })
    return {
      query: p.get(PARAM.query) || '',
      activity: hasId(ACTIVITY_OPTIONS, activity) ? activity : 'all',
      county: hasId(COUNTY_FILTER_OPTIONS, county) ? county : 'all',
      populations: pops.filter(function (v, i) { return pops.indexOf(v) === i }),
      sort: hasId(SORT_OPTIONS, sort) ? sort : 'name-asc',
      intent: intent && INTENTS[intent] ? intent : null,
    }
  }
  function serializeFilters(f) {
    var p = new URLSearchParams()
    if (f.query && f.query.trim()) p.set(PARAM.query, f.query.trim())
    if (f.activity && f.activity !== 'all') p.set(PARAM.activity, f.activity)
    if (f.county && f.county !== 'all') p.set(PARAM.county, f.county)
    if (f.populations && f.populations.length) p.set(PARAM.populations, f.populations.join(','))
    if (f.sort && f.sort !== 'name-asc') p.set(PARAM.sort, f.sort)
    if (f.intent) p.set(PARAM.intent, f.intent)
    return p.toString()
  }
  /** Relative link into the directory with the given filters, e.g. directoryUrl({ activity: 'providing' }). */
  function directoryUrl(partial) {
    var f = Object.assign({}, DEFAULTS, partial || {})
    var qs = serializeFilters(f)
    return 'directory.html' + (qs ? '?' + qs : '')
  }
  function profileUrl(org) { return 'organization.html?org=' + encodeURIComponent(org.slug) }
  function countActive(f) {
    var n = 0
    if (f.query.trim()) n++
    if (f.activity !== 'all') n++
    if (f.county !== 'all') n++
    n += f.populations.length
    return n
  }

  // ---------------------------------------------------------------- filtering
  function normalize(t) { return String(t).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase() }
  var searchCache = new Map()
  function searchText(org) {
    if (searchCache.has(org.id)) return searchCache.get(org.id)
    var parts = [org.name].concat(org.aliases || [], [org.description || ''], org.counties.map(countyLabel), org.populationsServed.map(populationLabel))
    var t = normalize(parts.join(' \n '))
    searchCache.set(org.id, t)
    return t
  }
  function matches(org, f) {
    var terms = normalize(f.query).split(/\s+/).filter(Boolean)
    if (terms.length) { var hay = searchText(org); for (var i = 0; i < terms.length; i++) if (hay.indexOf(terms[i]) === -1) return false }
    switch (f.activity) {
      case 'seeking': if (org.seekingAssistance !== true) return false; break
      case 'providing': if (org.providingAssistance !== true) return false; break
      case 'both': if (!(org.seekingAssistance === true && org.providingAssistance === true)) return false; break
      case 'neither': if (!(org.seekingAssistance === false && org.providingAssistance === false)) return false; break
    }
    if (f.county === 'unspecified') { if (org.counties.length) return false }
    else if (f.county !== 'all' && org.counties.indexOf(f.county) === -1) return false
    if (f.populations.length) {
      var ok = f.populations.some(function (p) { return p === 'unspecified' ? org.populationsServed.length === 0 : org.populationsServed.indexOf(p) !== -1 })
      if (!ok) return false
    }
    return true
  }
  function applyFilters(f) {
    var out = ORGS.filter(function (o) { return matches(o, f) })
    out.sort(function (a, b) { return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }) })
    if (f.sort === 'name-desc') out.reverse()
    return out
  }
  function bySlug(slug) { for (var i = 0; i < ORGS.length; i++) if (ORGS[i].slug === slug) return ORGS[i]; return null }

  // ---------------------------------------------------------------- rendering pieces
  function statusSentence(o) {
    if (o.seekingAssistance && o.providingAssistance) return 'Indicated that it is seeking assistance and can provide assistance'
    if (o.providingAssistance) return 'Indicated that it can provide assistance'
    if (o.seekingAssistance) return 'Indicated that it is seeking assistance'
    if (o.seekingAssistance === false && o.providingAssistance === false) return 'Did not indicate seeking or providing assistance'
    return 'Assistance status not recorded'
  }
  function badges(o, md) {
    var cls = 'badge' + (md ? ' badge--md' : '')
    var sz = md ? 16 : 14
    if (!o.seekingAssistance && !o.providingAssistance) {
      var neither = o.seekingAssistance === false && o.providingAssistance === false
      return '<div class="badges"><span class="' + cls + ' badge--muted">' + (neither ? 'Neither indicated' : 'Status not recorded') + '</span></div>'
    }
    var h = '<div class="badges">'
    if (o.providingAssistance) h += '<span class="' + cls + ' badge--providing">' + icon('hand-helping', sz) + 'Providing</span>'
    if (o.seekingAssistance) h += '<span class="' + cls + ' badge--seeking">' + icon('handshake', sz) + 'Seeking</span>'
    return h + '</div>'
  }
  function recordTag(status) {
    var meta = RECORD_STATUS[status] || RECORD_STATUS['imported-unverified']
    return '<span class="record-tag' + (status === 'verified' ? ' record-tag--verified' : '') + '">' + icon(status === 'verified' ? 'shield-check' : 'info', 13) + esc(meta.label) + '</span>'
  }
  function tagList(items, max, ariaLabel) {
    if (!items.length) return ''
    var shown = max ? items.slice(0, max) : items
    var hidden = items.length - shown.length
    return '<ul class="tags"' + (ariaLabel ? ' aria-label="' + esc(ariaLabel) + '"' : '') + '>' +
      shown.map(function (t) { return '<li><span class="tag">' + esc(t) + '</span></li>' }).join('') +
      (hidden > 0 ? '<li><span class="tag tag--outline">+' + hidden + ' more</span></li>' : '') + '</ul>'
  }
  var FALLBACK_DESCRIPTION = 'Participating organization in the Capital Counties Digital Resource Fair.'
  function orgCard(o, headingTag) {
    var H = headingTag || 'h3'
    var loc = o.counties.length ? o.counties.map(countyLabel).join(' · ') : 'Location not specified'
    return '<article class="card">' +
      '<div class="card__top">' + badges(o) + recordTag(o.recordStatus) + '</div>' +
      '<' + H + ' class="card__title"><a href="' + profileUrl(o) + '">' + esc(o.name) + '</a></' + H + '>' +
      '<p class="card__loc">' + icon('map-pin', 16) + '<span><span class="sr-only">Location: </span>' + esc(loc) + '</span></p>' +
      (o.description ? '<p class="card__desc card__desc--real">' + esc(o.description) + '</p>' : '<p class="card__desc">' + FALLBACK_DESCRIPTION + '</p>') +
      '<div class="card__tags">' + (o.populationsServed.length ? tagList(o.populationsServed.map(populationLabel), 3, 'Populations served by ' + o.name) : '<p class="small muted">Populations served not specified</p>') + '</div>' +
      '<div class="card__foot"><a class="text-link" href="' + profileUrl(o) + '">View profile<span class="sr-only">: ' + esc(o.name) + '</span>' + icon('arrow-right', 16) + '</a></div>' +
      '</article>'
  }

  // ---------------------------------------------------------------- shell (header, banner, footer)
  var NAV = [
    { href: 'index.html', label: 'Home', page: 'home' },
    { href: 'directory.html', label: 'Directory', page: 'directory' },
    { href: 'collaborate.html', label: 'Collaborate', page: 'collaborate' },
    { href: 'about.html', label: 'About', page: 'about' },
  ]
  function logoSvg() {
    return '<svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="5" fill="#123D59"/><g stroke="#E7F0F4" stroke-width="2" fill="none" stroke-linecap="round"><line x1="9" y1="22" x2="16" y2="11"/><line x1="16" y1="11" x2="23" y2="22"/><line x1="9" y1="22" x2="23" y2="22"/></g><circle cx="16" cy="11" r="3.2" fill="#3A9BBD"/><circle cx="9" cy="22" r="3.2" fill="#E7F0F4"/><circle cx="23" cy="22" r="3.2" fill="#E7F0F4"/></svg>'
  }
  function logo(inverse) {
    return '<a class="logo' + (inverse ? ' logo--inverse' : '') + '" href="index.html" aria-label="Capital Counties Digital Resource Network, home">' + logoSvg() +
      '<span class="logo__text"><span class="logo__title">Capital Counties</span><span class="logo__sub">Digital Resource Network</span></span></a>'
  }
  function navLinks(current, onClickClose) {
    return NAV.map(function (n) {
      return '<li><a class="nav__link' + (n.page === current ? ' nav__link--active' : '') + '" href="' + n.href + '"' + (n.page === current ? ' aria-current="page"' : '') + '>' + n.label + '</a></li>'
    }).join('')
  }
  function renderShell() {
    var current = document.body.getAttribute('data-page') || ''
    var header = document.querySelector('[data-shell="header"]')
    var banner = document.querySelector('[data-shell="banner"]')
    var footer = document.querySelector('[data-shell="footer"]')
    if (header) {
      header.className = 'site-header'
      header.innerHTML =
        '<div class="container site-header__bar">' + logo(false) +
        '<nav class="nav" aria-label="Primary"><ul>' + navLinks(current) + '</ul></nav>' +
        '<button type="button" class="menu-btn" aria-expanded="false" aria-controls="mobile-nav">' + icon('menu', 18) + '<span>Menu</span></button></div>' +
        '<nav id="mobile-nav" class="mobile-nav" aria-label="Primary, mobile" hidden><div class="container"><ul>' + navLinks(current) + '</ul></div></nav>'
      var btn = header.querySelector('.menu-btn')
      var mobile = header.querySelector('#mobile-nav')
      function setOpen(open) {
        btn.setAttribute('aria-expanded', String(open))
        btn.innerHTML = icon(open ? 'x' : 'menu', 18) + '<span>Menu</span>'
        mobile.hidden = !open
      }
      btn.addEventListener('click', function () { setOpen(mobile.hidden) })
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mobile.hidden) setOpen(false) })
    }
    if (banner) {
      banner.className = 'banner'
      banner.innerHTML = '<div class="container banner__inner"><span class="pill">' + icon('info', 12) + (ORGS.length ? 'Preview' : 'No data') + '</span><p>' +
        (ORGS.length ? 'Organization information is based on the Digital Resource Fair participant roster and is subject to ongoing verification.' : 'No roster has been imported yet. Run tools/import-roster.mjs to populate the directory.') + '</p></div>'
    }
    if (footer) {
      footer.className = 'site-footer'
      footer.innerHTML =
        '<div class="container site-footer__grid"><div>' + logo(true) +
        '<p class="mt-4">A regional network connecting organizations that provide and seek digital inclusion resources across Montgomery, Prince George’s, and Frederick counties. Developed by the Bizen Foundation following the Capital Counties Digital Resource Fair.</p></div>' +
        '<nav aria-label="Footer"><h2>Explore</h2><ul><li><a href="directory.html">Organization directory</a></li><li><a href="collaborate.html">Find collaboration opportunities</a></li><li><a href="about.html">About the network</a></li></ul></nav>' +
        '<div><h2>About the data</h2><p class="mt-3">Listings are based on the event participant roster and are subject to verification. Contact details for individual representatives are kept confidential and are not published on this site.</p></div></div>' +
        '<div class="site-footer__bottom"><div class="container">Capital Counties Digital Resource Network. Not an official publication of any county or state agency.</div></div>'
    }
    // Live figures anywhere on the page: <span data-stat="organizations"></span>
    var stats = {
      organizations: ORGS.length,
      seeking: ORGS.filter(function (o) { return o.seekingAssistance === true }).length,
      providing: ORGS.filter(function (o) { return o.providingAssistance === true }).length,
      both: ORGS.filter(function (o) { return o.seekingAssistance === true && o.providingAssistance === true }).length,
      participants: DATA.meta ? DATA.meta.participantRecords : 0,
      unresolved: DATA.meta ? DATA.meta.unresolvedParticipantRecords : 0,
    }
    document.querySelectorAll('[data-stat]').forEach(function (el) {
      var key = el.getAttribute('data-stat')
      if (key in stats) el.textContent = String(stats[key])
    })
    document.querySelectorAll('[data-stat-plural]').forEach(function (el) {
      var parts = el.getAttribute('data-stat-plural').split('|') // key|singular|plural
      var n = stats[parts[0]] || 0
      el.textContent = n === 1 ? parts[1] : parts[2]
    })
    document.querySelectorAll('[data-show-if-unresolved]').forEach(function (el) { el.hidden = !stats.unresolved })
  }

  document.addEventListener('DOMContentLoaded', renderShell)

  window.CCDRN = {
    data: DATA, organizations: ORGS,
    COUNTIES: COUNTIES, POPULATIONS: POPULATIONS, ACTIVITY_OPTIONS: ACTIVITY_OPTIONS,
    COUNTY_FILTER_OPTIONS: COUNTY_FILTER_OPTIONS, POPULATION_FILTER_OPTIONS: POPULATION_FILTER_OPTIONS, SORT_OPTIONS: SORT_OPTIONS,
    INTENTS: INTENTS, RECORD_STATUS: RECORD_STATUS,
    countyLabel: countyLabel, populationLabel: populationLabel, countyFilterLabel: countyFilterLabel, populationFilterLabel: populationFilterLabel,
    esc: esc, icon: icon, plural: plural, midSentence: midSentence,
    parseFilters: parseFilters, serializeFilters: serializeFilters, directoryUrl: directoryUrl, profileUrl: profileUrl, countActive: countActive, DEFAULTS: DEFAULTS,
    applyFilters: applyFilters, bySlug: bySlug,
    statusSentence: statusSentence, badges: badges, recordTag: recordTag, tagList: tagList, orgCard: orgCard, FALLBACK_DESCRIPTION: FALLBACK_DESCRIPTION,
  }
})()
