## Services

{% comment %} Comma-separated lists. Each entry becomes a chip. {% endcomment %}
{% assign conference_reviewer = "CVPR, ECCV, ICCV, NeurIPS, ICLR, ACM MM, ACL, WACV, BMVC" | split: ", " %}
{% assign journal_reviewer = "IEEE TMI, IEEE TIP, IEEE TPAMI" | split: ", " %}

{::nomarkdown}
<div class="service-groups">
  <div class="service card reveal">
    <h3 class="service-title">{% include icon.html name="users" %}Conference Reviewer</h3>
    <div class="chips">{% for v in conference_reviewer %}<span class="chip">{{ v }}</span>{% endfor %}</div>
  </div>
  <div class="service card reveal">
    <h3 class="service-title">{% include icon.html name="book-open" %}Journal Reviewer</h3>
    <div class="chips">{% for v in journal_reviewer %}<span class="chip">{{ v }}</span>{% endfor %}</div>
  </div>
</div>
{:/nomarkdown}
