/* Separate art coordinate units from rendering density. Simulation TS is untouched. */
(function(){
  var G=globalThis.G;
  G.LEGACY_ART_Z=3;  // procedural artwork coordinates, 30 art units per tile
  G.RENDER_Z=6;      // 60 real render pixels per tile, 2400x1320
  G.ART_SCALE=G.RENDER_Z/G.LEGACY_ART_Z;
})();
