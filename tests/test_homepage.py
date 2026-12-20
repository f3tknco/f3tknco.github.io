from html.parser import HTMLParser
from itertools import combinations
from pathlib import Path
import re
import unittest
from urllib.parse import urlsplit

ROOT = Path(__file__).parents[1]
HTML = (ROOT / 'index.html').read_text(encoding='utf-8')
CSS = (ROOT / 'assets/home.css').read_text(encoding='utf-8')
VISUAL = (ROOT / 'assets/sculpture.js').read_text(encoding='utf-8')
UI = (ROOT / 'assets/home.js').read_text(encoding='utf-8')
LOWER = HTML.lower()
TEXT = re.sub(r'<[^>]+>', '', LOWER)


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.elements = []
        self.feed(HTML)

    def handle_starttag(self, tag, attrs):
        self.elements.append((tag, dict(attrs)))


ELEMENTS = Page().elements


class HomepageContractTest(unittest.TestCase):
    def test_uses_established_public_concepts(self):
        for concept in ('software engineering', 'systems thinking', 'visual thinking', 'continuous learning'):
            self.assertIn(concept, LOWER)

    def test_hero_is_plain_language(self):
        self.assertIn('i like making complex ideas easier to understand', TEXT)

    def test_custom_framework_language_is_removed(self):
        for phrase in (
            'structured core',
            'living edge',
            'ways of seeing',
            'relationships over inventory',
            'public edge',
        ):
            self.assertNotIn(phrase, LOWER)

    def test_old_four_lens_framework_is_removed(self):
        self.assertNotIn('data-lens=', LOWER)
        self.assertNotIn('emergence', LOWER)

    def test_work_specific_identity_is_absent(self):
        public_source = (HTML + CSS + VISUAL + UI).lower()
        for forbidden in ('case2', 'csc', 'kubernetes', 'gitops', 'ci/cd', 'openapi', 'notion', 'obsidian', 'trello'):
            self.assertNotIn(forbidden, public_source)

    def test_visual_has_an_accessible_fallback_and_keyboard_controls(self):
        self.assertIn('class="systems-visual"', HTML)
        self.assertIn('role="img"', HTML)
        self.assertIn('<title id="visual-title">', HTML)
        self.assertIn('<desc id="visual-desc">', HTML)
        self.assertIn('aria-labelledby="visual-title visual-desc"', HTML)
        self.assertIn('id="rotate-hint"', HTML)
        for key in ('ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'):
            self.assertIn(key, VISUAL)

    def test_all_display_dependencies_are_local(self):
        for tag, attrs in ELEMENTS:
            resource = attrs.get('src') or (tag == 'link' and attrs.get('href'))
            if resource:
                self.assertFalse(urlsplit(resource).netloc)
                self.assertTrue((ROOT / resource).is_file(), resource)
        for path in re.findall(r'url\(["\']?([^"\')]+)', CSS):
            self.assertTrue((ROOT / 'assets' / path).is_file(), path)
        self.assertNotIn('@import', CSS)

    def test_all_internal_links_and_descriptions_resolve(self):
        ids = [attrs['id'] for _, attrs in ELEMENTS if 'id' in attrs]
        self.assertEqual(len(ids), len(set(ids)))
        for _, attrs in ELEMENTS:
            if attrs.get('href', '').startswith('#'):
                self.assertIn(attrs['href'][1:], ids)
            for attribute in ('aria-controls', 'aria-labelledby', 'aria-describedby'):
                for target in attrs.get(attribute, '').split():
                    self.assertIn(target, ids)

    def test_knowledge_ecosystem_is_generalized(self):
        self.assertIn('a living knowledge system', LOWER)
        self.assertIn('practice', LOWER)
        self.assertIn('reflection', LOWER)
        self.assertIn('field knowledge', LOWER)
        self.assertIn('principles &amp; patterns', LOWER)
        self.assertIn('id="knowledge-scene"', LOWER)

    def test_knowledge_ecosystem_is_interactive_and_accessible(self):
        nodes = [a for tag, a in ELEMENTS if tag == 'button' and 'data-knowledge-node' in a]
        roles = {a['data-knowledge-node'] for a in nodes}
        self.assertEqual(roles, {'practice', 'field', 'principles', 'reflection'})
        self.assertEqual(len({a['aria-controls'] for a in nodes}), 4)
        self.assertEqual(sum(a['aria-pressed'] == 'true' for a in nodes), 1)
        for node in nodes:
            self.assertIn(('article', {'id': node['aria-controls']}), ELEMENTS)
        edges = re.findall(r"connect\('(\w+)', '(\w+)'", UI)
        self.assertEqual(set(map(frozenset, edges)), set(map(frozenset, combinations(roles, 2))))
        self.assertIn('aria-live="polite"', HTML)
        self.assertIn('aria-describedby="knowledge-description"', LOWER)

    def test_field_note_uses_a_real_article_and_both_comparisons(self):
        note = 'notes/project-shortcuts-from-search-to-workspace.md'
        self.assertTrue((ROOT / note).is_file())
        self.assertIn('https://github.com/f3tknco/f3tknco.github.io/blob/master/' + note, HTML)
        modes = [a for tag, a in ELEMENTS if tag == 'button' and 'data-mode' in a]
        self.assertEqual({a['data-mode'] for a in modes}, {'each', 'once'})
        for mode in modes:
            self.assertIn('id="' + mode['data-mode'] + '"', HTML)

    def test_reduced_motion_support_exists(self):
        self.assertIn('prefers-reduced-motion: no-preference', CSS)
        self.assertIn('prefers-reduced-motion: reduce', VISUAL)
        self.assertIn('Pause motion', HTML)
        self.assertIn('Play motion', VISUAL)

    def test_mobile_breakpoint_exists(self):
        self.assertRegex(CSS, r'@media\s*\(max-width:\s*7[0-9]{2}px\)')


if __name__ == '__main__':
    unittest.main()
