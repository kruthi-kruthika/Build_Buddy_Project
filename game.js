
import * as THREE from "three";

// =====================================
// 1. SCENE SETUP
// =====================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x8bc8ed);
scene.fog = new THREE.Fog(0x8bc8ed, 35, 90);

const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    150
);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

document.body.appendChild(renderer.domElement);

// =====================================
// 2. LIGHTING
// =====================================

const ambientLight = new THREE.HemisphereLight(
    0xffffff,
    0x647c9a,
    2
);
scene.add(ambientLight);

const sunlight = new THREE.DirectionalLight(0xffffff, 3);

sunlight.position.set(12, 25, 15);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);

sunlight.shadow.camera.left = -25;
sunlight.shadow.camera.right = 25;
sunlight.shadow.camera.top = 25;
sunlight.shadow.camera.bottom = -25;

scene.add(sunlight);

// =====================================
// 3. MATERIALS
// =====================================

const snowMaterial = new THREE.MeshStandardMaterial({
    color: 0xf5f5f0,
    roughness: 0.9
});

const stoneMaterial = new THREE.MeshStandardMaterial({
    color: 0x9aa7b5,
    roughness: 1
});

const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xffc52e,
    metalness: 0.75,
    roughness: 0.22
});

const woodMaterial = new THREE.MeshStandardMaterial({
    color: 0x9a6842,
    roughness: 0.9
});

// =====================================
// 4. CREATE MAIN MOUNTAIN ISLAND
// =====================================

const base = new THREE.Mesh(
    new THREE.CylinderGeometry(12, 13, 1.5, 64),
    stoneMaterial
);

base.position.y = -0.75;
base.receiveShadow = true;
base.castShadow = true;
scene.add(base);

// Snow top
const snowBase = new THREE.Mesh(
    new THREE.CylinderGeometry(11.8, 12.2, 0.3, 64),
    snowMaterial
);

snowBase.position.y = 0.05;
snowBase.receiveShadow = true;
scene.add(snowBase);

// =====================================
// 5. BUILD LAYERED MOUNTAIN
// =====================================

const mountainLevels = [
    { radius: 7.0, height: 1.1, y: 0.7 },
    { radius: 6.0, height: 1.0, y: 1.7 },
    { radius: 5.0, height: 1.0, y: 2.7 },
    { radius: 4.0, height: 1.0, y: 3.7 },
    { radius: 3.0, height: 1.0, y: 4.7 },
    { radius: 2.0, height: 1.0, y: 5.7 }
];

mountainLevels.forEach((level, index) => {

    const rock = new THREE.Mesh(
        new THREE.CylinderGeometry(
            level.radius,
            level.radius + 0.9,
            level.height,
            48
        ),
        index % 2 === 0 ? snowMaterial : stoneMaterial
    );

    rock.position.y = level.y;
    rock.castShadow = true;
    rock.receiveShadow = true;

    scene.add(rock);
});

// Summit
const summit = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 2.0, 0.9, 48),
    snowMaterial
);

summit.position.y = 6.65;
summit.castShadow = true;
scene.add(summit);

// =====================================
// 6. TROPHY ON MOUNTAIN SUMMIT
// =====================================

const trophy = new THREE.Group();

const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.55, 0.7, 32),
    goldMaterial
);

cup.position.y = 0.8;
trophy.add(cup);

const trophyBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.4, 0.15, 32),
    goldMaterial
);

trophyBase.position.y = 0.38;
trophy.add(trophyBase);

const trophyStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 0.35, 16),
    goldMaterial
);

trophyStem.position.y = 0.2;
trophy.add(trophyStem);

[-1, 1].forEach(side => {

    const handle = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.07, 12, 24),
        goldMaterial
    );

    handle.position.set(side * 0.42, 0.82, 0);
    handle.rotation.y = Math.PI / 2;

    trophy.add(handle);
});

trophy.position.set(0, 7.05, 0);
scene.add(trophy);

// =====================================
// 7. FLOATING ISLANDS
// =====================================

const floatingIslands = [];

function createFloatingIsland(x, y, z, radius) {

    const island = new THREE.Group();

    const top = new THREE.Mesh(
        new THREE.CylinderGeometry(
            radius,
            radius * 0.8,
            0.45,
            32
        ),
        snowMaterial
    );

    top.position.y = 0;
    top.castShadow = true;
    top.receiveShadow = true;

    island.add(top);

    const bottom = new THREE.Mesh(
        new THREE.ConeGeometry(radius * 0.75, 1.5, 32),
        stoneMaterial
    );

    bottom.position.y = -0.95;
    bottom.castShadow = true;

    island.add(bottom);

    island.position.set(x, y, z);

    scene.add(island);
    floatingIslands.push(island);
}

createFloatingIsland(-15, 1.2, -4, 2.2);
createFloatingIsland(15, 1.5, -5, 2.4);
createFloatingIsland(-14, 0.8, 7, 2.0);
createFloatingIsland(14, 1.0, 8, 2.0);
createFloatingIsland(0, 2.5, -17, 2.5);
createFloatingIsland(0, 1.5, 17, 2.3);

// =====================================
// 8. CREATE BRIDGES
// =====================================

function createBridge(start, end) {

    const direction = new THREE.Vector3()
        .subVectors(end, start);

    const length = direction.length();

    const bridge = new THREE.Group();

    const plankCount = Math.floor(length / 0.7);

    for (let i = 0; i < plankCount; i++) {

        const plank = new THREE.Mesh(
            new THREE.BoxGeometry(1.5, 0.16, 0.65),
            woodMaterial
        );

        plank.position.set(
            0,
            0,
            -length / 2 + i * 0.7
        );

        plank.castShadow = true;
        bridge.add(plank);
    }

    bridge.position.copy(start).add(end).multiplyScalar(0.5);

    bridge.position.y += 0.2;
    bridge.rotation.y = Math.atan2(direction.x, direction.z);

    scene.add(bridge);
}

createBridge(
    new THREE.Vector3(8, 0, 0),
    new THREE.Vector3(14, 1, -5)
);

createBridge(
    new THREE.Vector3(-8, 0, 0),
    new THREE.Vector3(-14, 0.8, 7)
);

// =====================================
// 9. DECORATIVE TREES
// =====================================

function createTree(x, z) {

    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.18, 0.8, 8),
        woodMaterial
    );

    trunk.position.y = 0.4;
    tree.add(trunk);

    const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(0.65, 1.5, 8),
        new THREE.MeshStandardMaterial({
            color: 0x26784a
        })
    );

    leaves.position.y = 1.35;
    tree.add(leaves);

    tree.position.set(x, 0.2, z);

    scene.add(tree);
}

[
    [-9, -5], [-10, 5], [9, -6],
    [10, 5], [-7, 9], [7, 9],
    [-11, 0], [11, 1]
].forEach(position => {
    createTree(position[0], position[1]);
});

// =====================================
// 10. CREATE PLAYER CHARACTER
// =====================================

const player = new THREE.Group();

const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.35, 0.65, 4, 12),
    new THREE.MeshStandardMaterial({
        color: 0x287de0,
        roughness: 0.5
    })
);

body.position.y = 0.75;
body.castShadow = true;
player.add(body);

const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 24, 24),
    new THREE.MeshStandardMaterial({
        color: 0xffd0a6
    })
);

head.position.y = 1.38;
head.castShadow = true;
player.add(head);

const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0x202020
});

[-0.09, 0.09].forEach(x => {

    const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 12, 12),
        eyeMaterial
    );

    eye.position.set(x, 1.42, 0.245);
    player.add(eye);
});

player.position.set(0, 0, 9);

scene.add(player);

// =====================================
// 11. CREATE GOLD COINS
// =====================================

const coins = [];

function createCoin(x, z) {

    const coin = new THREE.Mesh(
        new THREE.TorusGeometry(0.35, 0.1, 12, 24),
        goldMaterial
    );

    coin.position.set(x, 1, z);
    coin.castShadow = true;

    scene.add(coin);
    coins.push(coin);
}

for (let i = 0; i < 10; i++) {

    const angle = (i / 10) * Math.PI * 2;

    const radius = 8.5;

    createCoin(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius
    );
}

// =====================================
// 12. KEYBOARD CONTROLS
// =====================================

const keys = {};

let verticalVelocity = 0;
let isJumping = false;

const speed = 0.11;
const gravity = 0.012;
const jumpStrength = 0.22;

window.addEventListener("keydown", event => {

    keys[event.code] = true;

    if (
        event.code === "Space" &&
        !isJumping
    ) {

        verticalVelocity = jumpStrength;
        isJumping = true;
    }
});

window.addEventListener("keyup", event => {
    keys[event.code] = false;
});

// =====================================
// 13. MOVEMENT AND BOUNDARIES
// =====================================

function movePlayer() {

    let dx = 0;
    let dz = 0;

    if (keys["KeyW"] || keys["ArrowUp"]) dz -= speed;
    if (keys["KeyS"] || keys["ArrowDown"]) dz += speed;
    if (keys["KeyA"] || keys["ArrowLeft"]) dx -= speed;
    if (keys["KeyD"] || keys["ArrowRight"]) dx += speed;

    if (dx !== 0 || dz !== 0) {

        const direction = Math.atan2(dx, dz);
        player.rotation.y = direction;

        if (dx !== 0 && dz !== 0) {
            dx *= 0.707;
            dz *= 0.707;
        }

        const nextX = player.position.x + dx;
        const nextZ = player.position.z + dz;

        const distance = Math.sqrt(
            nextX * nextX + nextZ * nextZ
        );

        const mountainDistance = Math.sqrt(
            nextX * nextX + nextZ * nextZ
        );

        if (
            distance < 10.5 &&
            mountainDistance > 4.5
        ) {
            player.position.x = nextX;
            player.position.z = nextZ;
        }
    }

    // Jump physics
    player.position.y += verticalVelocity;
    verticalVelocity -= gravity;

    if (player.position.y <= 0) {
        player.position.y = 0;
        verticalVelocity = 0;
        isJumping = false;
    }
}

// =====================================
// 14. COIN COLLECTION
// =====================================

let collectedCoins = 0;

const coinDisplay = document.getElementById("coinCount");
const message = document.getElementById("message");

function collectCoins() {

    coins.forEach(coin => {

        if (!coin.visible) return;

        coin.rotation.y += 0.04;

        const distance = player.position.distanceTo(
            coin.position
        );

        if (distance < 1.15) {

            coin.visible = false;
            collectedCoins++;

            coinDisplay.textContent = collectedCoins;

            message.textContent = "✨ Coin collected!";

            if (collectedCoins >= 10) {

                document.getElementById(
                    "winMessage"
                ).style.display = "flex";

                message.textContent =
                    "🏆 All coins collected!";
            }
        }
    });
}

// =====================================
// 15. CAMERA FOLLOW
// =====================================

function updateCamera() {

    const targetPosition = new THREE.Vector3(
        player.position.x + 0,
        player.position.y + 10,
        player.position.z + 15
    );

    camera.position.lerp(targetPosition, 0.06);

    camera.lookAt(
        player.position.x,
        player.position.y + 2,
        player.position.z
    );
}

// =====================================
// 16. ANIMATION LOOP
// =====================================

const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    // Trophy animation
    trophy.rotation.y += 0.01;
    trophy.position.y = 7.05 + Math.sin(elapsed * 2) * 0.12;

    // Floating island animation
    floatingIslands.forEach((island, index) => {

        island.position.y +=
            Math.sin(elapsed * 1.2 + index) * 0.001;
    });

    // Player animation
    movePlayer();

    // Coins
    collectCoins();

    // Camera
    updateCamera();

    renderer.render(scene, camera);
}

// =====================================
// 17. RESPONSIVE WINDOW
// =====================================

window.addEventListener("resize", () => {

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );
});

// =====================================
// 18. START GAME
// =====================================

camera.position.set(0, 10, 24);
camera.lookAt(0, 2, 0);

animate();
