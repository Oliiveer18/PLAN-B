import importlib.util
import json
import unittest
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('conv', ROOT/'tools/ia/conv.py')
conv = importlib.util.module_from_spec(spec); spec.loader.exec_module(conv)


class TestAtlas(unittest.TestCase):
    def test_actual_a1(self):
        conf = json.loads((ROOT/'tools/ia/joyeria_A1.json').read_text())
        actual, meta = conv.make_atlas(Image.open(ROOT/'assets/ref/ia/joyeria_props_A1.png'), conf)
        saved = Image.open(ROOT/'assets/props_A1_atlas.png')
        self.assertEqual(actual.tobytes(), saved.tobytes())
        self.assertEqual(actual.size, saved.size)
        self.assertEqual(len(meta['sprites']), 6)
        a, b = [meta['sprites'][k] for k in ('counter_intact','counter_robbed')]
        self.assertEqual(a['rect'][2:], b['rect'][2:])
        self.assertEqual(a['pivot'], b['pivot'])
        self.assertNotEqual(actual.crop((a['rect'][0],a['rect'][1],a['rect'][0]+a['rect'][2],a['rect'][1]+a['rect'][3])).tobytes(),
                            actual.crop((b['rect'][0],b['rect'][1],b['rect'][0]+b['rect'][2],b['rect'][1]+b['rect'][3])).tobytes())
        self.assertEqual(set(actual.getchannel('A').tobytes()), {0, 255})
        for item in meta['sprites'].values():
            x,y,w,h = item['rect']
            self.assertTrue(actual.crop((x,y,x+w,y+h)).getchannel('A').getbbox())
        self.assertEqual(json.loads((ROOT/'assets/props_A1_atlas.json').read_text())['sprites'], meta['sprites'])

    def test_hd_vitrinas(self):
        conf = json.loads((ROOT/'tools/ia/vitrina_HD.json').read_text())
        actual, meta=conv.make_atlas(Image.open(ROOT/'assets/ref/ia/vitrinas_lamina1_elegida.png'), conf)
        saved=Image.open(ROOT/'assets/vitrinas_HD_atlas.png')
        self.assertEqual(actual.tobytes(),saved.tobytes())
        self.assertEqual(meta['art_scale'],2)
        entries=list(meta['sprites'].values())
        self.assertEqual(len(entries),4)
        self.assertEqual(len({tuple(e['rect'][2:]) for e in entries}),1)
        self.assertEqual(len({tuple(e['pivot']) for e in entries}),1)

    def test_display_variants(self):
        conf = json.loads((ROOT/'tools/ia/display_variants.json').read_text())
        actual, meta=conv.make_atlas(Image.open(ROOT/'assets/ref/ia/joyeria_variantes_expositores.png'), conf)
        saved=Image.open(ROOT/'assets/display_variants_atlas.png')
        self.assertEqual(actual.tobytes(),saved.tobytes())
        self.assertEqual(set(actual.getchannel('A').tobytes()),{0,255})
        self.assertEqual(len(meta['sprites']),8)
        for group in ('horizontal','pedestal'):
            es=[e for e in meta['sprites'].values() if e['group']==group]
            self.assertEqual(len(es),4)
            self.assertEqual(len({tuple(e['rect'][2:]) for e in es}),1)
            self.assertEqual(len({tuple(e['pivot']) for e in es}),1)
            crops=[actual.crop((x,y,x+w,y+h)).tobytes() for x,y,w,h in [e['rect'] for e in es]]
            self.assertEqual(len(set(crops)),4)
        self.assertEqual(json.loads((ROOT/'assets/display_variants_atlas.json').read_text())['sprites'],meta['sprites'])

    def test_green_art_survives_green_key(self):
        im=Image.new('RGB',(16,16),(2,250,4)); d=ImageDraw.Draw(im)
        d.rectangle((4,4,11,11), fill=(42,140,38))
        result=conv.key_image(im,'green')
        self.assertEqual(result.getpixel((0,0))[3],0)
        self.assertEqual(result.getpixel((7,7)),(42,140,38,255))

    def test_magenta_preserves_green_and_red(self):
        im=Image.new('RGB',(16,16),(255,0,255)); d=ImageDraw.Draw(im)
        d.rectangle((3,3,7,10), fill=(0,255,0))
        d.rectangle((8,3,12,10), fill=(220,25,30))
        result=conv.key_image(im,'magenta')
        self.assertEqual(result.getpixel((5,5)),(0,255,0,255))
        self.assertEqual(result.getpixel((10,5)),(220,25,30,255))
        self.assertEqual(result.getpixel((0,0))[3],0)

    def test_existing_alpha_and_heterogeneous_cells(self):
        im=Image.new('RGBA',(60,40)); d=ImageDraw.Draw(im)
        d.rectangle((3,3,16,15), fill=(255,0,0,255)); d.rectangle((25,2,34,17), fill=(0,255,0,255))
        conf={'grid':[3,2], 'chroma':'alpha', 'assets':[{'id':'one','cell':[0,0],'target':[10,6]},{'id':'two','cell':[1,0],'target':[5,12]}]}
        _, meta=conv.make_atlas(im, conf)
        self.assertNotEqual(meta['sprites']['one']['rect'][2:], meta['sprites']['two']['rect'][2:])

    def test_reject_cropped_cell(self):
        im=Image.new('RGBA',(20,20)); ImageDraw.Draw(im).rectangle((0,1,7,9),fill=(255,0,0,255))
        with self.assertRaisesRegex(ValueError,'touches'):
            conv.make_atlas(im,{'grid':[1,1],'chroma':'alpha','assets':[{'id':'x','cell':[0,0],'target':[5,5]}]})

if __name__ == '__main__': unittest.main()
