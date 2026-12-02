/* Organization profile page: reads ?org=<slug> and renders the profile. */
(function () {
  'use strict'
  document.addEventListener('DOMContentLoaded', function () {
    var C = window.CCDRN
    var root = document.getElementById('profile')
    if (!root) return
    var slug = new URLSearchParams(location.search).get('org') || ''
    var org = C.bySlug(slug)
    var site = 'Capital Counties Digital Resource Network'

    var back = 'directory.html'
    try { var saved = sessionStorage.getItem('ccdrn-directory'); if (saved) back = 'directory.html' + saved } catch (e) { /* ignore */ }

    if (!org) {
      document.title = 'Organization not found · ' + site
      root.innerHTML = '<div class="not-found"><p class="eyebrow">Not found</p><h1>We couldn’t find that organization</h1>' +
        '<p>The link may be out of date, or the organization may not be listed yet. You can browse the directory or search for it by name.</p>' +
        '<div class="actions"><a class="btn btn--primary" href="directory.html">Back to Directory</a></div></div>'
      return
    }
    document.title = org.name + ' · ' + site

    var providingText = org.providingAssistance === true
      ? 'This organization indicated that it can provide assistance. Specific resources or services have not yet been provided.'
      : org.providingAssistance === false ? 'This organization did not indicate that it provides assistance.' : 'No information was recorded about assistance this organization provides.'
    var seekingText = org.seekingAssistance === true
      ? 'This organization indicated that it is seeking assistance. Specific assistance needs have not yet been provided.'
      : org.seekingAssistance === false ? 'This organization did not indicate that it is seeking assistance.' : 'No information was recorded about assistance this organization is seeking.'

    var related = []
    org.counties.slice(0, 2).forEach(function (c) {
      related.push({ label: 'All organizations in ' + C.countyLabel(c), url: C.directoryUrl({ county: c }) })
      if (org.providingAssistance) related.push({ label: 'Organizations seeking assistance in ' + C.countyLabel(c), url: C.directoryUrl({ activity: 'seeking', county: c }) })
      if (org.seekingAssistance) related.push({ label: 'Organizations providing assistance in ' + C.countyLabel(c), url: C.directoryUrl({ activity: 'providing', county: c }) })
    })
    org.populationsServed.slice(0, 3).forEach(function (p) {
      related.push({ label: 'Others serving ' + C.midSentence(C.populationLabel(p)), url: C.directoryUrl({ populations: [p] }) })
    })

    var status = C.RECORD_STATUS[org.recordStatus] || C.RECORD_STATUS['imported-unverified']
    var verified = org.recordStatus === 'verified'
    var loc = org.counties.length ? org.counties.map(C.countyLabel).join(' · ') : 'Location not specified in the event roster'

    root.innerHTML =
      '<nav class="breadcrumb" aria-label="Breadcrumb"><a class="text-link" href="' + back + '">' + C.icon('arrow-left', 16) + 'Back to Directory</a></nav>' +
      '<header class="profile-header">' + C.badges(org, true) + '<h1>' + C.esc(org.name) + '</h1>' +
      (org.aliases && org.aliases.length ? '<p class="muted mt-2">Also listed as: ' + C.esc(org.aliases.join('; ')) + '</p>' : '') +
      '<p class="loc">' + C.icon('map-pin', 18) + '<span><span class="sr-only">Location: </span>' + C.esc(loc) + '</span></p>' +
      '<p class="mt-2">' + C.statusSentence(org) + '.</p>' +
      (org.representativeCount ? '<p class="small muted mt-2">' + C.plural(org.representativeCount, 'representative') + ' registered at the fair.</p>' : '') +
      '</header>' +
      '<div class="profile-grid"><div>' +
      '<aside class="notice' + (verified ? ' notice--verified' : '') + '" aria-label="Record status">' + C.icon(verified ? 'shield-check' : 'info', 20) + '<div><strong>' + C.esc(status.label) + '</strong>' + C.esc(status.description) +
      (org.lastVerifiedAt ? '<div class="muted">Verified ' + C.esc(org.lastVerifiedAt) + '</div>' : '') + '</div></aside>' +

      section('About the organization', 'book-open', org.description
        ? '<p>' + C.esc(org.description) + '</p>'
        : '<p>' + C.FALLBACK_DESCRIPTION + ' <span class="muted">A description has not yet been provided by the organization.</span></p>') +
      section('What they provide', 'hand-helping', '<p class="empty-text">' + providingText + '</p>') +
      section('What they are looking for', 'handshake', '<p class="empty-text">' + seekingText + '</p>') +
      section('Populations served', 'users', org.populationsServed.length
        ? C.tagList(org.populationsServed.map(C.populationLabel), 0, 'Populations served') + '<p class="small muted mt-3">As marked on the event roster. A category that is not listed may still be served; it was not marked.</p>'
        : '<p class="empty-text">Populations served were not specified in the event roster.</p>') +
      '</div>' +

      '<aside class="profile-aside" aria-label="Contact and related searches">' +
      '<section class="aside-box aside-box--surface" aria-labelledby="contact-h"><h2 id="contact-h">' + C.icon('mail', 20) + 'Contact</h2>' +
      (org.website ? '<p class="mt-3"><a class="text-link" href="' + C.esc(org.website) + '" target="_blank" rel="noopener noreferrer">' + C.esc(org.website.replace(/^https?:\/\//, '').replace(/\/$/, '')) + C.icon('external-link', 16) + '<span class="sr-only">(opens in a new tab)</span></a></p>' : '') +
      '<p class="confidential">' + C.icon('lock', 18) + '<span><strong>Confidential.</strong> Representative names, email addresses, and phone numbers are not published on this site. The network coordinator can help connect you with this organization.</span></p></section>' +
      (related.length ? '<section class="aside-box" aria-labelledby="related-h"><h2 id="related-h" class="h-base">Find related organizations</h2><p class="small muted mt-2">Based on shared location, populations served, and reported assistance status. Not a confirmed match.</p><ul>' +
        related.slice(0, 7).map(function (r) { return '<li><a href="' + r.url + '">' + C.esc(r.label) + '</a></li>' }).join('') + '</ul></section>' : '') +
      '</aside></div>'

    function section(title, ic, body) {
      var id = 'sec-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      return '<section class="profile-section" aria-labelledby="' + id + '"><h2 id="' + id + '">' + C.icon(ic, 20) + title + '</h2><div>' + body + '</div></section>'
    }
  })
})()
