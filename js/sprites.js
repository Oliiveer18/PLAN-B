/* PLAN B - personajes de pixel art nativo (atlas 64x64 por fotograma, 1 px de arte = 1 px del mundo hi-res) */
(function () {
  var G = globalThis.G, Z = 3, D = G.ART_SCALE || 1; G.SPR = {};
  G.loadSprites = function (done) {
    var files = { atlas: 'assets/kay_atlas.png', kayHD: 'assets/kay_hd_atlas.png', vit: 'assets/vitrina2_atlas.png', vitHD: 'assets/vitrinas_HD_atlas.png', props: 'assets/props_A1_atlas.png', displays: 'assets/display_variants_atlas.png' };
    var keys = Object.keys(files), left = keys.length;
    keys.forEach(function (key) {
      var im = new Image(), fin = function (ok) { if (ok) G.SPR[key] = im; if (--left === 0 && done) done(); };
      im.onload = function () { fin(true); }; im.onerror = function () { fin(false); }; im.src = files[key];
    });
  };
  G.spriteReady = function () { var a = G.SPR.atlas; return a && a.complete && a.naturalWidth; };
  G.atlasReady = function (a, m) {
    return !!(a && a.complete && m && a.naturalWidth === m.size[0] && a.naturalHeight === m.size[1]);
  };
  G.propReady = function () { return G.atlasReady(G.SPR.props, G.PROP_ATLAS); };
  G.vitrinaHDReady = function () { return G.atlasReady(G.SPR.vitHD, G.VIT_HD_ATLAS); };
  G.displayAtlasReady = function () { return G.atlasReady(G.SPR.displays, G.DISPLAY_ATLAS); };
  /* Atlas-native pixels and legacy art coordinates are separate. At 60px/tile,
     2x artwork maps 1:1 to render pixels, while anchors remain in world units. */
  G.drawAtlasSprite = function (c, a, atlas, id, x, y) {
    if (!G.atlasReady(a, atlas)) return false;
    var m = atlas.sprites[id]; if (!m) return false;
    var r = m.rect, p = m.pivot, scale=atlas.art_scale||1;
    c.drawImage(a,r[0],r[1],r[2],r[3],Math.round(x*D)/D-p[0]/scale,Math.round(y*D)/D-p[1]/scale,r[2]/scale,r[3]/scale);
    return true;
  };
  G.drawProp = function (c, id, x, y) { return G.drawAtlasSprite(c,G.SPR.props,G.PROP_ATLAS,id,x,y); };
  /* Kay HD: choose art from authoritative simulation state; no logic/physics here. */
  G.kayHDReady = function () { return G.atlasReady(G.SPR.kayHD, G.KAY_HD_ATLAS); };
  function cycle(n, length) { return ((Math.floor(n) % length) + length) % length; }
  G.kayPose = function (o) {
    var fa=o.face||0, cs=Math.cos(fa), sn=Math.sin(fa);
    var dir=Math.abs(cs)>Math.abs(sn)*1.15?'side':(sn>0?'front':'back');
    var moving=o.state==='move'||o.state==='patrol', t=Number.isFinite(o.simT)?o.simT:(o.T||0);
    var flip=dir==='side'&&cs<0, key=(o.masked?'m_':'')+dir+'_idle', sy=1, lift=0, angle=0;
    var state='idle', age, phase, speed, n, blink=false;
    // The unmasked variant is used in the intro and menus, before the heist.
    if (!o.masked && (moving||o.work||o.gun||o.state==='fight'||o.state==='down'||o.state==='dead')) return null;
    if (o.state==='dead') {
      // Reserved presentation state, NOT currently a permanent-death mechanic.
      key=dir+'_dead'; state='dead';
    } else if (o.state==='down') {
      age=Number.isFinite(o.downAge)?Math.max(0,o.downAge):99;
      if(age>.48&&o.rescueProgress>=.74){
        // The helper is actively finishing the existing 2.6 s revive action.
        // Start rising while still stationary, so the knees do not slide across the map.
        key=dir+(o.rescueProgress<.86?'_fall':'_getup');state='gettingUp';
      } else {
        key=dir+(age<.12?'_hurt':age<.28?'_collapse':age<.42?'_fall':'_down');state='down';
        if(age>=.42){
          // One native-pixel landing settle, then a very subtle unconscious breath.
          // Unlike the reserved death sprite, this character may still be revived.
          var h0=G.KAY_HD_ATLAS.sprites[key].rect[3];
          sy=(h0+(age<.53?-1:Math.round(Math.max(0,Math.sin((age-.53)*2.1)))))/h0;
        }
      }
    } else if (o.masked && o.hurtAge>=0 && o.hurtAge<.29) { key=dir+'_hurt';state='hurt'; }
    else if (o.masked && !moving&&!o.work&&!o.gun&&o.state!=='fight'&&o.revivedAge>=0&&o.revivedAge<.32){
      // Complete the get-up only while stationary. Immediate new orders/combat
      // take priority; never delay gameplay or drag a kneeling sprite across tiles.
      key=dir+(o.revivedAge<.14?'_getup':o.revivedAge<.25?'_hurt':'_idle');
      if(o.revivedAge>=.25){key='m_'+dir+'_idle';sy=.985;}
      state='gettingUp';
    } else if (o.masked && o.work && o.workKind==='revive') {
      key=dir+'_revive';state='revive';sy=1+.012*Math.sin((o.workTime||0)*8);
    } else if (o.masked && !moving && o.pickupAge>=0 && o.pickupAge<.30) {
      key=dir+'_revive';state='pickup';sy=.98;
    } else if (o.masked && o.smashAge>=0 && o.smashAge<.12) { key=dir+'_smash_hit';state='smash';
    } else if (o.masked && o.work && o.workKind==='smash') {
      // Hold the windup, then strike; a repeat uses existing simulation progress.
      phase=((o.workTime||0)*2.1)%1;
      key=dir+(phase<.55?'_smash_ready':'_smash_hit'); state='smash';
    } else if (o.masked && o.work) {
      speed=o.workKind==='drill'?8:o.workKind==='hack'?6:o.workKind==='lock'?4.5:5.5;
      n=cycle((o.workTime||0)*speed,4); key=dir+'_work'+n; state='work';
      if(o.workKind==='drill')sy=1+.008*Math.sin((o.workTime||0)*30);
    } else if (moving) {
      var running=!!(o.alarm||o.flee);
      var distance=Number.isFinite(o.walk)?o.walk:0;
      n=cycle(distance/(running?2.45:3.1),4);
      if(running) {
        key=dir+'_run'+(dir==='side'?n:[0,1,3,2][n]); lift=n%2===1?2:0;state='run';
      } else {
        key=dir+'_walk'+n;
        // Front/back source contact poses lead with the same leg. Mirror the
        // second half to create a genuine alternating stride, not a limp.
        if(dir!=='side'&&n>=2)flip=!flip;state='walk';
      }
    } else if (o.masked && (o.state==='fight'||o.gun)) {
      var recoil=o.shotAge>=0&&o.shotAge<.14;
      // The new empty-hand recoil poses keep the same direction.
      key=dir+(recoil?'_fire':'_aim');
      if(recoil){sy=1.012;}
      state=recoil?'fire':'aim';
    } else if (o.state==='cowered'&&o.masked) { key=dir+'_fall';state='cowered'; }
    else {
      // Foot-anchored breathing. Quantize to native pixels so the sprite stays crisp.
      var height=G.KAY_HD_ATLAS.sprites[key].rect[3];
      sy=(height+Math.round(Math.sin(t*2.7)*1.25))/height;
      blink=dir!=='back'&&((t+.91)%4.7)>4.55;
    }
    return {key:key,flip:flip,scaleY:sy,lift:lift,angle:angle,state:state,dir:dir,blink:blink};
  };
  // Resolve independent attachment descriptors. Coordinates are native art pixels
  // relative to the body crop. All layers share the identical mirrored/scaled transform.
  G.kayEquipmentLayers=function(o,pose){
    if(!G.resolveKayEquipment||!pose)return [];
    var meta=G.KAY_HD_ATLAS.sprites[pose.key],s=meta&&meta.sockets;
    if(!s)return [];
    var eq=G.resolveKayEquipment(o||{},pose),layers=[];
    if(eq.bag&&s.bag)layers.push({item:'bag',variant:pose.dir,socket:s.bag,order:pose.dir==='back'?'over':'under',scale:Math.min(1.18,.92+Math.min(4,Number(o.bag)||1)*.055)});
    if(eq.hand&&s.hand){
      var raised=pose.key.indexOf('smash_ready')!==-1;
      var variant=eq.hand==='hammer'&&pose.key.indexOf('smash_hit')!==-1?'hit_'+pose.dir:pose.dir;
      layers.push({item:eq.hand,variant:variant,socket:s.hand,order:pose.dir==='back'&&!raised?'under':'over',scale:1});
    }
    return layers;
  };
  function blitKay(c, pose, x, y, scale, o) {
    if(!G.kayHDReady()||!pose)return false;
    var e=G.KAY_HD_ATLAS.sprites[pose.key];if(!e)return false;
    var r=e.rect,p=e.pivot,f=scale||1,d=G.KAY_HD_ATLAS.art_scale;
    c.save();c.imageSmoothingEnabled=false;
    c.translate(x,y-(pose.lift||0)*f/d);c.scale(pose.flip?-1:1,pose.scaleY||1);
    var layers=G.kayEquipmentLayers(o||{},pose),unit=f/d;
    function drawLayer(layer){G.drawEquipmentSprite(c,layer.item,layer.variant,(layer.socket[0]-p[0])*unit,(layer.socket[1]-p[1])*unit,unit,layer.scale);}
    layers.filter(function(a){return a.order==='under'}).forEach(drawLayer);
    c.drawImage(G.SPR.kayHD,r[0],r[1],r[2],r[3],-p[0]*unit,-p[1]*unit,r[2]*unit,r[3]*unit);
    layers.filter(function(a){return a.order==='over'}).forEach(drawLayer);
    // Native-pixel eyelid, only on the approved idle head frames.
    if(pose.blink&&pose.state==='idle'){
      var unit=f/d,dx=-p[0]*unit,dy=-p[1]*unit;
      var eyes=pose.dir==='front'?[[25,7],[37,5]]:[[30,5]];
      eyes.forEach(function(a){c.fillStyle='#aa6134';c.fillRect(dx+a[0]*unit,dy+20*unit,a[1]*unit,2*unit);c.fillStyle='#54291e';c.fillRect(dx+(a[0]+1)*unit,dy+20*unit,(a[1]-2)*unit,unit);});
    }
    c.restore();return true;
  }
  G.drawKayScene = function(c,x,y,t) {
    if(!G.kayHDReady())return false;
    return blitKay(c,G.kayPose({face:Math.PI/2,masked:false,state:'idle',T:t}),x,y,1);
  };
  G.drawKayPortrait = function(canvas) {
    if(!G.kayHDReady())return false;
    var e=G.KAY_HD_ATLAS.sprites.front_idle,r=e.rect,c=canvas.getContext('2d');
    var h=Math.min(r[3],Math.round(r[3]*.60)),w=r[2],dt=Math.min(canvas.width/w,canvas.height/h);
    c.imageSmoothingEnabled=false;c.drawImage(G.SPR.kayHD,r[0],r[1],w,h,Math.round((canvas.width-w*dt)/2),Math.round(canvas.height-h*dt),Math.round(w*dt),Math.round(h*dt));return true;
  };
  G.drawKayHD = function(c,o) {
    if(!G.kayHDReady())return false;
    var pose=G.kayPose(o);if(!pose)return false;
    c.save(); c.setTransform(D,0,0,D,0,0);
    var ok=blitKay(c,pose,Math.round(o.x*Z*D)/D,Math.round(o.y*Z*D)/D+1,1,o);
    c.restore();return ok;
  };
  function frame(c, name, i, dx, dy, flip) {
    var m = G.KAY_ATLAS[name]; if (!m) return false; i = ((i % m[1]) + m[1]) % m[1];
    if (flip) { c.save(); c.translate(dx + 64, dy); c.scale(-1, 1); c.drawImage(G.SPR.atlas, i * 64, m[0] * 64, 64, 64, 0, 0, 64, 64); c.restore(); }
    else c.drawImage(G.SPR.atlas, i * 64, m[0] * 64, 64, 64, dx, dy, 64, 64);
    return true;
  }
  /* dibuja un personaje del atlas en la capa de escena (px de arte, sin escalar) */
  G.drawSpriteChar = function (c, o) {
    if (G.drawKayHD(c,o)) return;
    if (!G.spriteReady()) return;
    var fa = o.face || 0, cs = Math.cos(fa), sn = Math.sin(fa), dir = Math.abs(cs) > Math.abs(sn) * 1.15 ? 'side' : (sn > 0 ? 'front' : 'back'), flip = dir === 'side' && cs < 0;
    var pre = (o.masked ? 'm_' : '') + dir + '_', st = o.state, T = o.T || 0, name, i = 0, rot = false, squash = 1;
    var moving = st === 'move' || st === 'patrol';
    if (st === 'down') { name = pre + 'ko'; if (!G.KAY_ATLAS[name]) name = pre + 'idle'; rot = true; }
    else if (st === 'cowered') { name = G.KAY_ATLAS[pre + 'scared'] ? pre + 'scared' : pre + 'idle'; squash = .86; }
    else if (o.work) { name = pre + 'work'; i = Math.floor(T * 5 + (o.id ? o.id.length : 0)); }
    else if (st === 'fight' || o.gun) { name = pre + 'idle'; } // no baked weapon even in legacy fallback
    else if (moving) { var run = o.alarm || o.flee; name = pre + (run ? 'run' : 'walk'); i = Math.floor((o.walk || 0) * (run ? .6 : .86)); }
    else if (o.alarm && G.KAY_ATLAS[pre + 'worried']) { name = pre + 'worried'; }
    else { name = pre + 'idle'; i = Math.floor(T * 4 + (o.id ? o.id.charCodeAt(0) : 0)); }
    c.save(); c.setTransform(D, 0, 0, D, 0, 0); c.imageSmoothingEnabled = false;
    var X = Math.round(o.x * Z), Y = Math.round(o.y * Z);
    if (rot) { c.translate(X, Y - 4); c.rotate(Math.PI / 2 * (cs < 0 ? -1 : 1)); c.translate(-32, -58); frame(c, name, 0, 0, 0, flip); }
    else if (squash !== 1) { c.translate(X, Y); c.scale(1, squash); frame(c, name, i, -32, -61, flip); }
    else frame(c, name, i, X - 32, Y - 61, flip);
    c.restore();
  };
})();
