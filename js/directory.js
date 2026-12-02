/* Directory page: filters, live search, sorting, result count, URL state. */
(function () {
  'use strict'
  document.addEventListener('DOMContentLoaded', function () {
    var C = window.CCDRN
    var root = document.getElementById('directory')
    if (!root) return

    var filters = C.parseFilters(location.search)
    var mobileOpen = false
    var liveTimer = null

    // ------------------------------------------------------------ state <-> URL
    function setFilters(patch, replace) {
      var next = Object.assign({}, filters, patch)
      if (!('intent' in patch)) next.intent = null // any manual change clears the shortcut note
      filters = next
      var qs = C.serializeFilters(filters)
      var url = location.pathname + (qs ? '?' + qs : '')
      if (replace) history.replaceState(null, '', url)
      else history.pushState(null, '', url)
      render()
    }
    window.addEventListener('popstate', function () { filters = C.parseFilters(location.search); render(true) })

    // ------------------------------------------------------------ rendering
    function radioGroup(legend, name, options, value, hint) {
      var h = '<fieldset><legend>' + legend + '</legend>' + (hint ? '<p class="hint">' + hint + '</p>' : '')
      options.forEach(function (o) {
        var id = name + '-' + o.id
        h += '<div class="opt"><input type="radio" id="' + id + '" name="' + name + '" value="' + o.id + '"' + (value === o.id ? ' checked' : '') + '>' +
          '<label for="' + id + '">' + C.esc(o.label) + (o.hint ? '<span class="sub">' + C.esc(o.hint) + '</span>' : '') + '</label></div>'
      })
      return h + '</fieldset>'
    }
    function checkboxGroup(legend, name, options, values) {
      var h = '<fieldset><legend>' + legend + (values.length ? '<span class="muted">(' + values.length + ' selected)</span>' : '') + '</legend>'
      options.forEach(function (o) {
        var id = name + '-' + o.id
        h += '<div class="opt"><input type="checkbox" id="' + id + '" name="' + name + '" value="' + o.id + '"' + (values.indexOf(o.id) !== -1 ? ' checked' : '') + '>' +
          '<label for="' + id + '">' + C.esc(o.label) + '</label></div>'
      })
      return h + '</fieldset>'
    }

    function render(fromHistory) {
      var results = C.applyFilters(filters)
      var active = C.countActive(filters)
      var total = C.organizations.length

      // Search box (outside the sidebar)
      var search = document.getElementById('search')
      if (search && search.value !== filters.query && document.activeElement !== search) search.value = filters.query

      // Mobile toggle
      var toggle = document.getElementById('filters-toggle')
      toggle.setAttribute('aria-expanded', String(mobileOpen))
      toggle.innerHTML = C.icon(mobileOpen ? 'x' : 'sliders', 18) + (mobileOpen ? 'Hide filters' : 'Show filters') +
        (active ? ' <span class="count">' + active + '<span class="sr-only"> active</span></span>' : '')

      // Sidebar
      var panel = document.getElementById('filters')
      panel.hidden = !mobileOpen
      panel.innerHTML =
        '<div class="filters__head"><h2>Filters</h2><button type="button" class="btn btn--ghost" id="clear"' + (active ? '' : ' disabled') + '>Clear filters</button></div>' +
        '<hr>' + radioGroup('Assistance status', 'activity', C.ACTIVITY_OPTIONS, filters.activity) +
        '<hr>' + radioGroup('Location', 'county', C.COUNTY_FILTER_OPTIONS, filters.county, 'Organizations that marked “Throughout Maryland” are listed under that option rather than under individual counties.') +
        '<hr>' + checkboxGroup('Population served', 'pop', C.POPULATION_FILTER_OPTIONS, filters.populations) +
        '<hr><div class="filters__note"><h3>Support area</h3><p>Not yet available. The event roster did not record specific services. This filter will appear once organizations confirm the support they provide or need.</p></div>' +
        '<div class="filters__apply"><button type="button" class="btn btn--primary btn--block" id="apply">Show ' + C.plural(results.length, 'result') + '</button></div>'

      // Results header
      var summary = results.length === total ? 'Showing all ' + total + ' organizations' : results.length + ' of ' + total + ' organizations match'
      document.getElementById('count').textContent = summary
      clearTimeout(liveTimer)
      liveTimer = setTimeout(function () { document.getElementById('live').textContent = summary }, 600)
      document.getElementById('sort').value = filters.sort

      // Intent note
      var intentBox = document.getElementById('intent')
      if (filters.intent && C.INTENTS[filters.intent]) {
        var m = C.INTENTS[filters.intent]
        intentBox.hidden = false
        intentBox.innerHTML = '<div class="note" role="note">' + C.icon('compass', 20) + '<div><strong>' + C.esc(m.title) + '</strong><span>' + C.esc(m.body) + '</span></div>' +
          '<button type="button" class="note__close" id="intent-close" aria-label="Dismiss this note">' + C.icon('x', 16) + '</button></div>'
      } else { intentBox.hidden = true; intentBox.innerHTML = '' }

      // Active chips
      var chips = []
      if (filters.query.trim()) chips.push({ label: 'Search: “' + filters.query.trim() + '”', patch: { query: '' } })
      if (filters.activity !== 'all') chips.push({ label: C.ACTIVITY_OPTIONS.filter(function (o) { return o.id === filters.activity })[0].label, patch: { activity: 'all' } })
      if (filters.county !== 'all') chips.push({ label: C.countyFilterLabel(filters.county), patch: { county: 'all' } })
      filters.populations.forEach(function (p) { chips.push({ label: C.populationFilterLabel(p), patch: { populations: filters.populations.filter(function (x) { return x !== p }) } }) })
      var chipBox = document.getElementById('chips')
      chipBox.innerHTML = chips.map(function (c, i) { return '<li><button type="button" class="chip" data-chip="' + i + '">' + C.esc(c.label) + C.icon('x', 14) + '<span class="sr-only">(remove filter)</span></button></li>' }).join('')
      chipBox.hidden = chips.length === 0
      chipBox.querySelectorAll('[data-chip]').forEach(function (b) { b.addEventListener('click', function () { setFilters(chips[Number(b.getAttribute('data-chip'))].patch) }) })

      // Results
      var grid = document.getElementById('results')
      if (!total) {
        grid.innerHTML = '<div class="empty">' + C.icon('search-x', 36) + '<h3>No organizations have been imported yet</h3><p>Run the importer described in the README to generate data/organizations.js.</p></div>'
      } else if (results.length) {
        grid.innerHTML = '<div class="grid grid--results">' + results.map(function (o) { return C.orgCard(o, 'h3') }).join('') + '</div>'
      } else {
        grid.innerHTML = '<div class="empty">' + C.icon('search-x', 36) + '<h3>No organizations match these filters</h3><p>Try removing a filter, choosing a broader location, or searching with a different word. Organizations are matched on names, locations, and populations served.</p><button type="button" class="btn btn--primary" id="clear2">Clear all filters</button></div>'
        document.getElementById('clear2').addEventListener('click', clearAll)
      }

      // Wire sidebar controls
      panel.querySelectorAll('input[name="activity"]').forEach(function (i) { i.addEventListener('change', function () { setFilters({ activity: i.value }) }) })
      panel.querySelectorAll('input[name="county"]').forEach(function (i) { i.addEventListener('change', function () { setFilters({ county: i.value }) }) })
      panel.querySelectorAll('input[name="pop"]').forEach(function (i) {
        i.addEventListener('change', function () {
          var next = filters.populations.slice()
          if (i.checked) next.push(i.value); else next = next.filter(function (x) { return x !== i.value })
          setFilters({ populations: next })
        })
      })
      document.getElementById('clear').addEventListener('click', clearAll)
      document.getElementById('apply').addEventListener('click', function () { mobileOpen = false; render(); document.getElementById('results-heading').focus() })
      var close = document.getElementById('intent-close')
      if (close) close.addEventListener('click', function () { setFilters({ intent: null }, true) })

      if (!fromHistory) try { sessionStorage.setItem('ccdrn-directory', location.search) } catch (e) { /* ignore */ }
    }
    function clearAll() { setFilters({ query: '', activity: 'all', county: 'all', populations: [], intent: null }) }

    // Static controls
    document.getElementById('search').addEventListener('input', function (e) { setFilters({ query: e.target.value }, true) })
    document.getElementById('search-form').addEventListener('submit', function (e) { e.preventDefault() })
    document.getElementById('sort').addEventListener('change', function (e) { setFilters({ sort: e.target.value }, true) })
    document.getElementById('filters-toggle').addEventListener('click', function () { mobileOpen = !mobileOpen; render() })

    render()
  })
})()
