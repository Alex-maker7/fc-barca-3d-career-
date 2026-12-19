
import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

let scene, camera, renderer, clock;
let player, keys = {};
let animation, running = false;
let container;

let profile = {};
let airportDoorLeft, airportDoorRight;
let doorOpenAmount = 0;

const AIRPORT_Z = -125;
const AIRPORT_FRONT = -107.3;

// --------------------------------------------------
// CONSTRUCCIÓN 3D
// --------------------------------------------------

function createBox(w,h,d,color,x,y,z){
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w,h,d),
    new THREE.MeshStandardMaterial({color})
  );

  mesh.position.set(x,y,z);
  scene.add(mesh);
  return mesh;
}

function createCity(){

  // Suelo y calles
  createBox(300,0.2,300,0x55585d,0,-0.2,0);
  createBox(18,0.1,300,0x292d32,0,-0.05,0);
  createBox(300,0.1,18,0x292d32,0,-0.04,0);

  // Edificios de Barcelona
  const buildings = [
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

    createBox(22,h,22,color,x,h/2,z);

    for(let i=-1;i<=1;i++){
      for(let j=1;j<h/4;j++){
        createBox(
          2,1.8,0.15,0x75bce5,
          x+i*6,j*4,z-11.1
        );
      }
    }
  }

  // Zonas verdes
  createBox(35,0.3,25,0x368b45,-75,0,0);
  createBox(35,0.3,25,0x368b45,75,0,0);

  // Tienda Adidas
  createBox(17,9,13,0xeeeeee,-28,4.5,-65);
  createBox(17,2,0.3,0x111111,-28,9,-58.3);

  // Tienda Nike
  createBox(17,9,13,0x222222,28,4.5,-65);
  createBox(17,2,0.3,0xffffff,28,9,-58.3);

  createTrees();
  createCampNou();
  createAirport();
}

// --------------------------------------------------
// ÁRBOLES
// --------------------------------------------------

function createTrees(){

  for(let i=0;i<16;i++){

    const x=(i%8)*20-70;
    const z=Math.floor(i/8)*35-15;

    createBox(1,5,1,0x79502c,x,2.5,z);

    const tree = new THREE.Mesh(
      new THREE.SphereGeometry(4,8,8),
      new THREE.MeshStandardMaterial({
        color:0x238b43
      })
    );

    tree.position.set(x,7,z);
    scene.add(tree);
  }
}

// --------------------------------------------------
// CAMP NOU
// --------------------------------------------------

function createCampNou(){

  const z = 75;

  // Plataforma del estadio
  createBox(
    70,1,55,
    0x777777,
    0,0.2,z
  );

  // Gradas laterales
  createBox(
    10,13,43,
    0x273b62,
    -24,6.5,z
  );

  createBox(
    10,13,43,
    0x273b62,
    24,6.5,z
  );

  // Gradas de los fondos
  createBox(
    38,13,9,
    0x273b62,
    0,6.5,z-17
  );

  createBox(
    38,13,9,
    0x273b62,
    0,6.5,z+17
  );

  // Techo
  createBox(65,1.5,5,0xd9e0e8,0,15,z-24);
  createBox(65,1.5,5,0xd9e0e8,0,15,z+24);
  createBox(5,1.5,43,0xd9e0e8,-31,15,z);
  createBox(5,1.5,43,0xd9e0e8,31,15,z);

  // Campo de fútbol
  createBox(
    38,0.2,27,
    0x238b43,
    0,0.85,z
  );

  // Líneas del campo
  const white = 0xffffff;

  createBox(0.2,0.05,27,white,-19,0.98,z);
  createBox(0.2,0.05,27,white,19,0.98,z);
  createBox(38,0.05,0.2,white,0,0.98,z-13.5);
  createBox(38,0.05,0.2,white,0,0.98,z+13.5);

  // Línea central
  createBox(0.15,0.05,27,white,0,0.99,z);

  const circle = new THREE.Mesh(
    new THREE.TorusGeometry(4,0.12,8,48),
    new THREE.MeshStandardMaterial({color:white})
  );

  circle.rotation.x=Math.PI/2;
  circle.position.set(0,1,z);
  scene.add(circle);

  // Cartel exterior
  createBox(
    22,3,0.5,
    0x174bd1,
    0,18,z-27
  );
}

// --------------------------------------------------
// AEROPUERTO
// --------------------------------------------------

function createAirport(){

  // Suelo
  createBox(
    80,1,45,
    0x777e84,
    0,0.2,AIRPORT_Z
  );

  // Techo de terminal
  createBox(
    75,1,35,
    0xb7d4e5,
    0,12.5,AIRPORT_Z
  );

  // Paredes laterales
  createBox(
    0.7,12,35,
    0xb7d4e5,
    -37.2,6,AIRPORT_Z
  );

  createBox(
    0.7,12,35,
    0xb7d4e5,
    37.2,6,AIRPORT_Z
  );

  // Pared trasera
  createBox(
    75,12,0.7,
    0xb7d4e5,
    0,6,-142.2
  );

  // Cristales delanteros
  const glassMaterial = new THREE.MeshStandardMaterial({
    color:0x74b9d9,
    transparent:true,
    opacity:0.65,
    metalness:0.3,
    roughness:0.1
  });

  const leftGlass = new THREE.Mesh(
    new THREE.BoxGeometry(32.5,7,0.3),
    glassMaterial
  );

  leftGlass.position.set(-21.25,6,AIRPORT_FRONT);
  scene.add(leftGlass);

  const rightGlass = new THREE.Mesh(
    new THREE.BoxGeometry(32.5,7,0.3),
    glassMaterial
  );

  rightGlass.position.set(21.25,6,AIRPORT_FRONT);
  scene.add(rightGlass);

  // Marcos de la entrada
  createBox(1,7,0.6,0xffffff,-5,6,AIRPORT_FRONT);
  createBox(1,7,0.6,0xffffff,5,6,AIRPORT_FRONT);
  createBox(11,0.6,0.6,0xffffff,0,9.5,AIRPORT_FRONT);

  // Puertas automáticas
  const doorMaterial = new THREE.MeshStandardMaterial({
    color:0x8bdcff,
    transparent:true,
    opacity:0.7,
    metalness:0.3,
    roughness:0.1
  });

  airportDoorLeft = new THREE.Mesh(
    new THREE.BoxGeometry(2.5,7,0.3),
    doorMaterial
  );

  airportDoorRight = new THREE.Mesh(
    new THREE.BoxGeometry(2.5,7,0.3),
    doorMaterial
  );

  airportDoorLeft.position.set(-1.3,3.5,AIRPORT_FRONT);
  airportDoorRight.position.set(1.3,3.5,AIRPORT_FRONT);

  scene.add(airportDoorLeft);
  scene.add(airportDoorRight);

  // Pista
  createBox(
    150,0.2,24,
    0x303338,
    0,0,-165
  );

  // Torre de control
  createBox(5,25,5,0xdfe7ec,-48,12.5,-125);
  createBox(10,4,10,0x64b5df,-48,27,-125);
}

// --------------------------------------------------
// JUGADOR PERSONALIZADO
// --------------------------------------------------

function createNumberTexture(number){

  const canvas=document.createElement('canvas');
  canvas.width=256;
  canvas.height=256;

  const ctx=canvas.getContext('2d');

  ctx.clearRect(0,0,256,256);
  ctx.fillStyle='#ffffff';
  ctx.font='bold 145px Arial';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillText(String(number),128,128);

  const texture=new THREE.CanvasTexture(canvas);

  return texture;
}

function createPlayer(){

  player=new THREE.Group();

  const skinMaterial=new THREE.MeshStandardMaterial({
    color:0xe5b58c
  });

  const blueMaterial=new THREE.MeshStandardMaterial({
    color:0x174bd1
  });

  const redMaterial=new THREE.MeshStandardMaterial({
    color:0xa50044
  });

  const shortsMaterial=new THREE.MeshStandardMaterial({
    color:0x172b65
  });

  const bootColors={
    black:0x171717,
    white:0xffffff,
    red:0xe52b39,
    blue:0x1767db,
    gold:0xe5bd35
  };

  const bootMaterial=new THREE.MeshStandardMaterial({
    color:bootColors[profile.boots] || 0x171717
  });

  // Torso
  const body=new THREE.Mesh(
    new THREE.CapsuleGeometry(0.62,0.9,4,12),
    blueMaterial
  );

  body.position.y=1.65;
  player.add(body);

  // Franjas rojizas de la camiseta
  for(const x of [-0.38,-0.13,0.13,0.38]){

    for(const side of [-1,1]){

      const stripe=createBox(
        0.13,1.15,0.035,
        0xa50044,
        0,0,0
      );

      stripe.position.set(
        x,1.65,side*0.57
      );

      player.add(stripe);
    }
  }

  // Número de la camiseta
  const numberTexture=createNumberTexture(
    profile.number || 10
  );

  const numberMaterial=new THREE.MeshBasicMaterial({
    map:numberTexture,
    transparent:true,
    side:THREE.DoubleSide
  });

  const numberFront=new THREE.Mesh(
    new THREE.PlaneGeometry(0.45,0.5),
    numberMaterial
  );

  numberFront.position.set(0,1.7,0.635);
  player.add(numberFront);

  const numberBack=numberFront.clone();
  numberBack.position.z=-0.635;
  numberBack.rotation.y=Math.PI;
  player.add(numberBack);

  // Pantalones
  const shorts=new THREE.Mesh(
    new THREE.BoxGeometry(1.05,0.55,0.65),
    shortsMaterial
  );

  shorts.position.y=0.75;
  player.add(shorts);

  // Piernas
  for(const x of [-0.25,0.25]){

    const leg=new THREE.Mesh(
      new THREE.CylinderGeometry(0.19,0.17,0.75,10),
      skinMaterial
    );

    leg.position.set(x,0.25,0);
    player.add(leg);

    // Botas
    const boot=new THREE.Mesh(
      new THREE.BoxGeometry(0.38,0.2,0.55),
      bootMaterial
    );

    boot.position.set(x,0.02,0.13);
    player.add(boot);
  }

  // Cabeza
  const head=new THREE.Mesh(
    new THREE.SphereGeometry(0.52,16,16),
    skinMaterial
  );

  head.position.y=2.75;
  player.add(head);

  // Pelo
  const hairMaterial=new THREE.MeshStandardMaterial({
    color:0x302018
  });

  let hair;

  if(profile.hair==='curly'){

    hair=new THREE.Mesh(
      new THREE.SphereGeometry(0.55,12,12),
      hairMaterial
    );

  }else if(profile.hair==='spiky'){

    hair=new THREE.Mesh(
      new THREE.ConeGeometry(0.55,0.6,8),
      hairMaterial
    );

  }else{

    hair=new THREE.Mesh(
      new THREE.SphereGeometry(0.54,12,12,0,Math.PI*2,0,Math.PI/2),
      hairMaterial
    );

  }

  hair.position.y=3.08;
  player.add(hair);

  scene.add(player);

  // Empieza delante del Camp Nou
  player.position.set(0,0,120);
  player.rotation.y=Math.PI;
}

// --------------------------------------------------
// PUERTAS AUTOMÁTICAS
// --------------------------------------------------

function updateAirportDoors(dt){

  const distance=Math.hypot(
    player.position.x,
    player.position.z-(AIRPORT_FRONT+4)
  );

  const target=distance<8 ? 1 : 0;

  doorOpenAmount=THREE.MathUtils.damp(
    doorOpenAmount,
    target,
    5,
    dt
  );

  airportDoorLeft.position.x=
    -1.3-doorOpenAmount*2.5;

  airportDoorRight.position.x=
    1.3+doorOpenAmount*2.5;
}

// --------------------------------------------------
// COLISIONES Y MOVIMIENTO
// --------------------------------------------------

function canMoveTo(nextX,nextZ){

  // Límites del aeropuerto
  const oldX=player.position.x;
  const oldZ=player.position.z;

  // Entrada del aeropuerto
  const crossesFront=
    (oldZ>AIRPORT_FRONT && nextZ<=AIRPORT_FRONT) ||
    (oldZ<AIRPORT_FRONT && nextZ>=AIRPORT_FRONT);

  if(crossesFront && Math.abs(nextX)<37.5){

    const doorOpen=
      Math.abs(nextX)<2.4 &&
      doorOpenAmount>0.95;

    if(!doorOpen)return false;
  }

  // Paredes laterales
  const insideAirport=
    nextZ<AIRPORT_FRONT &&
    nextZ>-142.5;

  if(insideAirport && Math.abs(nextX)>36.3){
    return false;
  }

  // Pared trasera
  if(
    nextZ<-142.5 &&
    Math.abs(nextX)<37.5
  ){
    return false;
  }

  return true;
}

function movePlayer(dt){

  const direction=new THREE.Vector3();

  if(keys.KeyW)direction.z-=1;
  if(keys.KeyS)direction.z+=1;
  if(keys.KeyA)direction.x-=1;
  if(keys.KeyD)direction.x+=1;

  if(direction.length()>0){

    direction.normalize();

    const speed=keys.ShiftLeft?16:9;

    const nextX=
      player.position.x+direction.x*speed*dt;

    const nextZ=
      player.position.z+direction.z*speed*dt;

    if(canMoveTo(nextX,nextZ)){

      player.position.x=nextX;
      player.position.z=nextZ;

    }else{

      // Permite deslizarse junto a una pared
      if(canMoveTo(nextX,player.position.z)){
        player.position.x=nextX;
      }

      if(canMoveTo(player.position.x,nextZ)){
        player.position.z=nextZ;
      }
    }

    player.rotation.y=Math.atan2(
      direction.x,
      direction.z
    );
  }
}

// --------------------------------------------------
// ANIMACIÓN
// --------------------------------------------------

function animate(){

  if(!running)return;

  animation=requestAnimationFrame(animate);

  const dt=Math.min(clock.getDelta(),0.05);

  updateAirportDoors(dt);
  movePlayer(dt);

  camera.position.set(
    player.position.x,
    player.position.y+13,
    player.position.z+20
  );

  camera.lookAt(
    player.position.x,
    player.position.y+1,
    player.position.z
  );

  renderer.render(scene,camera);
}

// --------------------------------------------------
// CONTROLES
// --------------------------------------------------

function onKeyDown(e){

  if([
    'KeyW','KeyA','KeyS','KeyD',
    'ShiftLeft','ShiftRight'
  ].includes(e.code)){
    e.preventDefault();
  }

  keys[e.code]=true;
}

function onKeyUp(e){
  keys[e.code]=false;
}

function onResize(){

  if(!container || !renderer)return;

  const width=container.clientWidth;
  const height=container.clientHeight;

  camera.aspect=width/height;
  camera.updateProjectionMatrix();

  renderer.setSize(width,height);
}

// --------------------------------------------------
// INICIAR MUNDO
// --------------------------------------------------

export function startWorld(options){

  container=options.container;

  profile=options.player || {
    name:'Jugador',
    number:10,
    hair:'short',
    boots:'black'
  };

  scene=new THREE.Scene();

  scene.background=new THREE.Color(0x87ceeb);
  scene.fog=new THREE.Fog(0x87ceeb,120,350);

  camera=new THREE.PerspectiveCamera(
    65,
    container.clientWidth/container.clientHeight,
    0.1,
    600
  );

  renderer=new THREE.WebGLRenderer({
    antialias:true
  });

  renderer.setSize(
    container.clientWidth,
    container.clientHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio,2)
  );

  container.appendChild(renderer.domElement);

  scene.add(
    new THREE.HemisphereLight(
      0xffffff,0x536b42,2
    )
  );

  const sun=new THREE.DirectionalLight(
    0xffffff,2
  );

  sun.position.set(40,80,30);
  scene.add(sun);

  createCity();
  createPlayer();

  clock=new THREE.Clock();
  running=true;

  window.addEventListener('keydown',onKeyDown);
  window.addEventListener('keyup',onKeyUp);
  window.addEventListener('resize',onResize);

  animate();
}

// --------------------------------------------------
// CERRAR MUNDO
// --------------------------------------------------

export function disposeWorld(){

  running=false;

  cancelAnimationFrame(animation);

  window.removeEventListener('keydown',onKeyDown);
  window.removeEventListener('keyup',onKeyUp);
  window.removeEventListener('resize',onResize);

  if(renderer){

    renderer.dispose();
    renderer.domElement.remove();

    renderer=null;
  }

  keys={};
  player=null;
