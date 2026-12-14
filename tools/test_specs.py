import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import specs
from research import saleable, requested, source

class Extraction(unittest.TestCase):
    def test_units(self):
        self.assertEqual(specs.inches('25.4 mm'),1)
        self.assertEqual(specs.inches('35 3/4 in'),35.75)
        self.assertEqual(specs.inches('0 in'),0)
        self.assertIsNone(specs.inches('unknown'))
        self.assertFalse(saleable({'status':'sold'}))

    def test_staff_requests(self):
        row=requested(dict(model='gfe28gynfs',brand='GE',type='Refrigerator',productUrl='ignored'))
        self.assertEqual(source(row['model'],row),'https://products.geappliances.com/appliance/gea-specs/GFE28GYNFS/support')
        for value in ['ABC','http://invalid','GE 1234','../../file']:
            with self.assertRaises(ValueError): requested(dict(row,model=value))

    def test_identity(self):
        data=b'<title>ABC123</title><script type="application/ld+json">{"@type":"Product","sku":"ABC123","width":{"value":762,"unitCode":"MMT"}}</script>'
        self.assertEqual(specs.parse(data,'ABC123')[0]['width'],30)
        self.assertEqual(specs.parse(data,'ABC12')[0],{})
        self.assertEqual(list(specs.pdf_fields(['ABC123\nOverall Width 35 in'],'ABC12')),[])
        self.assertEqual(list(specs.pdf_fields(['ABC123\nOverall Width 35 in'],'ABC123')),[('Overall Width','35 in')])

    def test_manual_and_history(self):
        with tempfile.TemporaryDirectory() as folder:
            catalog=Path(folder)/'db.json'
            original={'ABC':{'manual':True,'verification_status':'verified'},'OLD':{'manual':False}}
            catalog.write_text(json.dumps(original))
            with patch.object(specs,'output',catalog),patch.object(specs,'cache',Path(folder)):
                specs.build({'ABC':{'model':'ABC'}})
                self.assertEqual(json.loads(catalog.read_text()),original)

if __name__=='__main__': unittest.main()
