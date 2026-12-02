/* Collaborate page: the location and population pickers. */
(function () {
  'use strict'
  document.addEventListener('DOMContentLoaded', function () {
    var C = window.CCDRN
    var picker = document.getElementById('picker')
    if (!picker) return
    var buttons = document.querySelectorAll('[data-picker]')
    var open = null

    function render() {
      buttons.forEach(function (b) { b.setAttribute('aria-expanded', String(b.getAttribute('data-picker') === open)) })
      if (!open) { picker.hidden = true; picker.innerHTML = ''; return }
      var options = open === 'county'
        ? C.COUNTIES.map(function (c) { return { label: c.label, url: C.directoryUrl({ county: c.id, intent: 'my-county' }) } })
        : C.POPULATIONS.map(function (p) { return { label: p.label, url: C.directoryUrl({ populations: [p.id], intent: 'community' }) } })
      picker.hidden = false
      picker.innerHTML = '<h3>' + (open === 'county' ? 'Which location?' : 'Which community do you want to reach or support?') + '</h3><ul>' +
        options.map(function (o) { return '<li><a href="' + o.url + '">' + C.esc(o.label) + C.icon('arrow-right', 14) + '</a></li>' }).join('') + '</ul>'
    }
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var key = b.getAttribute('data-picker')
        open = open === key ? null : key
        render()
      })
    })
    render()
  })
})()
