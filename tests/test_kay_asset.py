"""Rebuild the Kay atlas in an isolated temporary tree; never overwrite active art."""
import json, shutil, subprocess, sys, tempfile, unittest
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
class KayAsset(unittest.TestCase):
    def test_rebuild_and_body_metadata(self):
        files=('assets/kay_hd_atlas.png','assets/kay_hd_atlas.json','js/kay_hd_atlas.js')
        with tempfile.TemporaryDirectory(prefix='planb-kay-qa-') as tmp:
            candidate=Path(tmp)
            shutil.copytree(ROOT/'assets/ref/ia/kay',candidate/'assets/ref/ia/kay')
            (candidate/'tools/ia').mkdir(parents=True)
            (candidate/'js').mkdir()
            for f in ('build_kay.py','conv.py'):
                shutil.copyfile(ROOT/'tools/ia'/f,candidate/'tools/ia'/f)
            subprocess.run([sys.executable,str(candidate/'tools/ia/build_kay.py')],check=True,capture_output=True)
            for f in files:
                self.assertEqual((ROOT/f).read_bytes(),(candidate/f).read_bytes(),f)
        meta=json.loads((ROOT/files[1]).read_text())
        atlas=Image.open(ROOT/files[0]);self.assertEqual(atlas.size,tuple(meta['size']));self.assertEqual(meta['art_scale'],2)
        self.assertEqual(set(atlas.getchannel('A').tobytes()),{0,255})
        self.assertEqual(len(meta['sprites']),75)
        for k,e in meta['sprites'].items():
            x,y,w,h=e['rect'];px,py=e['pivot'];self.assertTrue(0<=x<x+w<=atlas.width and 0<=y<y+h<=atlas.height,k)
            self.assertTrue(0<=px<=w and 0<=py<=h+9,k)
            self.assertTrue(atlas.crop((x,y,x+w,y+h)).getchannel('A').getbbox(),k)
        for dr in ('front','side','back'):
            for st in ('aim','fire','smash_ready'):
                self.assertEqual(meta['sprites'][dr+'_'+st]['sheet'],'modular_hands')
            for st in ('collapse','down','getup','dead'):
                self.assertEqual(meta['sprites'][dr+'_'+st]['sheet'],'recovery')
                self.assertEqual(meta['sprites'][dr+'_'+st]['sockets'],{})
if __name__=='__main__': unittest.main()
