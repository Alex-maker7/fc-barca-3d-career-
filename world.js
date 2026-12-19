import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

let scene,camera,renderer,clock;
let player,car,keys={};
let running=false,animation;
let container,profile={};
let driving=false;
let doorLeft,doorRight;
let doorAmount=0;

const AIRPORT_Z=-125;
const AIRPORT_FRONT=-107.3;
const HOUSE_X=70;
const HOUSE_Z=55;

function box(w,h,d,color,x,y,z,parent=scene){
 const mesh=new THREE.Mesh(
  new THREE.BoxGeometry(w,h,d),
  new THREE.MeshStandardMaterial({color})
 );
 mesh.position.set(x,y,z);
 parent.add(mesh);
 return mesh;
}

// ------------------------------------------------
// CIUDAD
// ------------------------------------------------

function createCity(){

 // ------------------------------------------------
// TORRE EIFFEL - PARÍS
// ------------------------------------------------

function createEiffelTower(){

 const x=-55;
 const z=-55;

 // Base
 box(18,1,18,0x777777,x,.5,z);

 // Cuatro patas
 for(const px of [-6,6]){
  for(const pz of [-6,6]){
   const leg=new THREE.Mesh(
    new THREE.CylinderGeometry(.35,1.1,22,8),
    new THREE.MeshStandardMaterial({color:0x76513a})
   );

   leg.position.set(x+px,11,z+pz);
   scene.add(leg);
  }
 }

 // Plataformas
 box(13,1,13,0x76513a,x,8,z);
 box(8,1,8,0x76513a,x,17,z);

 // Antena
 const antenna=new THREE.Mesh(
  new THREE.CylinderGeometry(.15,.35,12,8),
  new THREE.MeshStandardMaterial({color:0x76513a})
 );

 antenna.position.set(x,29,z);
 scene.add(antenna);
}

 box(300,.2,300,0x55585d,0,-.2,0);
 box(18,.1,300,0x292d32,0,-.05,0);
 box(300,.1,18,0x292d32,0,-.04,0);

 const buildings=[
  [-35,12,-30,0xd7d0c3],
  [35,18,-30,0xe0d5c5],
  [-35,15,30,0xc7d4df],
  [35,22,30,0xe2d9cc],
  [-65,20,0,0xd8d0c5],
  [65,16,0,0xc8d4db],
  [-70,12,-65,0xe5dfd4],
  [70,18,-65,0xd2c7b9],
  [-70,15,65,0xd5d9d4],
  [70,20,65,0xe4d5c7]
 ];

 for(const [x,h,z,color] of buildings){
  box(22,h,22,color,x,h/2,z);

  for(let i=-1;i<=1;i++){
   for(let j=1;j<h/4;j++){
    box(2,1.8,.15,0x75bce5,
     x+i*6,j*4,z-11.1);
   }
  }
 }

 // Parques
 box(35,.3,25,0x368b45,-75,0,0);
 box(35,.3,25,0x368b45,75,0,0);

 // Tiendas
 box(17,9,13,0xeeeeee,-28,4.5,-65);
 box(17,2,.3,0x111111,-28,9,-58.3);
 box(17,9,13,0x222222,28,4.5,-65);
 box(17,2,.3,0xffffff,28,9,-58.3);

 // Árboles
 for(let i=0;i<20;i++){
  const x=(i%10)*17-80;
  const z=Math.floor(i/10)*40-15;
  box(1,5,1,0x79502c,x,2.5,z);

  const leaves=new THREE.Mesh(
   new THREE.SphereGeometry(4,8,8),
   new THREE.MeshStandardMaterial({color:0x238b43})
  );
  leaves.position.set(x,7,z);
  scene.add(leaves);
 }
}

// ------------------------------------------------
// SPOTIFY CAMP NOU
// ------------------------------------------------

function createCampNou(){

 const z=100;

 // Plataforma
 box(82,1,65,0x777777,0,.4,z);

 // Exterior moderno
 box(75,13,5,0x183a68,0,7,z-30);
 box(75,13,5,0x183a68,0,7,z+30);
 box(5,13,55,0x183a68,-35,7,z);
 box(5,13,55,0x183a68,35,7,z);

 // Fachada de cristal
 for(let x=-32;x<=32;x+=4){
  box(.4,12,.2,0x9bd5ed,x,7,z-32);
  box(.4,12,.2,0x9bd5ed,x,7,z+32);
 }

 // Gradas por niveles
 const levels=[
  {y:3,w:57,d:43,h:4,c:0x233d72},
  {y:7,w:65,d:51,h:4,c:0x173b78},
  {y:11,w:73,d:59,h:4,c:0x263e75}
 ];

 for(const level of levels){
  box(level.w,level.h,4,level.c,0,level.y,z-23);
  box(level.w,level.h,4,level.c,0,level.y,z+23);
  box(4,level.h,level.d,level.c,-29,level.y,z);
  box(4,level.h,level.d,level.c,29,level.y,z);
 }

 // Cubierta
 box(82,2,7,0xdce5eb,0,17,z-30);
 box(82,2,7,0xdce5eb,0,17,z+30);
 box(7,2,48,0xdce5eb,-37,17,z);
 box(7,2,48,0xdce5eb,37,17,z);

 // Campo
 box(44,.2,30,0x258c42,0,1,z);

 // Líneas
 box(.2,.05,30,0xffffff,-22,1.13,z);
 box(.2,.05,30,0xffffff,22,1.13,z);
 box(44,.05,.2,0xffffff,0,1.13,z-15);
 box(44,.05,.2,0xffffff,0,1.13,z+15);
 box(.15,.05,30,0xffffff,0,1.13,z);

 const circle=new THREE.Mesh(
  new THREE.TorusGeometry(4,.12,8,48),
  new THREE.MeshStandardMaterial({color:0xffffff})
 );
 circle.rotation.x=Math.PI/2;
 circle.position.set(0,1.15,z);
 scene.add(circle);

 // Nombre del estadio
 const sign=box(34,3,.6,0x173b78,0,20,z-34);
 sign.material.emissive=new THREE.Color(0x102850);

 // Entrada principal
 box(15,8,1,0x80c7e9,0,4,z-33);

 // Túnel de vestuarios
 box(8,5,12,0x26364d,0,2.5,z+40);
 box(10,.5,13,0xaaaaaa,0,5,z+40);

 // Vestuario y taquillas
 box(14,5,12,0x9aadb8,0,2.5,z+53);

 for(let x=-5;x<=5;x+=2.5){
  box(1.5,3,.5,0x263b57,x,2.2,z+47);
 }

 // Puertas principales
 box(4,6,.3,0x8bdcff,-2,3,z-33);
 box(4,6,.3,0x8bdcff,2,3,z-33);
}

// ------------------------------------------------
// CASA DEL JUGADOR
// ------------------------------------------------

function createHouse(){

 const type=profile.house||'modern';

 const colors={
  modern:0xe6e5df,
  mansion:0xd9d2c7,
  villa:0xe0e0df
 };

 const houseColor=colors[type]||0xe6e5df;

 const width=type==='mansion'?30:22;
 const depth=type==='mansion'?24:19;

 // Jardín
 box(40,.3,36,0x348b42,HOUSE_X,0,HOUSE_Z);

 // Casa
 box(width,8,depth,houseColor,
  HOUSE_X,4,HOUSE_Z);

 // Ventanas
 box(5,4,.2,0x75c9ed,
  HOUSE_X-6,4,HOUSE_Z-depth/2-.12);

 box(5,4,.2,0x75c9ed,
  HOUSE_X+6,4,HOUSE_Z-depth/2-.12);

 // Puerta
 box(2.5,5,.3,0x70462c,
  HOUSE_X,2.5,HOUSE_Z-depth/2-.25);

 // Techo
 box(width+2,.7,depth+2,0x343b45,
  HOUSE_X,8.4,HOUSE_Z);

 // Piscina
 box(12,.4,7,0x37bce9,
  HOUSE_X-13,.2,HOUSE_Z+17);

 // Terraza
 box(12,.5,5,0xc8bba4,
  HOUSE_X+12,.3,HOUSE_Z+16);

 // Garaje
 if(type==='villa'){
  box(13,5,10,0xcccccc,
   HOUSE_X+17,2.5,HOUSE_Z-10);

  box(12,4,.3,0x454c55,
   HOUSE_X+17,2,HOUSE_Z-15.1);
 }else{
  box(12,5,9,0xb7bdc2,
   HOUSE_X+18,2.5,HOUSE_Z-10);

  box(11,4,.3,0x454c55,
   HOUSE_X+18,2,HOUSE_Z-14.6);
 }

 // Jardín y árboles
 for(let i=0;i<5;i++){
  const x=HOUSE_X-17+i*8;

  box(.5,3,.5,0x79502c,x,1.5,HOUSE_Z+22);

  const tree=new THREE.Mesh(
   new THREE.SphereGeometry(2,8,8),
   new THREE.MeshStandardMaterial({color:0x25843a})
  );
  tree.position.set(x,4,HOUSE_Z+22);
  scene.add(tree);
 }
}

// ------------------------------------------------
// CUPRA RAVAL NEGRO
// ------------------------------------------------

function createCar(){

 car=new THREE.Group();

 const black=new THREE.MeshStandardMaterial({
  color:0x101114,
  metalness:.8,
  roughness:.25
 });

 const glass=new THREE.MeshStandardMaterial({
  color:0x263b50,
  metalness:.5,
  roughness:.15
 });

 const red=new THREE.MeshStandardMaterial({
  color:0xff172d,
  emissive:0x550000
 });

 // Carrocería
 const base=new THREE.Mesh(
  new THREE.BoxGeometry(2.2,.7,4.3),
  black
 );
 base.position.y=.8;
 car.add(base);

 const cabin=new THREE.Mesh(
  new THREE.BoxGeometry(1.8,.85,2.3),
  glass
 );
 cabin.position.set(0,1.45,-.1);
 car.add(cabin);

 // Techo
 const roof=new THREE.Mesh(
  new THREE.BoxGeometry(1.85,.15,2.2),
  black
 );
 roof.position.set(0,1.9,-.1);
 car.add(roof);

 // Capó
 const hood=new THREE.Mesh(
  new THREE.BoxGeometry(2.05,.18,1.2),
  black
 );
 hood.position.set(0,1.05,1.45);
 car.add(hood);

 // Luces delanteras y traseras
 for(const x of [-.75,.75]){
  const front=new THREE.Mesh(
   new THREE.BoxGeometry(.5,.12,.08),red
  );
  front.position.set(x,1,2.17);
  car.add(front);

  const rear=new THREE.Mesh(
   new THREE.BoxGeometry(.5,.12,.08),red
  );
  rear.position.set(x,1,-2.17);
  car.add(rear);
 }

 // Ruedas
 const tireMaterial=new THREE.MeshStandardMaterial({
  color:0x080808,
  roughness:.9
 });

 const rimMaterial=new THREE.MeshStandardMaterial({
  color:0x999999,
  metalness:.8
 });

 for(const x of [-1.12,1.12]){
  for(const z of [-1.35,1.35]){

   const wheel=new THREE.Mesh(
    new THREE.CylinderGeometry(.42,.42,.22,20),
    tireMaterial
   );

   wheel.rotation.z=Math.PI/2;
   wheel.position.set(x,.48,z);
   car.add(wheel);

   const rim=new THREE.Mesh(
    new THREE.CylinderGeometry(.2,.2,.24,16),
    rimMaterial
   );

   rim.rotation.z=Math.PI/2;
   rim.position.set(x*1.01,.48,z);
   car.add(rim);
  }
 }

 car.position.set(HOUSE_X+18,.1,HOUSE_Z-10);
 scene.add(car);
}

// ------------------------------------------------
// JUGADOR
// ------------------------------------------------

function createPlayer(){

 player=new THREE.Group();

 const skin=new THREE.MeshStandardMaterial({
  color:0xe5b58c
 });

 const blue=new THREE.MeshStandardMaterial({
  color:0x174bd1
 });

 const red=new THREE.MeshStandardMaterial({
  color:0xa50044
 });

 const shorts=new THREE.MeshStandardMaterial({
  color:0x172b65
 });

 const bootColors={
  black:0x171717,
  white:0xffffff,
  red:0xe52b39,
  blue:0x1767db,
  gold:0xe5bd35
 };

 const boots=new THREE.MeshStandardMaterial({
  color:bootColors[profile.boots]||0x171717
 });

 // Cuerpo
 const body=new THREE.Mesh(
  new THREE.CapsuleGeometry(.62,.9,4,12),
  blue
 );
 body.position.y=1.65;
 player.add(body);

 // Franjas de la camiseta
 for(const x of [-.4,-.2,.2,.4]){
  const stripe=new THREE.Mesh(
   new THREE.BoxGeometry(.12,1.2,.035),
   red
  );
  stripe.position.set(x,1.65,.58);
  player.add(stripe);
 }

 // Dorsal visible
 const canvas=document.createElement('canvas');
 canvas.width=256;
 canvas.height=256;

 const ctx=canvas.getContext('2d');
 ctx.fillStyle='white';
 ctx.font='bold 145px Arial';
 ctx.textAlign='center';
 ctx.textBaseline='middle';
 ctx.fillText(String(profile.number||10),128,128);

 const texture=new THREE.CanvasTexture(canvas);

 const number=new THREE.Mesh(
  new THREE.PlaneGeometry(.5,.5),
  new THREE.MeshBasicMaterial({
   map:texture,
   transparent:true,
   side:THREE.DoubleSide
  })
 );
 number.position.set(0,1.7,.63);
 player.add(number);

 const pants=new THREE.Mesh(
  new THREE.BoxGeometry(1.05,.55,.65),
  shorts
 );
 pants.position.y=.75;
 player.add(pants);

 for(const x of [-.25,.25]){
  const leg=new THREE.Mesh(
   new THREE.CylinderGeometry(.19,.17,.75,10),
   skin
  );
  leg.position.set(x,.25,0);
  player.add(leg);

  const boot=new THREE.Mesh(
   new THREE.BoxGeometry(.38,.2,.55),
   boots
  );
  boot.position.set(x,.02,.13);
  player.add(boot);
 }

 const head=new THREE.Mesh(
  new THREE.SphereGeometry(.52,16,16),
  skin
 );
 head.position.y=2.75;
 player.add(head);

 const hair=new THREE.Mesh(
  new THREE.SphereGeometry(
   profile.hair==='long'?.58:.54,
   12,12,0,Math.PI*2,0,Math.PI/2
  ),
  new THREE.MeshStandardMaterial({color:0x302018})
 );
 hair.position.y=3.08;
 player.add(hair);

 scene.add(player);
 player.position.set(0,0,0);
}

// ------------------------------------------------
// AEROPUERTO Y PUERTAS
// ------------------------------------------------

function createAirport(){

 box(80,1,45,0x777e84,0,.2,AIRPORT_Z);
 box(75,1,35,0xb7d4e5,0,12.5,AIRPORT_Z);

 box(.7,12,35,0xb7d4e5,-37.2,6,AIRPORT_Z);
 box(.7,12,35,0xb7d4e5,37.2,6,AIRPORT_Z);
 box(75,12,.7,0xb7d4e5,0,6,-142.2);

 const glass=new THREE.MeshStandardMaterial({
  color:0x74b9d9,
  transparent:true,
  opacity:.65
 });

 for(const x of [-21.25,21.25]){
  const panel=new THREE.Mesh(
   new THREE.BoxGeometry(32.5,7,.3),
   glass
  );
  panel.position.set(x,6,AIRPORT_FRONT);
  scene.add(panel);
 }

 doorLeft=new THREE.Mesh(
  new THREE.BoxGeometry(2.5,7,.3),glass
 );

 doorRight=doorLeft.clone();

 doorLeft.position.set(-1.3,3.5,AIRPORT_FRONT);
 doorRight.position.set(1.3,3.5,AIRPORT_FRONT);

 scene.add(doorLeft,doorRight);

 box(150,.2,24,0x303338,0,0,-165);
 box(5,25,5,0xdfe7ec,-48,12.5,-125);
 box(10,4,10,0x64b5df,-48,27,-125);
}

function updateDoors(dt){

 const distance=Math.hypot(
  player.position.x,
  player.position.z-(AIRPORT_FRONT+4)
 );

 doorAmount=THREE.MathUtils.damp(
  doorAmount,distance<8?1:0,5,dt
 );

 doorLeft.position.x=-1.3-doorAmount*2.5;
 doorRight.position.x=1.3+doorAmount*2.5;
}

// ------------------------------------------------
// CONTROLES
// ------------------------------------------------

function onKeyDown(e){

 keys[e.code]=true;

 if(e.code==='KeyF'&&!e.repeat){
  toggleCar();
 }

}

function onKeyUp(e){
 keys[e.code]=false;
}

function toggleCar(){

 if(driving){
  driving=false;
  player.visible=true;
  player.position.set(
   car.position.x+2.5,
   0,
   car.position.z
  );
  return;
 }

 const distance=player.position.distanceTo(car.position);

 if(distance<6){
  driving=true;
  player.visible=false;
 }
}

function moveWorld(dt){

 const direction=new THREE.Vector3();

 if(keys.KeyW)direction.z-=1;
 if(keys.KeyS)direction.z+=1;
 if(keys.KeyA)direction.x-=1;
 if(keys.KeyD)direction.x+=1;

 if(direction.length()===0)return;

 direction.normalize();

 if(driving){

  const speed=keys.ShiftLeft?25:15;

  car.position.addScaledVector(
   direction,speed*dt
  );

  car.rotation.y=Math.atan2(
   direction.x,direction.z
  );

 }else{

  const speed=keys.ShiftLeft?16:9;

  const nextX=player.position.x+direction.x*speed*dt;
  const nextZ=player.position.z+direction.z*speed*dt;

  player.position.set(nextX,0,nextZ);

  player.rotation.y=Math.atan2(
   direction.x,direction.z
  );
 }
}

// ------------------------------------------------
// CÁMARA
// ------------------------------------------------

function updateCamera(){

 const target=driving?car:player;

 const distance=driving?11:20;
 const height=driving?7:13;

 const behind=new THREE.Vector3(
  0,height,distance
 );

 behind.applyAxisAngle(
  new THREE.Vector3(0,1,0),
  target.rotation.y
 );

 camera.position.copy(target.position).add(behind);

 camera.lookAt(
  target.position.x,
  target.position.y+1,
  target.position.z
 );
}

// ------------------------------------------------
// ANIMACIÓN
// ------------------------------------------------

function animate(){

 if(!running)return;

 animation=requestAnimationFrame(animate);

 const dt=Math.min(clock.getDelta(),.05);

 moveWorld(dt);
 updateDoors(dt);
 updateCamera();

 renderer.render(scene,camera);
}

// ------------------------------------------------
// INICIAR
// ------------------------------------------------

export function startWorld(options){

 container=options.container;
 profile=options.player||{};

 scene=new THREE.Scene();
 scene.background=new THREE.Color(0x87ceeb);
 scene.fog=new THREE.Fog(0x87ceeb,150,380);

 camera=new THREE.PerspectiveCamera(
  65,
  container.clientWidth/container.clientHeight,
  .1,700
 );

 renderer=new THREE.WebGLRenderer({antialias:true});
 renderer.setSize(container.clientWidth,container.clientHeight);
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));

 container.appendChild(renderer.domElement);

 scene.add(new THREE.HemisphereLight(0xffffff,0x536b42,2));

 const sun=new THREE.DirectionalLight(0xffffff,2);
 sun.position.set(40,80,30);
 scene.add(sun);

createCity();
createEiffelTower();
createCampNou();
 createHouse();
 createAirport();
 createPlayer();

 if(profile.carUnlocked){
  createCar();
 }

 clock=new THREE.Clock();
 running=true;

 window.addEventListener('keydown',onKeyDown);
 window.addEventListener('keyup',onKeyUp);

 animate();
}

// ------------------------------------------------
// CERRAR
// ------------------------------------------------

export function disposeWorld(){
  running=false;

  if(animation){
    cancelAnimationFrame(animation);
    animation=null;
  }

  window.removeEventListener('keydown',onKeyDown);
  window.removeEventListener('keyup',onKeyUp);

  keys={};
  driving=false;
  doorAmount=0;

  if(renderer){
    renderer.dispose();

    if(renderer.domElement.parentNode){
      renderer.domElement.parentNode.removeChild(
        renderer.domElement
      );
    }

    renderer=null;
  }

  if(scene){
    scene.traverse((object)=>{
      if(object.geometry){
        object.geometry.dispose();
      }

      if(object.material){
        const materials=Array.isArray(object.material)
          ? object.material
          : [object.material];

        materials.forEach((material)=>{
          if(material.map) material.map.dispose();
          material.dispose();
        });
      }
    });

    scene=null;
  }

  player=null;
  car=null;
  camera=null;
  clock=null;
  doorLeft=null;
  doorRight=null;
  container=null;
}
