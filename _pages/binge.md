---
layout: page
title: Binge
permalink: /binge/
order: 8
description: "Films and TV shows I've been watching — synced from Letterboxd and Series Graph."
---

<div class="binge-container">
  <input type="radio" name="binge-tab" id="binge-tab-movies" class="binge-tab-input" checked>
  <input type="radio" name="binge-tab" id="binge-tab-series" class="binge-tab-input">

  <div class="binge-tabs" role="tablist" aria-label="Binge filter">
    <label for="binge-tab-movies" class="binge-tab" role="tab">🎬 Movies</label>
    <label for="binge-tab-series" class="binge-tab" role="tab">📺 TV Shows</label>
  </div>

  <div class="binge-tab-panel binge-panel-movies" role="tabpanel">
    <p class="binge-intro">
      Films I've been watching — synced from my
      <a href="{{ site.data.letterboxd.profile_url }}" target="_blank" rel="noopener">Letterboxd diary</a>,
      newest first.
    </p>

    {% assign months = site.data.letterboxd.films | group_by: "month" %}
    {% for m in months %}
    <section class="journal-month">
      <header class="journal-header">
        <span class="journal-title">{{ m.name }}</span>
        <span class="journal-leader" aria-hidden="true"></span>
        <span class="journal-count">{{ m.size }} {% if m.size == 1 %}film{% else %}films{% endif %}</span>
      </header>
      <div class="binge-grid">
      {% for film in m.items %}
      {% assign full = film.rating | floor %}
      {% assign rem = film.rating | minus: full %}
      {% assign half_slot = full | plus: 1 %}
      <a class="film-card" href="{{ film.url }}" target="_blank" rel="noopener">
        <div class="film-poster">
          {% if film.poster %}
          <img src="{{ film.poster | prepend: site.baseurl }}" loading="lazy" alt="{{ film.title | escape }} poster" width="600" height="900">
          {% endif %}
          {% if film.rewatch %}<span class="film-rewatch">rewatched</span>{% endif %}
          {% if film.review != "" %}<span class="film-has-review" title="reviewed">&#10078;</span>{% endif %}
          {% if film.review != "" %}<div class="film-review"><p>{{ film.review | escape }}</p></div>{% endif %}
        </div>
        <div class="film-meta">
          <span class="film-title">{{ film.title | escape }} <span class="film-year">{{ film.year }}</span></span>
          <span class="film-stars" aria-label="{{ film.rating }} out of 5">
            {% for n in (1..5) %}
            {% if n <= full %}<span class="on">★</span>
            {% elsif n == half_slot and rem >= 0.5 %}<span class="half">★</span>
            {% else %}<span class="off">★</span>
            {% endif %}
            {% endfor %}
            {% if film.like %}<span class="film-heart" title="liked">♥</span>{% endif %}
          </span>
          {% if film.watched %}<span class="film-date">{{ film.watched | date: "%-d %b" }}</span>{% endif %}
        </div>
      </a>
      {% endfor %}
      </div>
    </section>
    {% endfor %}

    <p class="binge-synced">
      {{ site.data.letterboxd.film_count }} films · last synced {{ site.data.letterboxd.fetched_at }} ·
      <a href="{{ site.data.letterboxd.profile_url }}" target="_blank" rel="noopener">follow me on Letterboxd</a>
    </p>
  </div>

  <div class="binge-tab-panel binge-panel-series" role="tabpanel">
    <p class="binge-intro">
      Shows I've been tracking — synced from my
      <a href="{{ site.data.series.profile_url }}" target="_blank" rel="noopener">Series Graph watchlist</a>,
      grouped by status.
    </p>

    {% assign status_groups = site.data.series.series | group_by: "status" %}
    {% for g in status_groups %}
    <section class="journal-month">
      <header class="journal-header">
        <span class="journal-title">{{ g.items.first.status_label }}</span>
        <span class="journal-leader" aria-hidden="true"></span>
        <span class="journal-count">{{ g.size }} {% if g.size == 1 %}show{% else %}shows{% endif %}</span>
      </header>
      <div class="binge-grid">
      {% for show in g.items %}
      <a class="film-card" href="{{ show.url }}" target="_blank" rel="noopener">
        <div class="film-poster series-poster">
          {% if show.poster %}
          <img src="{{ show.poster | prepend: site.baseurl }}" loading="lazy" alt="{{ show.title | escape }} poster" width="500" height="750">
          {% endif %}
          {% if show.status != "completed" %}<span class="series-status series-status-{{ show.status }}">{{ show.status_label }}</span>{% endif %}
          {% if show.rewatch %}<span class="film-rewatch">rewatching</span>{% endif %}
        </div>
        <div class="film-meta">
          <span class="film-title">{{ show.title | escape }}</span>
          {% if show.show_status %}<span class="film-date">{{ show.show_status }}</span>{% endif %}
        </div>
      </a>
      {% endfor %}
      </div>
    </section>
    {% endfor %}

    <p class="binge-synced">
      {{ site.data.series.series_count }} series · last synced {{ site.data.series.fetched_at }} ·
      <a href="{{ site.data.series.profile_url }}" target="_blank" rel="noopener">follow me on Series Graph</a>
    </p>
  </div>
</div>
