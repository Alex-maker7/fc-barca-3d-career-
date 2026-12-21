import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// ================================================
// VARIABLES PRINCIPALES
// ================================================

let scene, camera, renderer, clock;
let player, car, plane;
let container;
let profile = {};
let keys = {};

let running = false;
let animation = null;
let driving = false;
let firstPerson = true;

let insideHouse = false;
let activeInterior = null;

let yaw = 0;
let pitch = 0;

let doorLeft, doorRight;
let doorAmount = 0;
let airportArrow;

let ticketBought = false;
let flightStarted = false;
let arrivedParis = false;
let matchStarted = false;
let flightTime = 0;

let traffic = [];
let pedestrians = [];
let interiors = [];

const AIRPORT_Z = -125;
const AIRPORT_FRONT = -107.3;

const HOUSE_X = 70;
const HOUSE_Z = 55;

// ================================================
// PAÍSES Y CIUDADES
// ================================================

const countries = [
    {name:'Francia',city:'París',currency:'€',color:0x173b78},
    {name:'España',city:'Madrid',currency:'€',color:0xc92828},
    {name:'Italia',city:'Roma',currency:'€',color:0x258c42},
    {name:'Alemania',city:'Berlín',currency:'€',color:0x333333},
    {name:'Portugal',city:'Lisboa',currency:'€',color:0x168343},
    {name:'Reino Unido',city:'Londres',currency:'£',color:0x173b78},
    {name:'Países Bajos',city:'Ámsterdam',currency:'€',color:0xe87822},
    {name:'Austria',city:'Viena',currency:'€',color:0xd62828},
    {name:'Chequia',city:'Praga',currency:'Kč',color:0x2855a5},
    {name:'Grecia',city:'Atenas',currency:'€',color:0xffffff}
];

let currentCountry = 'España';

// ================================================
// CREAR CUBOS
// ================================================

function box(w,h,d,color,x,y,z,parent=scene) {

    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w,h,d),
        new THREE.MeshStandardMaterial({
            color:color
        })
    );

    mesh.position.set(x,y,z);

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    parent.add(mesh);

    return mesh;
}

// ================================================
// ILUMINACIÓN
// ================================================

function createLighting() {

    scene.add(
        new THREE.HemisphereLight(
            0xffffff,
            0x536b42,
            2
        )
    );

    const sun = new THREE.DirectionalLight(
        0xffffff,
        2
    );

    sun.position.set(40,80,30);
    sun.castShadow = true;

    scene.add(sun);
}

// ================================================
// CIUDAD
// ================================================

function createCity() {

    // Suelo

    box(300,.2,300,0x55585d,0,-.2,0);

    // Carreteras

    box(18,.1,300,0x292d32,0,-.05,0);

    box(300,.1,18,0x292d32,0,-.04,0);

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

    for(const [x,h,z,color] of buildings) {

        box(22,h,22,color,x,h/2,z);

        for(let i=-1;i<=1;i++) {

            for(let j=1;j<h/4;j++) {

                box(
                    2,
                    1.8,
                    .15,
                    0x75bce5,
                    x+i*6,
                    j*4,
                    z-11.1
                );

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

    for(let i=0;i<20;i++) {

        const x=(i%10)*17-80;

        const z=Math.floor(i/10)*40-15;

        box(1,5,1,0x79502c,x,2.5,z);

        const leaves = new THREE.Mesh(
            new THREE.SphereGeometry(4,8,8),
            new THREE.MeshStandardMaterial({
                color:0x238b43
            })
        );

        leaves.position.set(x,7,z);

        scene.add(leaves);
    }
}

// ================================================
// TORRE EIFFEL
// ================================================

function createEiffelTower() {

    const x=-55;
    const z=-55;

    box(18,1,18,0x777777,x,.5,z);

    for(const px of [-6,6]) {

        for(const pz of [-6,6]) {

            const leg = new THREE.Mesh(
                new THREE.CylinderGeometry(.35,1.1,22,8),
                new THREE.MeshStandardMaterial({
                    color:0x76513a
                })
            );

            leg.position.set(
                x+px,
                11,
                z+pz
            );

            scene.add(leg);
        }
    }

    box(13,1,13,0x76513a,x,8,z);

    box(8,1,8,0x76513a,x,17,z);

    const antenna = new THREE.Mesh(
        new THREE.CylinderGeometry(.15,.35,12,8),
        new THREE.MeshStandardMaterial({
            color:0x76513a
        })
    );

    antenna.position.set(x,29,z);

    scene.add(antenna);
}

// ================================================
// CAMP NOU
// ================================================

function createCampNou() {

    const z=100;

    box(82,1,65,0x777777,0,.4,z);

    box(75,13,5,0x183a68,0,7,z-30);

    box(75,13,5,0x183a68,0,7,z+30);

    box(5,13,55,0x183a68,-35,7,z);

    box(5,13,55,0x183a68,35,7,z);

    for(let x=-32;x<=32;x+=4) {

        box(.4,12,.2,0x9bd5ed,x,7,z-32);

        box(.4,12,.2,0x9bd5ed,x,7,z+32);
    }

    const levels = [
        {y:3,w:57,d:43,h:4,c:0x233d72},
        {y:7,w:65,d:51,h:4,c:0x173b78},
        {y:11,w:73,d:59,h:4,c:0x263e75}
    ];

    for(const level of levels) {

        box(
            level.w,
            level.h,
            4,
            level.c,
            0,
            level.y,
            z-23
        );

        box(
            level.w,
            level.h,
            4,
            level.c,
            0,
            level.y,
            z+23
        );

        box(
            4,
            level.h,
            level.d,
            level.c,
            -29,
            level.y,
            z
        );

        box(
            4,
            level.h,
            level.d,
            level.c,
            29,
            level.y,
            z
        );
    }

    // Techo

    box(82,2,7,0xdce5eb,0,17,z-30);

    box(82,2,7,0xdce5eb,0,17,z+30);

    box(7,2,48,0xdce5eb,-37,17,z);

    box(7,2,48,0xdce5eb,37,17,z);

    // Campo

    box(44,.2,30,0x258c42,0,1,z);

    box(.2,.05,30,0xffffff,-22,1.13,z);

    box(.2,.05,30,0xffffff,22,1.13,z);

    box(44,.05,.2,0xffffff,0,1.13,z-15);

    box(44,.05,.2,0xffffff,0,1.13,z+15);

    box(.15,.05,30,0xffffff,0,1.13,z);

    const circle = new THREE.Mesh(
        new THREE.TorusGeometry(4,.12,8,48),
        new THREE.MeshStandardMaterial({
            color:0xffffff
        })
    );

    circle.rotation.x=Math.PI/2;

    circle.position.set(0,1.15,z);

    scene.add(circle);

    // Vestuarios

    box(34,3,.6,0x173b78,0,20,z-34);

    box(15,8,1,0x80c7e9,0,4,z-33);

    box(8,5,12,0x26364d,0,2.5,z+40);

    box(10,.5,13,0xaaaaaa,0,5,z+40);

    box(14,5,12,0x9aadb8,0,2.5,z+53);

    for(let x=-5;x<=5;x+=2.5) {

        box(1.5,3,.5,0x263b57,x,2.2,z+47);
    }
}

// ================================================
// CASA DEL JUGADOR
// ================================================

function createHouse() {

    const type=profile.house||'modern';

    const colors = {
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

    box(
        width,
        8,
        depth,
        houseColor,
        HOUSE_X,
        4,
        HOUSE_Z
    );

    // Ventanas

    box(
        5,4,.2,0x75c9ed,
        HOUSE_X-6,4,
        HOUSE_Z-depth/2-.12
    );

    box(
        5,4,.2,0x75c9ed,
        HOUSE_X+6,4,
        HOUSE_Z-depth/2-.12
    );

    // Puerta

    box(
        2.5,5,.3,0x70462c,
        HOUSE_X,2.5,
        HOUSE_Z-depth/2-.25
    );

    // Techo

    box(
        width+2,.7,depth+2,
        0x343b45,
        HOUSE_X,8.4,HOUSE_Z
    );

    // Piscina

    box(
        12,.4,7,
        0x37bce9,
        HOUSE_X-13,.2,HOUSE_Z+17
    );

    // Terraza

    box(
        12,.5,5,
        0xc8bba4,
        HOUSE_X+12,.3,HOUSE_Z+16
    );

    // Garaje

    box(
        12,5,9,
        0xb7bdc2,
        HOUSE_X+18,2.5,HOUSE_Z-10
    );

    box(
        11,4,.3,
        0x454c55,
        HOUSE_X+18,2,HOUSE_Z-14.6
    );

    // Árboles

    for(let i=0;i<5;i++) {

        const x=HOUSE_X-17+i*8;

        box(
            .5,3,.5,
            0x79502c,
            x,1.5,HOUSE_Z+22
        );

        const tree = new THREE.Mesh(
            new THREE.SphereGeometry(2,8,8),
            new THREE.MeshStandardMaterial({
                color:0x25843a
            })
        );

        tree.position.set(x,4,HOUSE_Z+22);

        scene.add(tree);
    }
}
// ================================================
// COCHE CUPRA NEGRO
// ================================================

function createCar() {

    car = new THREE.Group();

    const black = new THREE.MeshStandardMaterial({
        color:0x101114,
        metalness:.8,
        roughness:.25
    });

    const glass = new THREE.MeshStandardMaterial({
        color:0x263b50,
        metalness:.5,
        roughness:.15
    });

    const red = new THREE.MeshStandardMaterial({
        color:0xff172d,
        emissive:0x550000
    });

    // Carrocería

    const base = new THREE.Mesh(
        new THREE.BoxGeometry(2.2,.7,4.3),
        black
    );

    base.position.y=.8;
    car.add(base);

    // Cabina

    const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.8,.85,2.3),
        glass
    );

    cabin.position.set(0,1.45,-.1);
    car.add(cabin);

    // Techo

    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(1.85,.15,2.2),
        black
    );

    roof.position.set(0,1.9,-.1);
    car.add(roof);

    // Capó

    const hood = new THREE.Mesh(
        new THREE.BoxGeometry(2.05,.18,1.2),
        black
    );

    hood.position.set(0,1.05,1.45);
    car.add(hood);

    // Luces

    for(const x of [-.75,.75]) {

        const front = new THREE.Mesh(
            new THREE.BoxGeometry(.5,.12,.08),
            red
        );

        front.position.set(x,1,2.17);
        car.add(front);

        const rear = new THREE.Mesh(
            new THREE.BoxGeometry(.5,.12,.08),
            red
        );

        rear.position.set(x,1,-2.17);
        car.add(rear);
    }

    // Ruedas

    const tireMaterial = new THREE.MeshStandardMaterial({
        color:0x080808,
        roughness:.9
    });

    const rimMaterial = new THREE.MeshStandardMaterial({
        color:0x999999,
        metalness:.8
    });

    for(const x of [-1.12,1.12]) {

        for(const z of [-1.35,1.35]) {

            const wheel = new THREE.Mesh(
                new THREE.CylinderGeometry(.42,.42,.22,20),
                tireMaterial
            );

            wheel.rotation.z=Math.PI/2;
            wheel.position.set(x,.48,z);
            car.add(wheel);

            const rim = new THREE.Mesh(
                new THREE.CylinderGeometry(.2,.2,.24,16),
                rimMaterial
            );

            rim.rotation.z=Math.PI/2;
            rim.position.set(x*1.01,.48,z);
            car.add(rim);
        }
    }

    car.position.set(
        HOUSE_X+18,
        .1,
        HOUSE_Z-10
    );

    scene.add(car);
}

// ================================================
// JUGADOR
// ================================================

function createPlayer() {

    player = new THREE.Group();

    const skin = new THREE.MeshStandardMaterial({
        color:0xe5b58c
    });

    const blue = new THREE.MeshStandardMaterial({
        color:0x174bd1
    });

    const red = new THREE.MeshStandardMaterial({
        color:0xa50044
    });

    const shorts = new THREE.MeshStandardMaterial({
        color:0x172b65
    });

    const bootColors = {
        black:0x171717,
        white:0xffffff,
        red:0xe52b39,
        blue:0x1767db,
        gold:0xe5bd35
    };

    const boots = new THREE.MeshStandardMaterial({
        color:bootColors[profile.boots]||0x171717
    });

    // Camiseta

    const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(.62,.9,4,12),
        blue
    );

    body.position.y=1.65;
    player.add(body);

    // Rayas blaugranas

    for(const x of [-.4,-.2,.2,.4]) {

        const stripe = new THREE.Mesh(
            new THREE.BoxGeometry(.12,1.2,.035),
            red
        );

        stripe.position.set(x,1.65,.58);
        player.add(stripe);
    }

    // Pantalones

    const pants = new THREE.Mesh(
        new THREE.BoxGeometry(1.05,.55,.65),
        shorts
    );

    pants.position.y=.75;
    player.add(pants);

    // Piernas y botas

    for(const x of [-.25,.25]) {

        const leg = new THREE.Mesh(
            new THREE.CylinderGeometry(.19,.17,.75,10),
            skin
        );

        leg.position.set(x,.25,0);
        player.add(leg);

        const boot = new THREE.Mesh(
            new THREE.BoxGeometry(.38,.2,.55),
            boots
        );

        boot.position.set(x,.02,.13);
        player.add(boot);
    }

    // Cabeza

    const head = new THREE.Mesh(
        new THREE.SphereGeometry(.52,16,16),
        skin
    );

    head.position.y=2.75;
    player.add(head);

    // Pelo

    const hair = new THREE.Mesh(
        new THREE.SphereGeometry(
            .54,12,12,0,Math.PI*2,0,Math.PI/2
        ),
        new THREE.MeshStandardMaterial({
            color:0x302018
        })
    );

    hair.position.y=3.08;
    player.add(hair);

    scene.add(player);

    player.position.set(0,0,0);
}

// ================================================
// INTERIOR DE CASA
// ================================================

function createHouseInterior(x,z) {

    const room = new THREE.Group();

    // Suelo

    const floor = new THREE.Mesh(
        new THREE.BoxGeometry(18,.3,15),
        new THREE.MeshStandardMaterial({
            color:0xbba58b
        })
    );

    floor.position.y=.15;
    room.add(floor);

    // Paredes

    const wallMaterial = new THREE.MeshStandardMaterial({
        color:0xe9e3d8
    });

    function wall(w,h,d,px,py,pz) {

        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(w,h,d),
            wallMaterial
        );

        mesh.position.set(px,py,pz);
        room.add(mesh);
    }

    wall(18,4,.4,0,2,-7.5);
    wall(.4,4,15,-9,2,0);
    wall(.4,4,15,9,2,0);
    wall(18,4,.4,0,2,7.5);

    // Sofá

    const sofa = new THREE.Mesh(
        new THREE.BoxGeometry(5,1.2,1.5),
        new THREE.MeshStandardMaterial({
            color:0x384d78
        })
    );

    sofa.position.set(-4,.8,-4);
    room.add(sofa);

    // Mesa

    const table = new THREE.Mesh(
        new THREE.BoxGeometry(3,.3,2),
        new THREE.MeshStandardMaterial({
            color:0x70462c
        })
    );

    table.position.set(0,1,0);
    room.add(table);

    // Televisión

    const tv = new THREE.Mesh(
        new THREE.BoxGeometry(4,2,.2),
        new THREE.MeshStandardMaterial({
            color:0x080808,
            emissive:0x101020
        })
    );

    tv.position.set(0,2,-6.8);
    room.add(tv);

    // Cama

    const bed = new THREE.Mesh(
        new THREE.BoxGeometry(5,.6,3),
        new THREE.MeshStandardMaterial({
            color:0xffffff
        })
    );

    bed.position.set(5,.5,3);
    room.add(bed);

    // Iluminación

    const lamp = new THREE.PointLight(
        0xffe0a0,
        1.5,
        12
    );

    lamp.position.set(0,3,0);
    room.add(lamp);

    room.position.set(x,0,z);

    scene.add(room);

    room.visible=false;

    interiors.push(room);

    return room;
}

// ================================================
// ENTRAR Y SALIR DE CASA
// ================================================

function enterHouse() {

    if(!player)return;

    const distance = player.position.distanceTo(
        new THREE.Vector3(
            HOUSE_X,0,HOUSE_Z-10
        )
    );

    if(distance>9)return;

    if(!insideHouse) {

        if(interiors.length===0) {
            createHouseInterior(HOUSE_X,HOUSE_Z);
        }

        activeInterior=interiors[0];

        activeInterior.visible=true;

        player.visible=false;

        camera.position.set(
            HOUSE_X,2.6,HOUSE_Z
        );

        camera.lookAt(
            HOUSE_X,2,HOUSE_Z-5
        );

        insideHouse=true;

    } else {

        activeInterior.visible=false;

        player.visible=true;

        player.position.set(
            HOUSE_X,0,HOUSE_Z-13
        );

        insideHouse=false;
    }
}

// ================================================
// PEATONES
// ================================================

function createPedestrian(x,z,color) {

    const pedestrian = new THREE.Group();

    const shirt = new THREE.MeshStandardMaterial({
        color:color
    });

    const skin = new THREE.MeshStandardMaterial({
        color:0xe5b58c
    });

    const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(.35,.8,4,8),
        shirt
    );

    body.position.y=1.2;
    pedestrian.add(body);

    const head = new THREE.Mesh(
        new THREE.SphereGeometry(.28,12,12),
        skin
    );

    head.position.y=2.1;
    pedestrian.add(head);

    pedestrian.position.set(x,0,z);

    pedestrian.userData.direction =
        Math.random()<.5?1:-1;

    pedestrian.userData.speed =
        1+Math.random()*1.5;

    scene.add(pedestrian);

    pedestrians.push(pedestrian);
}

// ================================================
// GENERAR PEATONES
// ================================================

function createPedestrians() {

    const colors = [
        0x174bd1,
        0xe52b39,
        0x258c42,
        0xf0c23c,
        0x713b9b,
        0xffffff
    ];

    for(let i=0;i<18;i++) {

        const x=Math.random()*120-60;
        const z=Math.random()*120-60;

        createPedestrian(
            x,
            z,
            colors[i%colors.length]
        );
    }
}

// ================================================
// ACTUALIZAR PEATONES
// ================================================

function updatePedestrians(dt) {

    for(const pedestrian of pedestrians) {

        pedestrian.position.x +=
            pedestrian.userData.speed *
            pedestrian.userData.direction *
            dt;

        if(pedestrian.position.x>85) {
            pedestrian.userData.direction=-1;
        }

        if(pedestrian.position.x<-85) {
            pedestrian.userData.direction=1;
        }
    }
}

// ================================================
// COCHES DE TRÁFICO
// ================================================

function createTrafficCar(x,z,color,direction) {

    const vehicle = new THREE.Group();

    const material = new THREE.MeshStandardMaterial({
        color:color,
        metalness:.5,
        roughness:.35
    });

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(2,1,4),
        material
    );

    body.position.y=.8;
    vehicle.add(body);

    const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.7,.8,2),
        new THREE.MeshStandardMaterial({
            color:0x263b50
        })
    );

    cabin.position.set(0,1.6,0);
    vehicle.add(cabin);

    for(const x2 of [-1,1]) {

        for(const z2 of [-1.3,1.3]) {

            const wheel = new THREE.Mesh(
                new THREE.CylinderGeometry(.35,.35,.2,12),
                new THREE.MeshStandardMaterial({
                    color:0x080808
                })
            );

            wheel.rotation.z=Math.PI/2;

            wheel.position.set(x2,.4,z2);

            vehicle.add(wheel);
        }
    }

    vehicle.position.set(x,0,z);

    vehicle.userData.speed=direction*8;

    vehicle.userData.axis='x';

    scene.add(vehicle);

    traffic.push(vehicle);
}

// ================================================
// GENERAR TRÁFICO
// ================================================

function createTraffic() {

    const colors = [
        0x111111,
        0xffffff,
        0xff0000,
        0x174bd1,
        0x777777,
        0xeeee00
    ];

    for(let i=0;i<10;i++) {

        createTrafficCar(
            -130+i*25,
            12,
            colors[i%colors.length],
            i%2===0?1:-1
        );
    }
}

// ================================================
// ACTUALIZAR TRÁFICO
// ================================================

function updateTraffic(dt) {

    for(const vehicle of traffic) {

        vehicle.position.x +=
            vehicle.userData.speed*dt;

        if(vehicle.position.x>150) {
            vehicle.position.x=-150;
        }

        if(vehicle.position.x<-150) {
            vehicle.position.x=150;
        }
    }
}
// ================================================
// AEROPUERTO
// ================================================

function createAirport() {

    box(80,1,45,0x777e84,0,.2,AIRPORT_Z);

    box(75,1,35,0xb7d4e5,0,12.5,AIRPORT_Z);

    box(.7,12,35,0xb7d4e5,-37.2,6,AIRPORT_Z);

    box(.7,12,35,0xb7d4e5,37.2,6,AIRPORT_Z);

    box(75,12,.7,0xb7d4e5,0,6,-142.2);

    const glass = new THREE.MeshStandardMaterial({
        color:0x74b9d9,
        transparent:true,
        opacity:.65
    });

    for(const x of [-21.25,21.25]) {

        const panel = new THREE.Mesh(
            new THREE.BoxGeometry(32.5,7,.3),
            glass
        );

        panel.position.set(x,6,AIRPORT_FRONT);

        scene.add(panel);
    }

    // Puertas automáticas

    doorLeft = new THREE.Mesh(
        new THREE.BoxGeometry(2.5,7,.3),
        glass
    );

    doorRight = doorLeft.clone();

    doorLeft.position.set(
        -1.3,3.5,AIRPORT_FRONT
    );

    doorRight.position.set(
        1.3,3.5,AIRPORT_FRONT
    );

    scene.add(doorLeft,doorRight);

    // Pista

    box(
        150,.2,24,
        0x303338,
        0,0,-165
    );

    box(
        12,2,3,
        0xeeeeee,
        0,1,-120
    );

    createAgent();
}

// ================================================
// AGENTE DE VIAJES
// ================================================

function createAgent() {

    const agent = new THREE.Group();

    const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(.5,.8,4,10),
        new THREE.MeshStandardMaterial({
            color:0x202c50
        })
    );

    body.position.y=1.4;

    agent.add(body);

    const head = new THREE.Mesh(
        new THREE.SphereGeometry(.4,12,12),
        new THREE.MeshStandardMaterial({
            color:0xe5b58c
        })
    );

    head.position.y=2.55;

    agent.add(head);

    agent.position.set(0,0,-119);

    scene.add(agent);
}

// ================================================
// HABLAR CON EL AGENTE
// ================================================

function talkToAgent() {

    if(!player)return;

    const distance = player.position.distanceTo(
        new THREE.Vector3(0,0,-119)
    );

    if(distance<8) {

        console.log(
            "AGENTE: ¡Hola! Pulsa B para comprar tu billete a París."
        );
    }
}

// ================================================
// COMPRAR BILLETE
// ================================================

function buyTicket() {

    if(ticketBought) {

        console.log(
            "Ya tienes un billete para París."
        );

        return;
    }

    const distance = player.position.distanceTo(
        new THREE.Vector3(0,0,-119)
    );

    if(distance>8) {

        console.log(
            "Acércate al agente de viajes."
        );

        return;
    }

    ticketBought=true;

    console.log(
        "¡Billete comprado para París!"
    );

    console.log(
        "Acércate al avión para viajar."
    );
}

// ================================================
// FLECHA DEL AEROPUERTO
// ================================================

function createAirportArrows() {

    const arrowGeometry = new THREE.ConeGeometry(
        .7,
        2,
        8
    );

    airportArrow = new THREE.Mesh(
        arrowGeometry,
        new THREE.MeshStandardMaterial({
            color:0xffff00,
            emissive:0x665500
        })
    );

    airportArrow.position.set(
        0,4,-110
    );

    scene.add(airportArrow);
}

function updateAirportArrows() {

    if(!airportArrow)return;

    airportArrow.rotation.y+=0.02;

    airportArrow.position.y =
        4+Math.sin(clock.elapsedTime*2)*.3;
}

// ================================================
// PUERTAS DEL AEROPUERTO
// ================================================

function updateDoors(dt) {

    if(!doorLeft || !doorRight)return;

    const target = player &&
        player.position.distanceTo(
            new THREE.Vector3(
                0,0,AIRPORT_FRONT
            )
        )<12 ? 1 : 0;

    doorAmount = THREE.MathUtils.lerp(
        doorAmount,
        target,
        dt*2
    );

    doorLeft.position.x =
        -1.3-doorAmount*1.3;

    doorRight.position.x =
        1.3+doorAmount*1.3;
}

// ================================================
// AVIÓN
// ================================================

function createPlane() {

    plane = new THREE.Group();

    const body = new THREE.Mesh(
        new THREE.CylinderGeometry(.7,.7,12,16),
        new THREE.MeshStandardMaterial({
            color:0xffffff
        })
    );

    body.rotation.x=Math.PI/2;

    plane.add(body);

    const wings = new THREE.Mesh(
        new THREE.BoxGeometry(20,.25,3),
        new THREE.MeshStandardMaterial({
            color:0xcccccc
        })
    );

    plane.add(wings);

    // Cola

    const tail = new THREE.Mesh(
        new THREE.BoxGeometry(4,.25,3),
        new THREE.MeshStandardMaterial({
            color:0x173b78
        })
    );

    tail.position.z=-5;

    plane.add(tail);

    // Motores

    for(const x of [-5,5]) {

        const engine = new THREE.Mesh(
            new THREE.CylinderGeometry(.5,.5,2,12),
            new THREE.MeshStandardMaterial({
                color:0x555555
            })
        );

        engine.rotation.x=Math.PI/2;

        engine.position.set(x,0,1);

        plane.add(engine);
    }

    plane.position.set(0,20,-200);

    plane.visible=false;

    scene.add(plane);
}

// ================================================
// SUBIR AL AVIÓN
// ================================================

function boardPlane() {

    if(!ticketBought) {

        console.log(
            "Primero debes comprar un billete."
        );

        return;
    }

    if(flightStarted)return;

    const distance = player.position.distanceTo(
        new THREE.Vector3(0,0,-125)
    );

    if(distance>15) {

        console.log(
            "Acércate al avión."
        );

        return;
    }

    flightStarted=true;

    flightTime=0;

    plane.visible=true;

    plane.position.set(
        0,20,-125
    );

    console.log(
        "¡Despegando hacia París!"
    );
}

// ================================================
// CREAR PARÍS
// ================================================

function createParis() {

    // Suelo

    box(
        300,.2,300,
        0x777777,
        0,-.2,0
    );

    // Carreteras

    box(
        18,.1,300,
        0x292d32,
        0,-.05,0
    );

    box(
        300,.1,18,
        0x292d32,
        0,-.04,0
    );

    // Edificios

    const buildings = [
        [-35,15,-30,0xe6d6bd],
        [35,18,-30,0xd8c6ae],
        [-35,20,30,0xe5d5c0],
        [35,14,30,0xd9c8b3],
        [-70,16,0,0xe8dcc9],
        [70,19,0,0xe2d2bd]
    ];

    for(const [x,h,z,color] of buildings) {

        box(
            22,h,22,
            color,
            x,h/2,z
        );

        for(let i=-1;i<=1;i++) {

            for(let j=1;j<h/4;j++) {

                box(
                    2,1.8,.15,
                    0x75bce5,
                    x+i*6,
                    j*4,
                    z-11.1
                );
            }
        }
    }

    // Torre Eiffel

    createEiffelTower();

    console.log(
        "¡Bienvenido a París!"
    );
}

// ================================================
// ACTUALIZAR VIAJE
// ================================================

function updateFlight(dt) {

    if(!flightStarted || !plane)return;

    flightTime+=dt;

    plane.visible=true;

    plane.position.z-=dt*20;

    plane.position.y+=dt*2;

    if(flightTime>10) {

        flightStarted=false;

        arrivedParis=true;

        plane.visible=false;

        // Crear ciudad nueva

        createParis();

        // Colocar jugador

        player.position.set(
            0,0,0
        );

        player.visible=true;

        driving=false;

        currentCountry='Francia';

        console.log(
            "¡Has llegado a París!"
        );
    }
}

// ================================================
// INICIAR PARTIDO
// ================================================

function startMatch() {

    if(!arrivedParis) {

        console.log(
            "Primero tienes que llegar a París."
        );

        return;
    }

    matchStarted=true;

    console.log(
        "¡PARTIDO INICIADO!"
    );
}

// ================================================
// CAMBIAR PAÍS
// ================================================

function changeCountry(countryName) {

    const country = countries.find(
        item=>item.name===countryName
    );

    if(!country) return;

    currentCountry=country.name;

    console.log(
        "País seleccionado: "+country.name
    );

    console.log(
        "Ciudad: "+country.city
    );
}
// ================================================
// CÁMARA
// ================================================

function updateCamera() {

    if(!player || !camera)return;

    if(insideHouse) return;

    if(firstPerson && !driving) {

        const eyeHeight=2.65;

        const forward = new THREE.Vector3(
            Math.sin(yaw),
            0,
            Math.cos(yaw)
        );

        camera.position.set(
            player.position.x,
            player.position.y+eyeHeight,
            player.position.z
        );

        camera.lookAt(
            camera.position.x+forward.x*10,
            camera.position.y+Math.sin(pitch)*10,
            camera.position.z+forward.z*10
        );

    } else {

        const target=driving?car:player;

        const offset = new THREE.Vector3(
            0,
            6,
            -12
        );

        offset.applyAxisAngle(
            new THREE.Vector3(0,1,0),
            target.rotation.y
        );

        camera.position.copy(
            target.position
        ).add(offset);

        camera.lookAt(
            target.position.x,
            target.position.y+1,
            target.position.z
        );
    }
}

// ================================================
// CAMBIAR CÁMARA
// ================================================

function toggleCamera() {

    firstPerson=!firstPerson;

    console.log(
        firstPerson
        ? "Primera persona"
        : "Tercera persona"
    );
}

// ================================================
// RATÓN
// ================================================

function onMouseMove(e) {

    if(!firstPerson || driving)return;

    if(
        document.pointerLockElement !==
        renderer.domElement
    )return;

    yaw-=e.movementX*.002;

    pitch-=e.movementY*.002;

    pitch=THREE.MathUtils.clamp(
        pitch,
        -1.2,
        1.2
    );
}

function activateMouse() {

    renderer.domElement.addEventListener(
        "click",
        ()=>{
            if(!insideHouse) {
                renderer.domElement.requestPointerLock();
            }
        }
    );

    document.addEventListener(
        "mousemove",
        onMouseMove
    );
}

// ================================================
// ENTRAR EN COCHE
// ================================================

function toggleCar() {

    if(!car || !player)return;

    if(!driving) {

        const distance=player.position.distanceTo(
            car.position
        );

        if(distance>6) {

            console.log(
                "Acércate al coche."
            );

            return;
        }

        driving=true;

        player.visible=false;

        console.log(
            "Has entrado en el CUPRA."
        );

    } else {

        driving=false;

        player.visible=true;

        player.position.set(
            car.position.x+3,
            0,
            car.position.z
        );

        console.log(
            "Has salido del coche."
        );
    }
}

// ================================================
// TECLAS
// ================================================

function onKeyDown(e) {

    keys[e.code]=true;

    if(e.repeat)return;

    // F: entrar o salir del coche

    if(e.code==="KeyF") {

        if(driving) {
            toggleCar();
        } else {
            toggleCar();
        }
    }

    // E: hablar con agente o entrar en casa

    if(e.code==="KeyE") {

        if(insideHouse) {
            enterHouse();
        } else {

            const houseDistance=player.position.distanceTo(
                new THREE.Vector3(
                    HOUSE_X,0,HOUSE_Z-10
                )
            );

            if(houseDistance<9) {
                enterHouse();
            } else {
                talkToAgent();
            }
        }
    }

    // B: comprar billete

    if(e.code==="KeyB") {
        buyTicket();
    }

    // M: iniciar partido

    if(e.code==="KeyM") {
        startMatch();
    }

    // V: cambiar cámara

    if(e.code==="KeyV") {
        toggleCamera();
    }

    // F: viajar si estás cerca del avión
    if(e.code==="KeyG") {
        boardPlane();
    }
}

function onKeyUp(e) {

    keys[e.code]=false;
}

// ================================================
// MOVIMIENTO DEL MUNDO
// ================================================

function moveWorld(dt) {

    if(flightStarted)return;

    if(matchStarted)return;

    if(insideHouse)return;

    const direction=new THREE.Vector3();

    // Movimiento según cámara

    const forward=new THREE.Vector3(
        Math.sin(yaw),
        0,
        Math.cos(yaw)
    );

    const right=new THREE.Vector3(
        Math.cos(yaw),
        0,
        -Math.sin(yaw)
    );

    if(keys.KeyW) {
        direction.add(forward);
    }

    if(keys.KeyS) {
        direction.sub(forward);
    }

    if(keys.KeyD) {
        direction.add(right);
    }

    if(keys.KeyA) {
        direction.sub(right);
    }

    if(direction.length()===0)return;

    direction.normalize();

    const speed=driving
        ? (keys.ShiftLeft?25:15)
        : (keys.ShiftLeft?16:9);

    if(driving && car) {

        car.position.addScaledVector(
            direction,
            speed*dt
        );

        car.rotation.y=Math.atan2(
            direction.x,
            direction.z
        );

    } else {

        player.position.addScaledVector(
            direction,
            speed*dt
        );

        player.rotation.y=Math.atan2(
            direction.x,
            direction.z
        );
    }
}

// ================================================
// LIMITAR EL MAPA
// ================================================

function limitWorld() {

    const target=driving?car:player;

    if(!target)return;

    target.position.x=THREE.MathUtils.clamp(
        target.position.x,
        -140,
        140
    );

    target.position.z=THREE.MathUtils.clamp(
        target.position.z,
        -190,
        140
    );
}

// ================================================
// ANIMACIÓN
// ================================================

function animate() {

    if(!running)return;

    animation=requestAnimationFrame(animate);

    const dt=Math.min(
        clock.getDelta(),
        .05
    );

    moveWorld(dt);

    limitWorld();

    updatePedestrians(dt);

    updateTraffic(dt);

    updateDoors(dt);

    updateAirportArrows();

    updateFlight(dt);

    updateCamera();

    renderer.render(
        scene,
        camera
    );
}

// ================================================
// INICIAR OPEN WORLD
// ================================================

export function startWorld(options) {

    if(running) {
        disposeWorld();
    }

    container=options.container;

    profile=options.player||{};

    if(!container) {
        throw new Error(
            "Falta el contenedor del juego."
        );
    }

    scene=new THREE.Scene();

    scene.background=new THREE.Color(
        0x87ceeb
    );

    scene.fog=new THREE.Fog(
        0x87ceeb,
        150,
        380
    );

    camera=new THREE.PerspectiveCamera(
        75,
        container.clientWidth/container.clientHeight,
        .1,
        1000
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

    renderer.shadowMap.enabled=true;

    renderer.shadowMap.type=THREE.PCFSoftShadowMap;

    container.appendChild(
        renderer.domElement
    );

    // Iluminación

    createLighting();

    // Crear mundo

    createCity();

    createEiffelTower();

    createCampNou();

    createHouse();

    createAirport();

    createAirportArrows();

    createPlayer();

    createPedestrians();

    createTraffic();

    createPlane();

    // Coche desbloqueado

    if(profile.carUnlocked) {
        createCar();
    }

    // Cámara inicial

    camera.position.set(
        0,
        3,
        -10
    );

    clock=new THREE.Clock();

    // Reiniciar variables

    yaw=0;
    pitch=0;

    driving=false;
    insideHouse=false;

    ticketBought=false;
    flightStarted=false;
    arrivedParis=false;
    matchStarted=false;

    flightTime=0;

    keys={};

    running=true;

    // Eventos

    window.addEventListener(
        "keydown",
        onKeyDown
    );

    window.addEventListener(
        "keyup",
        onKeyUp
    );

    activateMouse();

    // Empezar

    animate();

    console.log(
        "FC BARÇA 3D CAREER: OPEN WORLD ACTIVADO"
    );
}

// ================================================
// REDIMENSIONAR PANTALLA
// ================================================

function onResize() {

    if(!camera || !renderer || !container)return;

    const width=container.clientWidth;
    const height=container.clientHeight;

    if(width===0 || height===0)return;

    camera.aspect=width/height;

    camera.updateProjectionMatrix();

    renderer.setSize(
        width,
        height
    );
}

// ================================================
// CERRAR Y LIBERAR EL MUNDO
// ================================================

export function disposeWorld() {

    running=false;

    if(animation) {

        cancelAnimationFrame(animation);

        animation=null;
    }

    window.removeEventListener(
        "keydown",
        onKeyDown
    );

    window.removeEventListener(
        "keyup",
        onKeyUp
    );

    window.removeEventListener(
        "resize",
        onResize
    );

    document.removeEventListener(
        "mousemove",
        onMouseMove
    );

    if(document.pointerLockElement) {
        document.exitPointerLock();
    }

    keys={};

    if(renderer) {

        renderer.dispose();

        if(renderer.domElement.parentNode) {

            renderer.domElement.parentNode.removeChild(
                renderer.domElement
            );
        }

        renderer=null;
    }

    if(scene) {

        scene.traverse((object)=>{

            if(object.geometry) {
                object.geometry.dispose();
            }

            if(object.material) {

                const materials=Array.isArray(
                    object.material
                )
                    ? object.material
                    : [object.material];

                materials.forEach(material=>{

                    if(material.map) {
                        material.map.dispose();
                    }

                    material.dispose();
                });
            }
        });

        scene=null;
    }

    // Reiniciar objetos

    player=null;
    car=null;
    plane=null;

    camera=null;
    clock=null;

    doorLeft=null;
    doorRight=null;

    airportArrow=null;

    container=null;

    traffic=[];
    pedestrians=[];
    interiors=[];

    activeInterior=null;

    driving=false;
    insideHouse=false;

    doorAmount=0;

    ticketBought=false;
    flightStarted=false;
    arrivedParis=false;
    matchStarted=false;

    flightTime=0;
}

 
