{%- comment -%}
  Renders _data/publications.yml. Fields: title, authors, conference_short, conference, pdf, code, page,
  bibtex, image, notes, others (raw HTML), plus optional video and slides links.
  "Highlight", "Oral" or "Spotlight" inside conference_short becomes a separate gold tag.
  A GitHub link in `code` gets a live star count.
{%- endcomment -%}
{::nomarkdown}
<h2 id="publications">Publications</h2>
<div class="pubs">
{%- for pub in site.data.publications.main -%}
  {%- assign short = pub.conference_short | default: '' -%}
  {%- assign award = '' -%}
  {%- if short contains 'Highlight' -%}{%- assign award = 'Highlight' -%}
  {%- elsif short contains 'Oral' -%}{%- assign award = 'Oral' -%}
  {%- elsif short contains 'Spotlight' -%}{%- assign award = 'Spotlight' -%}
  {%- endif -%}
  {%- assign venue = short | remove: award | strip -%}
  {%- assign repo = '' -%}
  {%- if pub.code contains 'github.com/' -%}
    {%- assign repo_parts = pub.code | split: 'github.com/' | last | split: '?' | first | split: '#' | first | split: '/' -%}
    {%- if repo_parts.size >= 2 -%}{%- assign repo = repo_parts[0] | append: '/' | append: repo_parts[1] -%}{%- endif -%}
  {%- endif -%}
  {%- assign note = pub.notes | default: '' | downcase -%}
  {%- if note contains 'highlight' or note contains 'oral' or note contains 'spotlight' or note contains 'best' or note contains 'award' -%}
    {%- assign note_kind = 'gold' -%}{%- assign note_icon = 'star' -%}
  {%- elsif note contains 'review' or note contains 'preprint' or note contains 'submit' or note contains 'progress' -%}
    {%- assign note_kind = 'pending' -%}{%- assign note_icon = 'clock' -%}
  {%- else -%}
    {%- assign note_kind = 'ok' -%}{%- assign note_icon = 'check' -%}
  {%- endif %}
<article class="pub card reveal">
  <div class="pub-media">
    {%- if pub.image %}
    <button class="pub-thumb" type="button" data-full="{{ pub.image }}" data-caption="{{ pub.title | strip_html | escape }}" aria-label="Enlarge figure">
      <img src="{{ pub.image }}" alt="Teaser figure: {{ pub.title | strip_html | escape }}" loading="lazy" decoding="async">
      <span class="zoom-hint">{% include icon.html name="maximize-2" %}</span>
    </button>
    {%- endif %}
    {%- if venue != '' %}
    <span class="venue" data-venue="{{ venue | downcase | replace: ' ', '-' }}">{{ venue }}</span>
    {%- endif %}
  </div>
  <div class="pub-body">
    {%- if award != '' %}
    <span class="award-tag">{% include icon.html name="star" %}{{ award }}</span>
    {%- endif %}
    <h3 class="pub-title">{% if pub.pdf %}<a href="{{ pub.pdf }}" target="_blank" rel="noopener">{{ pub.title }}</a>{% else %}{{ pub.title }}{% endif %}</h3>
    <p class="pub-authors">{{ pub.authors }}</p>
    <p class="pub-venue">{{ pub.conference }}</p>
    <div class="pub-links">
      {%- if pub.pdf %}
      <a class="pill" href="{{ pub.pdf }}" target="_blank" rel="noopener">{% include icon.html name="file-text" %}PDF</a>
      {%- endif %}
      {%- if pub.code %}
      <a class="pill" href="{{ pub.code }}" target="_blank" rel="noopener"{% if repo != '' %} data-repo="{{ repo }}"{% endif %}>{% include icon.html name="github" %}Code<span class="stars" hidden></span></a>
      {%- endif %}
      {%- if pub.page %}
      <a class="pill" href="{{ pub.page }}" target="_blank" rel="noopener">{% include icon.html name="globe" %}Project Page</a>
      {%- endif %}
      {%- if pub.video %}
      <a class="pill" href="{{ pub.video }}" target="_blank" rel="noopener">{% include icon.html name="video" %}Video</a>
      {%- endif %}
      {%- if pub.slides %}
      <a class="pill" href="{{ pub.slides }}" target="_blank" rel="noopener">{% include icon.html name="presentation" %}Slides</a>
      {%- endif %}
      {%- if pub.bibtex %}
      <a class="pill" href="{{ pub.bibtex }}" target="_blank" rel="noopener">{% include icon.html name="quote" %}BibTeX</a>
      {%- endif %}
      {%- if pub.notes %}
      <span class="status status-{{ note_kind }}">{% include icon.html name=note_icon %}{{ pub.notes }}</span>
      {%- endif %}
      {%- if pub.others %}
      {{ pub.others }}
      {%- endif %}
    </div>
  </div>
</article>
{%- endfor %}
</div>
{:/nomarkdown}
