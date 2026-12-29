from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import unittest

class Template(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
    def handle_starttag(self, tag, attrs):
        key = {'script':'src','link':'href','img':'src'}.get(tag)
        value = dict(attrs).get(key)
        if value and not urlsplit(value).netloc:
            self.links.append(urlsplit(value).path)

class Exercise(unittest.TestCase):
    def test_example(self):
        readme = Path('README.md').read_text()
        self.assertIn('script.js',readme)
        self.assertIn('index.html',readme)
        self.assertIn('Timer and Countdown', Path('template/index.html').read_text())
    def test_links(self):
        page = Template()
        page.feed(Path('template/index.html').read_text())
        self.assertIn('script.js',page.links)
        for path in page.links:
            self.assertTrue((Path('template')/path).is_file(),path)

unittest.main()
