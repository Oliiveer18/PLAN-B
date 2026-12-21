/* PLAN B · Reusable native-pixel equipment; absolute grip sockets are art data.
 * These sprites are independent from any character atlas or gameplay loadout.
 * Pixel maps are created once, cached, mirrored with the character when needed.
 */
(function(){
  var G=globalThis.G, D=G.ART_SCALE||1, cache=Object.create(null);
  var palette={ '#':'#130e1a','d':'#292633','m':'#4d4b5c','l':'#827f90','h':'#d9c8ac','w':'#fbdfb6','b':'#593747','r':'#91533f','a':'#d49654','c':'#243b43','g':'#44db91','G':'#b8ffd0','s':'#aaa1ad','t':'#5e3d30','n':'#a66b42' };
  function sprite(rows,pivot){return {rows:rows,pivot:pivot};}
  // Grid units are actual native pixels. The pivot represents grip centre.
  var pistolSide=sprite([
    '...###################.',
    '..#hllllllllllllllmmd#.',
    '###lmmmmmmmmmmmmmmmdd##',
    '#dmdddddddddddddddddmm#',
    '#d#####################',
    '#mdm#d#................',
    '.#mm#.#................',
    '.#dd##.................',
    '..#d#..................',
    '..###..................'
  ],[4,6]);
  var pistolFront=sprite([
    '..########..','.#hlllllmd#.','.#l##dd#md#.','.#m#d..#dd#.','.#m#d..#dd#.','.#m#####dd#.','..#mmmmdd#..','...#mdd#....','...#ddd#....','...####.....'
  ],[5,8]);
  var pistolBack=sprite([
    '..##############.','.#hlllllllllmmmd#','.#mmmmmmmmmmdddd#','..###############','...#md#..........','...#dd#..........','...###...........'
  ],[4,5]);
  var compactSide=sprite([
    '.##########################.',
    '#hlllllllllllllllllllllmmd##',
    '#mmmmmmmmmmmmmmmmmmmmmmmddd#',
    '##dddddddddddddddddddddddd##',
    '.##########################.',
    '..#mm#..##..................',
    '..#dm#..##..................',
    '...#dd###...................',
    '...####.....................'
  ],[4,6]);
  var hammerUp=sprite([
    '..##############..','.#wlllllllllllmd#.','.#hmmmmmmmmmmmdd#.','.#mmmmmmmmmmmddd#.','..#######m########','.......#tn#.......','.......#an#.......','.......#rn#.......','.......#rn#.......','.......#rn#.......','.......#tn#.......','.......####.......'
  ],[8,10]);
  var hammerDown=sprite([
    '.......####.......','.......#tn#.......','.......#rn#.......','.......#rn#.......','.......#an#.......','.......#tn#.......','..######tn######..','.#hlllllllllllmd#.','.#lmmmmmmmmmmmdd#.','.#mmmmmmmmmmmddd#.','..##############..'
  ],[8,1]);
  var hammerSide=sprite([
    '...........######...','..........#hllmmd#..','...........#lmmdd#..','............#mdd#...','.......##..#td##....','.....##an##tn#......','...##rn#tn##........','..#rn#tn##..........','..###tn#............','....###.............'
  ],[4,7]);
  var scanner=sprite([
    '..##########..','.#hllllllllm#.','.#m#######md#.','.#m#GGggg#md#.','.#m#gggcg#md#.','.#m#ccggc#md#.','.#m#######md#.','.#mlslslsmdd#.','.#mddddddddd#.','..##########..'
  ],[6,8]);
  var pick=sprite(['.......####','.....##hmm#','...##hmm###','..#wmm##...','.#m###.....','###........'],[2,4]);
  var drillSide=sprite([
    '..###################........','.#alrrrrrrrrmlllmmmmd#.......','.#arrrrrrrrrmmmmmmddd#######.','.#brrrrrrrrrmmmmdddd#hsssss##','..##########################.','....#mdd#..##................','....#mdd####.................','....#mdd#....................','....#####....................'
  ],[6,6]);
  var drillFront=sprite([
    '..##########..','.#alrrrrrmd#.','.#arr####md#.','.#rr#hss#md#.','.#rr#s##ddd#.','.#rr#s##ddd#.','.#brr####dd#.','..##########..','....#mdd#.....','....#####.....'
  ],[6,8]);
  // Fabric bag, not a rigid box: rounded silhouette, dark seams, warm edge
  // highlight, carry handle and two front pockets. Palette matches Kay's vest.
  var bagRear=sprite([
    '..........########..........',
    '.........#allllmmd#.........',
    '........##d....d##..........',
    '.....##################.....',
    '....#hbbbbbbbbbbbbbbbmd#....',
    '...#lbbbbbbbbbbbbbbbbmdd#...',
    '..#lbbrrbbbbbbbbbbrrbmddd#..',
    '..#mbbrrrrrrrrrrrrrrbmddd#..',
    '.#mbbbbrrbbbbbbbbrrbbmdddd#.',
    '.#mbbbrrrbbbbbbbbrrrbbdddd#.',
    '.#mbbb##############bbdddd#.',
    '.#mbb#hssssssssssssd#bdddd#.',
    '.#mbb#dddddddddmdmd#bddddd#.',
    '.#mbbb##############bddddd#.',
    '.#mbb##############bbddddd#.',
    '.#mb#hrrrdd#hrrrddd#bddddd#.',
    '.#mb#rrrrdd#rrrrddd#bddddd#.',
    '.#mb#rbrrdd#rbrrddd#bddddd#.',
    '..#b#bbdddd#bbddddd#ddddd#..',
    '..#bb##############bddddd#..',
    '...#bbbbbbbbbbbbbddddddd#...',
    '....#dddddddddddddddddd#....',
    '.....##################.....'
  ],[14,10]);
  var bagSide=sprite([
    '.....######.....','....#lmmmdd#....','..############..','.#hbbbbbbbbmdd#.','.#mbrrbbbbbmdd#.','#mbrrrrbbbbmddd#','#mbrrbbbbbbdddd#','#mb########ddd#','#mb#hssssdd#ddd#','#mb########dddd#','#mbbbrrrrbbdddd#','#mbbbrrrrbbdddd#','#mbbbbbbbbbdddd#','.#bbbbbbdddddd#.','..#dddddddddd#..','...##########...'
  ],[8,5]);
  var compactFront=sprite([
    '.##############.','.#hlllllllllmd#.','.#m#ddd##dddmd#.','.#m#d..##..ddd#.','.#m#d..##..ddd#.','.#m########ddd#.','..#mmmmmmmddd#..','...#mddmdd#.....','...########.....'
  ],[7,7]);
  var compactBack=sprite([
    '..###################.','.#hlllllllllllllllmd#.','.#mmmmmmmmmmmmmmdddd##','..####################','...#mdd#..............','...#####..............'
  ],[4,4]);
  G.EQUIPMENT_SPRITES={pistol:{front:pistolFront,side:pistolSide,back:pistolBack},compact:{front:compactFront,side:compactSide,back:compactBack},hammer:{front:hammerUp,side:hammerUp,back:hammerUp,hit_front:hammerDown,hit_side:hammerSide,hit_back:hammerDown},scanner:{front:scanner,side:scanner,back:scanner},pick:{front:pick,side:pick,back:pick},drill:{front:drillFront,side:drillSide,back:drillFront},bag:{front:bagSide,side:bagSide,back:bagRear}};
  G.resolveKayEquipment=function(o,pose){
    if(!pose||!o.masked||pose.state==='down'||pose.state==='dead'||pose.state==='gettingUp'||pose.state==='cowered')return {hand:null,bag:false};
    var hand=null;
    if(pose.state==='aim'||pose.state==='fire')hand=o.weaponVisual==='compact'?'compact':'pistol';
    else if(pose.state==='smash')hand='hammer';
    else if(pose.state==='work') hand={hack:'scanner',lock:'pick',drill:'drill'}[o.workKind]||null;
    // Explicit overrides are visual-only; no stats, inventory or weapon mechanics change.
    var eq=o.equipment||{};
    if(Object.prototype.hasOwnProperty.call(eq,'hand'))hand=eq.hand;
    if(!G.EQUIPMENT_SPRITES[hand]||hand==='bag')hand=null;
    return {hand:hand,bag:Object.prototype.hasOwnProperty.call(eq,'bag')?!!eq.bag:!!o.bag};
  };
  function raster(item){
    if(cache[item])return cache[item];
    var parts=item.split(':'),s=G.EQUIPMENT_SPRITES[parts[0]][parts[1]],rows=s.rows;
    var cv=document.createElement('canvas');cv.width=Math.max.apply(null,rows.map(function(r){return r.length}));cv.height=rows.length;
    var c=cv.getContext('2d');rows.forEach(function(row,y){for(var x=0;x<row.length;x++){var col=palette[row[x]];if(col){c.fillStyle=col;c.fillRect(x,y,1,1);}}});
    return cache[item]={canvas:cv,pivot:s.pivot};
  }
  G.drawEquipmentSprite=function(c,item,variant,x,y,unit,scale){
    var variants=G.EQUIPMENT_SPRITES[item];if(!variants)return false;
    if(!variants[variant])return false;
    var frame=raster(item+':'+variant),u=unit*(scale||1),p=frame.pivot,cv=frame.canvas;
    c.drawImage(cv,x-Math.round(p[0]*u/unit)*unit,y-Math.round(p[1]*u/unit)*unit,Math.round(cv.width*u/unit)*unit,Math.round(cv.height*u/unit)*unit);return true;
  };
})();
