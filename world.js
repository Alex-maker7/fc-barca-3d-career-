
import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

let scene, camera, renderer, clock;
let player, keys = {};
let animation, running = false;
let container;

// Sistema de puertas
let airportDoorLeft, airportDoorRight;
let doorOpenAmount = 0;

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

  // Edificios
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

    // Ventanas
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

  // Aeropuerto
  createBox(75,12,35,0xb7d4e5,0,6,-125);
  createBox(80,1,45,0x777e84,0,0.2,-125);

  // Cristales de la terminal
  createBox(30,7,0.3,0x74b9d9,-20,6,-107.3);
  createBox(30,7,0.3,0x74b9d9,20,6,-107.3);

  // Puertas automáticas
  const glassMaterial = new THREE.MeshStandardMaterial({
    color:0x8bdcff,
    transparent:true,
    opacity:0.65,
    metalness:0.3,
    roughness:0.1
  });

  airportDoorLeft = new THREE.Mesh(
    new THREE.BoxGeometry(2.5,7,0.3),
    glassMaterial
  );

  airportDoorRight = new THREE.Mesh(
    new THREE.BoxGeometry(2.5,7,0.3),
    glassMaterial
  );

  airportDoorLeft.position.set(-1.3,3.5,-107.3);
  airportDoorRight.position.set(1.3,3.5,-107.3);

  scene.add(airportDoorLeft);
  scene.add(airportDoorRight);

  // Pista
  createBox(150,0.2,24,0x303338,0,0,-165);

  // Torre de control
  createBox(5,25,5,0xdfe7ec,-48,12.5,-125);
  createBox(10,4,10,0x64b5df,-48,27,-125);

  // Árboles
  for(let i=0;i<16;i++){
    const x=(i%8)*20-70;
    const z=Math.floor(i/8)*35-15;

    createBox(1,5,1,0x79502c,x,2.5,z);

    const tree = new THREE.Mesh(
      new THREE.SphereGeometry(4,8,8),
      new THREE.MeshStandardMaterial({color:0x238b43})
    );

    tree.position.set(x,7,z);
    scene.add(tree);
  }
}

function createPlayer(){

  player = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.7,1.4,4,8),
    new THREE.MeshStandardMaterial({color:0x174bd1})
  );

  body.position.y=1.5;
  player.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.55,16,16),
    new THREE.MeshStandardMaterial({color:0xe5b58c})
  );

  head.position.y=2.8;
  player.add(head);

  scene.add(player);
  player.position.set(0,0,0);
}

// Puertas automáticas
function updateAirportDoors(dt){

  const doorDistance = Math.hypot(
    player.position.x,
    player.position.z + 103
  );

  const shouldOpen = doorDistance < 7;
  const target = shouldOpen ? 1 : 0;

  doorOpenAmount = THREE.MathUtils.damp(
    doorOpenAmount,
    target,
    5,
    dt
  );

  airportDoorLeft.position.x =
    -1.3 - doorOpenAmount * 2.5;

  airportDoorRight.position.x =
    1.3 + doorOpenAmount * 2.5;
}

// Movimiento del jugador
function movePlayer(dt){

  const direction = new THREE.Vector3();

  if(keys.KeyW) direction.z-=1;
  if(keys.KeyS) direction.z+=1;
  if(keys.KeyA) direction.x-=1;
  if(keys.KeyD) direction.x+=1;

  if(direction.length()>0){

    direction.normalize();

    const speed=keys.ShiftLeft?16:9;

    const oldZ=player.position.z;
    const nextX=player.position.x+direction.x*speed*dt;
    const nextZ=player.position.z+direction.z*speed*dt;

    const crossesDoor =
      (oldZ>-107.3 && nextZ<=-107.3) ||
      (oldZ<-107.3 && nextZ>=-107.3);

    if(crossesDoor && Math.abs(nextX)<35){

      const canEnter =
        Math.abs(nextX)<2.5 &&
        doorOpenAmount>0.95;

      if(!canEnter){
        direction.z=0;
      }
    }

    player.position.x+=direction.x*speed*dt;
    player.position.z+=direction.z*speed*dt;

    player.rotation.y=Math.atan2(
      direction.x,
      direction.z
    );
  }
}

function animate(){

  if(!running)return;

  animation=requestAnimationFrame(animate);

  const dt=Math.min(clock.getDelta(),0.05);

  movePlayer(dt);
  updateAirportDoors(dt);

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

function onKeyDown(e){
  keys[e.code]=true;
}

function onKeyUp(e){
  keys[e.code]=false;
}

export function startWorld(options){

  container=options.container;

  scene=new THREE.Scene();
  scene.background=new THREE.Color(0x87ceeb);
  scene.fog=new THREE.Fog(0x87ceeb,120,350);

  camera=new THREE.PerspectiveCamera(
    65,
    container.clientWidth/container.clientHeight,
    0.1,600
  );

  renderer=new THREE.WebGLRenderer({antialias:true});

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

  animate();
}

export function disposeWorld(){

  running=false;
  cancelAnimationFrame(animation);

  window.removeEventListener('keydown',onKeyDown);
  window.removeEventListener('keyup',onKeyUp);

  if(renderer){
    renderer.dispose();
    renderer.domElement.remove();
  }
}
