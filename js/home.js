/* Homepage: hero search and featured organizations. Figures are filled by common.js via data-stat. */
(function () {
  'use strict'
  document.addEventListener('DOMContentLoaded', function () {
    var C = window.CCDRN
    var form = document.getElementById('hero-search')
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault()
        var q = document.getElementById('hero-q').value
        var county = document.getElementById('hero-county').value
        location.href = C.directoryUrl({ query: q, county: county })
      })
    }
    var featured = document.getElementById('featured')
    if (featured) {
      // Pick the records with the most complete roster information; ties broken by name.
      var score = function (o) {
        return o.counties.length + o.populationsServed.length + (o.seekingAssistance === true ? 1 : 0) + (o.providingAssistance === true ? 1 : 0) + (o.description ? 2 : 0) + (o.recordStatus === 'verified' ? 3 : 0)
      }
      var picks = C.organizations.slice().sort(function (a, b) { return score(b) - score(a) || a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }) }).slice(0, 3)
      featured.innerHTML = picks.map(function (o) { return C.orgCard(o, 'h3') }).join('')
    }
  })
})()
