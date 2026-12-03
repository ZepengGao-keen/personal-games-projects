"""Patch the customized Cangming release; do not rebuild it from older stage sources."""
from pathlib import Path
import re
ROOT=Path(__file__).resolve().parents[1]
release=ROOT/'玻璃海3.0-沧溟有灵.html'
s=release.read_text(encoding='utf-8-sig')
match=re.search(r'(<script type="text/plain" id="cabin-source">)(.*?)(</script>)',s,re.S)
assert match, 'Missing cabin-source'
cabin=match[2]
if 'guixu-signboard' not in cabin:
    sign='''
 // Physical destination sign on the inside of the final window.
 const signMap=G.tex(G.canvas(512,256,(c,w,h)=>{
   c.fillStyle='#253b38';c.fillRect(0,0,w,h);
   c.strokeStyle='#8eaa93';c.lineWidth=7;c.strokeRect(16,16,w-32,h-32);
   c.fillStyle='#eee5c7';c.font='72px "Microsoft YaHei", sans-serif';
   c.textAlign='center';c.textBaseline='middle';c.fillText('归墟',w/2,h/2);
 }));
 const sign=new T.Mesh(new T.PlaneGeometry(.95,.475),new T.MeshStandardMaterial({map:signMap,roughness:.9,emissive:0xffffff,emissiveMap:signMap,emissiveIntensity:.35,side:T.DoubleSide}));
 sign.name='guixu-signboard';sign.position.set(10.12,2.70,0);sign.rotation.y=-Math.PI/2;ship.add(sign);
 G.hotspots.push({key:'guixu-abyss',name:'归墟',pos:[10.10,2.70,0],mark:[9.98,2.70,0]});
'''
    cabin=cabin.replace('G.buildShip();G.buildProps();','G.buildShip();G.buildProps();'+sign)
    cabin=cabin.replace("   clip.copy(target).project(camera);","   if(item.key==='guixu-abyss')show=show&&zone==='window';\n   clip.copy(target).project(camera);")
    cabin=cabin.replace('function openObject(key){',"function openObject(key){\n if(key==='guixu-abyss'){if(where()!=='window')return;remember();pause();if(contextSound?.state==='running')contextSound.suspend().catch(()=>{});parent.postMessage({glassCabin:'open-guixu'},'*');return;}")
    s=s[:match.start(2)]+cabin+s[match.end(2):]
    anchor="if(message?.glassCabin==='ready'){frame.dataset.ready='true';this.configure();}"
    assert anchor in s
    s=s.replace(anchor,anchor+"\n        if(message?.glassCabin==='open-guixu'){location.assign(new URL('归墟.html?from=cangming',location.href).href);return;}")
release.write_text(s,encoding='utf-8')
(ROOT/'assets/cangming-cabin.html').write_text(cabin.replace('</cabin-script','</script'),encoding='utf-8')

p=ROOT/'归墟.html';g=p.read_text(encoding='utf-8-sig')
if 'function mountainHeight' not in g:
    g=g.replace('function rimRadius(a){return 51.5+1.7*Math.sin(3*a+.4)+1.1*Math.sin(7*a)+.6*Math.sin(11*a+1)}', '''function rimRadius(a){
 const ellipse=45/Math.sqrt((Math.cos(a)/1.13)**2+(Math.sin(a)/.72)**2);
 return ellipse+7.2*Math.sin(3*a+.7)+5.3*Math.sin(5*a-1.2)+2.4*Math.sin(9*a+.3);
}
const mountainPeaks=[[-95,-65,38,30,39],[-38,-112,49,37,31],[38,-104,40,28,36],[110,-59,44,32,28],[124,26,32,29,42],[-127,35,29,31,34],[-72,119,18,34,29],[73,126,16,35,29]];
function mountainHeight(x,z){let h=0;for(const [px,pz,amp,wx,wz] of mountainPeaks){const dx=(x-px)/wx,dz=(z-pz)/wz;h+=amp*Math.exp(-(dx*dx+dz*dz)*1.2)}return h*(.83+.42*fbm(x*.047,z*.047,4))}
''')
    g=g.replace('const rolling=3.2+8*fbm','const rolling=mountainHeight(x,z)+3.2+8*fbm')
    trees='''
// Clustered broadleaf forest with irregular, multi-lobed crowns and real trunks.
const forestSites=[];
for(let attempt=0;attempt<6000&&forestSites.length<720;attempt++){
 const x=(rand()-.5)*360,z=(rand()-.5)*360,r=Math.hypot(x,z);
 if(r<78||r>182||mountainHeight(x,z)<5||fbm(x*.027+24,z*.027)<-.22)continue;
 const y=landHeight(x,z),slope=Math.hypot(landHeight(x+1,z)-y,landHeight(x,z+1)-y);
 if(slope>1.45)continue;
 forestSites.push({x,z,y,h:3.3+rand()*5.0,w:1.6+rand()*1.65});
}
const trunkMat=new THREE.MeshStandardMaterial({color:'#4b4934',roughness:1});
const leavesMat=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.96});
const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.12,.24,1,6),trunkMat,forestSites.length);
const crowns=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),leavesMat,forestSites.length*4);
const treeDummy=new THREE.Object3D();
forestSites.forEach((p,i)=>{
 treeDummy.position.set(p.x,p.y+p.h*.42,p.z);treeDummy.rotation.set(0,rand()*6.28,0);treeDummy.scale.set(1,p.h*.84,1);treeDummy.updateMatrix();trunks.setMatrixAt(i,treeDummy.matrix);
 for(let j=0;j<4;j++){const a=rand()*6.28,spread=j===0?0:p.w*.62;
 treeDummy.position.set(p.x+Math.cos(a)*spread,p.y+p.h*(j===0?.87:.65+rand()*.15),p.z+Math.sin(a)*spread);
 treeDummy.rotation.set(rand()*.4,rand()*6.28,rand()*.25);treeDummy.scale.set(p.w*(.65+rand()*.35),p.h*(.27+rand()*.12),p.w*(.6+rand()*.35));treeDummy.updateMatrix();crowns.setMatrixAt(i*4+j,treeDummy.matrix);
 crowns.setColorAt(i*4+j,new THREE.Color().setHSL(.27+rand()*.055,.42+rand()*.16,.17+rand()*.13));
 }
});
trunks.name='山林树干';crowns.name='茂密阔叶林';trunks.castShadow=true;crowns.castShadow=true;crowns.receiveShadow=true;scene.add(trunks,crowns);
window.guixuLandscape={trees:forestSites.length,rimSamples:Array.from({length:192},(_,i)=>rimRadius(i/192*Math.PI*2)),peaks:mountainPeaks.length};
'''
    g=g.replace('const sky=new THREE.Mesh',trees+'\nconst sky=new THREE.Mesh')
    g=g.replace("new THREE.AmbientLight('#a6a5a0',.32)","new THREE.AmbientLight('#b8c5b5',.55)")
    g=g.replace('camera.position.set(0,52,92)','camera.position.set(0,64,108)')
    # Keep the camera above the new hills even at the furthest zoom.
    g=g.replace('camera.lookAt(controls.target);lastSafe.copy(camera.position);','camera.position.y=Math.max(camera.position.y,landHeight(camera.position.x,camera.position.z)+8);camera.lookAt(controls.target);lastSafe.copy(camera.position);')
    g=g.replace('<div id="tools">','<div id="tools">\n<button class="icon" id="backToShip" aria-label="返回沉船" title="返回沉船"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6-6 6 6 6M4 12h16"/></svg></button>')
    g=g.replace('window.sceneReady=false;',"document.getElementById('backToShip').onclick=()=>location.assign(new URL('玻璃海3.0-沧溟有灵.html#wreck-cabin',location.href).href);\nwindow.sceneReady=false;")
p.write_text(g,encoding='utf-8')
print('Updated Cangming cabin sign, parent bridge, and Guixu landscape')
