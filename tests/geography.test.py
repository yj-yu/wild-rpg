"""Offline XML fallback and clipping fixtures. No fixture is real geometry."""
import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"runtime"))
from acquire_geography import map_xml_to_overpass,clip,may_fallback
from urllib.error import HTTPError,URLError
from terrain_quality import clean_dem
class GeographyTest(unittest.TestCase):
    def test_nodes_and_tags(self):
        data=map_xml_to_overpass(b'<osm version="0.6"><node id="1" lat="37.5" lon="126.9"/><node id="2" lat="37.6" lon="127.0"/><way id="33"><nd ref="1"/><nd ref="2"/><tag k="highway" v="primary"/></way><way id="44"><nd ref="99"/><tag k="building" v="yes"/></way></osm>')
        self.assertEqual(data["elements"],[{"type":"way","id":33,"tags":{"highway":"primary"},"geometry":[{"lat":37.5,"lon":126.9},{"lat":37.6,"lon":127.0}]}])
    def test_missing_node(self):
        with self.assertRaises(ValueError):map_xml_to_overpass(b'<osm version="0.6"><way id="1"><nd ref="9"/><nd ref="8"/><tag k="highway" v="primary"/></way></osm>')
    def test_invalid_root(self):
        with self.assertRaises(ValueError):map_xml_to_overpass(b'<html/>')
    def test_fallback_policy(self):
        for code in (502,503,504):
            self.assertTrue(may_fallback(HTTPError("https://example.invalid",code,"",{},None)))
        for code in (400,401,403,404,429,500):
            self.assertFalse(may_fallback(HTTPError("https://example.invalid",code,"",{},None)))
        self.assertTrue(may_fallback(URLError("unreachable")))
        self.assertTrue(may_fallback(TimeoutError()))
    def test_isolated_outlier(self):
        raw={"n":5,"v":[30.0]*25}
        raw["v"][12]=75.0
        fixed,report=clean_dem(raw,[0,0,40,40])
        self.assertEqual(fixed["v"][12],30.0)
        self.assertEqual(raw["v"][12],75.0)
        self.assertEqual(report["adjustments"],[{"index":12,"raw":75.0,"rendered":30.0}])
    def test_continuous_slope_preserved(self):
        raw={"n":5,"v":[30.0+i*3+j*2 for j in range(5) for i in range(5)]}
        fixed,report=clean_dem(raw,[0,0,40,40])
        self.assertEqual(fixed,raw)
        self.assertEqual(report["adjustments"],[])
    def test_clip(self):
        self.assertEqual(clip([-2,2],[8,2],[0,0,6,6]),[[0.,2.],[6.,2.]])
        self.assertIsNone(clip([-2,-2],[-1,-1],[0,0,6,6]))
if __name__=="__main__":unittest.main()
