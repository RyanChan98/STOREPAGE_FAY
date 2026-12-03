import * as THREE from 'three';
import { GLTFLoader } from '../../vendor/GLTFLoader.js';

const MOBILE_BREAKPOINT = 768;
const EXTERNAL_REFRIGERATOR_CREDIT = 'Commercial Refrigerator by Sean Thomas / foon, CC-BY-4.0; optimized sample asset by KhronosGroup.';

function getPixelRatio() {
    const maxPixelRatio = window.innerWidth <= MOBILE_BREAKPOINT ? 1.5 : 2;
    return Math.min(window.devicePixelRatio || 1, maxPixelRatio);
}

function loadExternalRefrigerator(unitA) {
    const assetAnchor = new THREE.Group();
    assetAnchor.name = 'External Commercial Refrigerator Reference Asset';
    assetAnchor.userData.attribution = EXTERNAL_REFRIGERATOR_CREDIT;
    assetAnchor.position.set(-0.08, -0.06, -0.24);
    unitA.add(assetAnchor);

    const loader = new GLTFLoader();
    loader.load('./assets/models/commercial-refrigerator.glb', (gltf) => {
        const model = gltf.scene;
        model.name = 'Commercial Refrigerator GLB — CC-BY-4.0';

        const sourceBounds = new THREE.Box3().setFromObject(model);
        const sourceSize = sourceBounds.getSize(new THREE.Vector3());
        const targetHeight = 6.18;
        const scale = targetHeight / Math.max(sourceSize.y, 0.001);
        model.scale.setScalar(scale);

        const normalizedBounds = new THREE.Box3().setFromObject(model);
        const normalizedCenter = normalizedBounds.getCenter(new THREE.Vector3());
        model.position.set(-normalizedCenter.x, -normalizedBounds.min.y - 2.84, -normalizedCenter.z - 0.62);

        model.traverse((child) => {
            if (!child.isMesh) return;
            child.castShadow = false;
            child.receiveShadow = false;
            const materials = Array.isArray(child.material) ? child.material : [child.material];
            materials.filter(Boolean).forEach((material) => {
                material.transparent = true;
                material.opacity = Math.min(material.opacity ?? 1, 0.72);
                material.depthWrite = false;
                material.needsUpdate = true;
            });
        });

        assetAnchor.add(model);
        assetAnchor.userData.isReady = true;
    }, undefined, () => {
        assetAnchor.userData.loadFailed = true;
    });

    return assetAnchor;
}

function createUnitARefrigerator(THREE) {
    const unitA = new THREE.Group();
    unitA.name = 'Unit A — French Door Refrigerator';
    unitA.position.set(-0.7, 0, 0);

    const smokedGlassMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x0f172a,
        transparent: true,
        opacity: 0.38,
        roughness: 0.22,
        metalness: 0.2,
        transmission: 0.08,
        thickness: 0.3,
        side: THREE.DoubleSide,
        depthWrite: false
    });
    const outerEdgeMaterial = new THREE.LineBasicMaterial({
        color: 0xe2e8f0,
        transparent: true,
        opacity: 0.94
    });
    const internalEdgeMaterial = new THREE.LineBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.88
    });
    const brushedMetalMaterial = new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        metalness: 0.92,
        roughness: 0.23
    });
    const coreMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x4a1018,
        emissive: 0xef4444,
        emissiveIntensity: 2.4,
        transparent: true,
        opacity: 0.34,
        roughness: 0.12,
        metalness: 0.32,
        side: THREE.DoubleSide,
        depthWrite: false
    });
    const coreEdgeMaterial = new THREE.LineBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.96
    });

    const addFramedGlassBox = ({
        name,
        width,
        height,
        depth,
        position,
        material = smokedGlassMaterial,
        edgeMaterial = outerEdgeMaterial
    }) => {
        const group = new THREE.Group();
        group.name = name;
        group.position.copy(position);

        const geometry = new THREE.BoxGeometry(width, height, depth);
        const mesh = new THREE.Mesh(geometry, material);
        mesh.name = `${name} Smoked Glass Shell`;
        mesh.renderOrder = 1;

        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geometry), edgeMaterial);
        edges.name = `${name} Edge Wireframe`;
        edges.renderOrder = 2;

        group.add(mesh, edges);
        unitA.add(group);
        return group;
    };

    const cabinet = addFramedGlassBox({
        name: 'Main Insulated Cabinet',
        width: 4.4,
        height: 6.8,
        depth: 2.65,
        position: new THREE.Vector3(0, 0.3, 0)
    });
    cabinet.userData.closedPos = cabinet.position.clone();
    cabinet.userData.explodedPos = cabinet.position.clone();

    const coolingCore = addFramedGlassBox({
        name: 'Inner Cooling Core',
        width: 2.42,
        height: 3.55,
        depth: 1.56,
        position: new THREE.Vector3(0, 0.92, 0.12),
        material: coreMaterial,
        edgeMaterial: coreEdgeMaterial
    });
    coolingCore.userData.closedPos = coolingCore.position.clone();
    coolingCore.userData.explodedPos = new THREE.Vector3(0, 1.02, 0.38);

    const shelfMaterial = new THREE.LineBasicMaterial({
        color: 0xe2e8f0,
        transparent: true,
        opacity: 0.58
    });
    [-1.04, -0.1, 0.84].forEach((y, index) => {
        const shelfGeometry = new THREE.BoxGeometry(2.08, 0.045, 1.32);
        const shelf = new THREE.LineSegments(new THREE.EdgesGeometry(shelfGeometry), shelfMaterial);
        shelf.name = `Cooling Core Glass Shelf ${index + 1}`;
        shelf.position.set(0, y, 0.68);
        coolingCore.add(shelf);
    });

    const coilVertices = [];
    for (let row = 0; row < 9; row += 1) {
        const y = -1.36 + row * 0.34;
        const startX = row % 2 === 0 ? -0.92 : 0.92;
        const endX = -startX;
        coilVertices.push(startX, y, -0.73, endX, y, -0.73);
        if (row < 8) coilVertices.push(endX, y, -0.73, endX, y + 0.34, -0.73);
    }
    const coilGeometry = new THREE.BufferGeometry();
    coilGeometry.setAttribute('position', new THREE.Float32BufferAttribute(coilVertices, 3));
    const condenserCoil = new THREE.LineSegments(coilGeometry, coreEdgeMaterial);
    condenserCoil.name = 'Cooling Core Condenser Coil Matrix';
    coolingCore.add(condenserCoil);

    const leftDoor = addFramedGlassBox({
        name: 'Left French Door',
        width: 2.12,
        height: 4.72,
        depth: 0.2,
        position: new THREE.Vector3(-1.09, 1.35, 1.42)
    });
    leftDoor.userData.closedPos = leftDoor.position.clone();
    leftDoor.userData.explodedPos = new THREE.Vector3(-1.61, 1.35, 1.77);
    leftDoor.userData.closedRotationY = 0;
    leftDoor.userData.explodedRotationY = THREE.MathUtils.degToRad(38);

    const rightDoor = addFramedGlassBox({
        name: 'Right French Door',
        width: 2.12,
        height: 4.72,
        depth: 0.2,
        position: new THREE.Vector3(1.09, 1.35, 1.42)
    });
    rightDoor.userData.closedPos = rightDoor.position.clone();
    rightDoor.userData.explodedPos = new THREE.Vector3(1.61, 1.35, 1.77);
    rightDoor.userData.closedRotationY = 0;
    rightDoor.userData.explodedRotationY = THREE.MathUtils.degToRad(-38);

    [leftDoor, rightDoor].forEach((door, index) => {
        const insetGeometry = new THREE.BoxGeometry(1.76, 3.92, 0.025);
        const inset = new THREE.LineSegments(new THREE.EdgesGeometry(insetGeometry), internalEdgeMaterial);
        inset.name = `${index === 0 ? 'Left' : 'Right'} Door Inset Registration Frame`;
        inset.position.z = 0.125;
        door.add(inset);
    });

    const centerSeamGeometry = new THREE.BoxGeometry(0.045, 4.74, 0.08);
    const centerSeam = new THREE.Mesh(centerSeamGeometry, brushedMetalMaterial);
    centerSeam.name = 'French Door Center Seam';
    centerSeam.position.set(0, 1.35, 1.56);
    unitA.add(centerSeam);

    const freezerDrawer = addFramedGlassBox({
        name: 'Bottom Freezer Drawer',
        width: 4.24,
        height: 1.7,
        depth: 0.5,
        position: new THREE.Vector3(0, -1.93, 1.08)
    });
    freezerDrawer.userData.closedPos = freezerDrawer.position.clone();
    freezerDrawer.userData.explodedPos = new THREE.Vector3(0, -2.01, 1.7);

    const addVerticalHandle = (name, x) => {
        const handleGroup = new THREE.Group();
        handleGroup.name = name;
        handleGroup.position.set(x, 1.34, 1.68);

        const handleGeometry = new THREE.CylinderGeometry(0.075, 0.075, 3.6, 16);
        const handle = new THREE.Mesh(handleGeometry, brushedMetalMaterial);
        handle.name = `${name} Brushed Metal Bar`;
        handleGroup.add(handle);

        const handleEdges = new THREE.LineSegments(new THREE.EdgesGeometry(handleGeometry), outerEdgeMaterial);
        handleEdges.name = `${name} Edge Wireframe`;
        handleGroup.add(handleEdges);

        unitA.add(handleGroup);
        return handleGroup;
    };

    const leftHandle = addVerticalHandle('Left Door Handle', -0.24);
    const rightHandle = addVerticalHandle('Right Door Handle', 0.24);
    leftHandle.userData.closedPos = leftHandle.position.clone();
    leftHandle.userData.explodedPos = new THREE.Vector3(-0.76, 1.34, 2.03);
    rightHandle.userData.closedPos = rightHandle.position.clone();
    rightHandle.userData.explodedPos = new THREE.Vector3(0.76, 1.34, 2.03);

    const coreHalo = new THREE.PointLight(0xef4444, 7.5, 8, 2);
    coreHalo.name = 'Cooling Core Glow';
    coreHalo.position.set(0, 0.9, 1.05);
    unitA.add(coreHalo);

    unitA.userData.closedPos = unitA.position.clone();
    unitA.userData.explodedPos = unitA.position.clone();
    unitA.userData.parts = { coolingCore, freezerDrawer, leftDoor, leftHandle, rightDoor, rightHandle };
    return unitA;
}

function createUnitBWasher(THREE) {
    const unitB = new THREE.Group();
    unitB.name = 'Unit B — Front-Load Washer';
    unitB.position.set(4.25, 0, 0.05);

    const smokedGlassMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x0f172a,
        transparent: true,
        opacity: 0.42,
        roughness: 0.2,
        metalness: 0.28,
        transmission: 0.06,
        thickness: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false
    });
    const wireframeMaterial = new THREE.LineBasicMaterial({
        color: 0xe2e8f0,
        transparent: true,
        opacity: 0.92
    });
    const internalWireframeMaterial = new THREE.LineBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.82
    });
    const drumWireframeMaterial = new THREE.LineBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.9
    });
    const consoleMaterial = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.7,
        roughness: 0.26
    });
    const doorGlassMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x172033,
        transparent: true,
        opacity: 0.5,
        roughness: 0.08,
        metalness: 0.38,
        transmission: 0.1,
        side: THREE.DoubleSide,
        depthWrite: false
    });

    const chassisGeometry = new THREE.BoxGeometry(3.2, 4.4, 2.72);
    const chassis = new THREE.Mesh(chassisGeometry, smokedGlassMaterial);
    chassis.name = 'Washer Outer Chassis Smoked Glass Shell';
    chassis.position.set(0, -0.9, 0);
    chassis.renderOrder = 1;
    const chassisEdges = new THREE.LineSegments(new THREE.EdgesGeometry(chassisGeometry), wireframeMaterial);
    chassisEdges.name = 'Washer Outer Chassis Edge Wireframe';
    chassisEdges.position.copy(chassis.position);
    chassisEdges.renderOrder = 2;
    unitB.add(chassis, chassisEdges);

    const consoleGeometry = new THREE.BoxGeometry(2.9, 0.54, 0.3);
    const console = new THREE.Mesh(consoleGeometry, consoleMaterial);
    console.name = 'Top Control Console';
    console.position.set(0, 1.07, 1.34);
    const consoleEdges = new THREE.LineSegments(new THREE.EdgesGeometry(consoleGeometry), wireframeMaterial);
    consoleEdges.name = 'Top Control Console Edge Wireframe';
    consoleEdges.position.copy(console.position);
    unitB.add(console, consoleEdges);

    const detergentDrawerGeometry = new THREE.BoxGeometry(0.72, 0.24, 0.17);
    const detergentDrawer = new THREE.Mesh(detergentDrawerGeometry, consoleMaterial);
    detergentDrawer.name = 'Detergent Drawer';
    detergentDrawer.position.set(-0.82, 1.08, 1.54);
    const detergentDrawerEdges = new THREE.LineSegments(new THREE.EdgesGeometry(detergentDrawerGeometry), wireframeMaterial);
    detergentDrawerEdges.name = 'Detergent Drawer Edge Wireframe';
    detergentDrawerEdges.position.copy(detergentDrawer.position);
    unitB.add(detergentDrawer, detergentDrawerEdges);

    const rotaryDial = new THREE.Group();
    rotaryDial.name = 'Washer Program Rotary Dial';
    const dialGeometry = new THREE.CylinderGeometry(0.22, 0.22, 0.075, 24);
    const dial = new THREE.Mesh(dialGeometry, consoleMaterial);
    dial.rotation.x = Math.PI / 2;
    rotaryDial.add(dial);
    const dialEdges = new THREE.LineSegments(new THREE.EdgesGeometry(dialGeometry), wireframeMaterial);
    dialEdges.rotation.x = Math.PI / 2;
    rotaryDial.add(dialEdges);
    const dialIndicator = new THREE.Mesh(
        new THREE.BoxGeometry(0.025, 0.105, 0.02),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    dialIndicator.position.set(0, 0.095, 0.05);
    rotaryDial.add(dialIndicator);
    rotaryDial.position.set(0.78, 1.08, 1.55);
    unitB.add(rotaryDial);

    const ledParticles = [];
    const ledColors = [0x10b981, 0xe2e8f0, 0xef4444, 0x10b981, 0xe2e8f0, 0xf59e0b, 0x10b981];
    ledColors.forEach((color, index) => {
        const led = new THREE.Mesh(
            new THREE.SphereGeometry(0.047, 10, 10),
            new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.94 })
        );
        led.name = `Console LED Particle ${String(index + 1).padStart(2, '0')}`;
        led.position.set(-1.05 + index * 0.35, 1.08, 1.52);
        unitB.add(led);
        ledParticles.push(led);
    });

    const doorAssembly = new THREE.Group();
    doorAssembly.name = 'Multi-Ring Circular Glass Door Assembly';
    doorAssembly.position.set(0, -0.8, 1.43);

    const addDoorRing = (name, radius, tube, material, zOffset) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 10, 48), material);
        ring.name = name;
        ring.position.z = zOffset;
        doorAssembly.add(ring);
        return ring;
    };

    addDoorRing('Door Outer Metal Ring', 1.16, 0.074, consoleMaterial, 0.08);
    addDoorRing('Door Crimson Registration Ring', 1.04, 0.018, new THREE.MeshBasicMaterial({ color: 0xef4444 }), 0.11);
    addDoorRing('Door Inner Glass Ring', 0.89, 0.04, consoleMaterial, 0.13);

    const glassDisc = new THREE.Mesh(new THREE.CircleGeometry(0.88, 64), doorGlassMaterial);
    glassDisc.name = 'Circular Smoked Glass Door';
    glassDisc.position.z = 0.105;
    doorAssembly.add(glassDisc);
    unitB.add(doorAssembly);

    const drumAssembly = new THREE.Group();
    drumAssembly.name = 'Inner Perforated Drum Wireframe';
    drumAssembly.position.set(0, -0.8, 1.24);

    const drumCylinderGeometry = new THREE.CylinderGeometry(0.76, 0.76, 0.78, 32, 1, true);
    const drumShell = new THREE.Mesh(drumCylinderGeometry, doorGlassMaterial);
    drumShell.name = 'Inner Drum Smoked Glass Shell';
    drumShell.rotation.x = Math.PI / 2;
    drumAssembly.add(drumShell);

    const drumEdges = new THREE.LineSegments(new THREE.EdgesGeometry(drumCylinderGeometry), internalWireframeMaterial);
    drumEdges.name = 'Inner Drum Structural Wireframe';
    drumEdges.rotation.x = Math.PI / 2;
    drumAssembly.add(drumEdges);

    const perforationVertices = [];
    for (let row = 0; row < 7; row += 1) {
        const z = -0.31 + row * 0.104;
        for (let column = 0; column < 20; column += 1) {
            const angle = (column / 20) * Math.PI * 2 + (row % 2) * 0.08;
            const arc = 0.058;
            perforationVertices.push(
                Math.cos(angle - arc) * 0.775,
                Math.sin(angle - arc) * 0.775,
                z,
                Math.cos(angle + arc) * 0.775,
                Math.sin(angle + arc) * 0.775,
                z
            );
        }
    }
    const perforationGeometry = new THREE.BufferGeometry();
    perforationGeometry.setAttribute('position', new THREE.Float32BufferAttribute(perforationVertices, 3));
    const perforations = new THREE.LineSegments(perforationGeometry, drumWireframeMaterial);
    perforations.name = 'Inner Drum Perforation Matrix';
    drumAssembly.add(perforations);

    [-0.32, 0, 0.32].forEach((z, index) => {
        const reinforcementRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.785, 0.013, 5, 36),
            new THREE.MeshBasicMaterial({ color: index === 1 ? 0xef4444 : 0xf59e0b })
        );
        reinforcementRing.name = `Drum Reinforcement Ring ${index + 1}`;
        reinforcementRing.position.z = z;
        drumAssembly.add(reinforcementRing);
    });

    for (let index = 0; index < 3; index += 1) {
        const angle = (index / 3) * Math.PI * 2;
        const paddle = new THREE.Mesh(
            new THREE.BoxGeometry(0.13, 0.42, 0.62),
            new THREE.MeshBasicMaterial({ color: index === 0 ? 0xef4444 : 0xf59e0b, transparent: true, opacity: 0.78 })
        );
        paddle.name = `Drum Lift Paddle ${index + 1}`;
        paddle.position.set(Math.cos(angle) * 0.58, Math.sin(angle) * 0.58, 0);
        paddle.rotation.z = angle;
        drumAssembly.add(paddle);
    }

    unitB.add(drumAssembly);

    [-1.15, 1.15].forEach((x, index) => {
        const footGeometry = new THREE.CylinderGeometry(0.12, 0.16, 0.2, 16);
        const foot = new THREE.Mesh(footGeometry, consoleMaterial);
        foot.name = `Anti-Vibration Foot ${index + 1}`;
        foot.position.set(x, -3.15, 0.86);
        unitB.add(foot);
    });

    const drumHalo = new THREE.PointLight(0xef4444, 4.8, 5.5, 2);
    drumHalo.name = 'Drum Core Glow';
    drumHalo.position.set(0, -0.8, 1.4);
    unitB.add(drumHalo);

    unitB.userData.closedPos = unitB.position.clone();
    unitB.userData.explodedPos = unitB.position.clone();
    doorAssembly.userData.closedPos = doorAssembly.position.clone();
    doorAssembly.userData.explodedPos = new THREE.Vector3(0, -0.8, 2.15);
    drumAssembly.userData.closedPos = drumAssembly.position.clone();
    drumAssembly.userData.explodedPos = new THREE.Vector3(0, -0.8, 1.58);
    unitB.userData.update = (elapsedTime) => {
        drumAssembly.rotation.z = elapsedTime * 1.65;
        ledParticles.forEach((led, index) => {
            const pulse = 0.72 + Math.sin(elapsedTime * 3.6 + index * 0.8) * 0.28;
            led.scale.setScalar(pulse);
        });
    };
    unitB.userData.parts = { console, doorAssembly, drumAssembly };

    return unitB;
}

function createLaserScanner(THREE) {
    const scanner = new THREE.Group();
    scanner.name = 'Showroom Laser Measurement Scanner';
    const beamMaterial = new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.026, 4.8), beamMaterial);
    beam.name = 'Sweeping Crimson Measurement Plane';
    scanner.add(beam);

    const reticleMaterial = new THREE.LineBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.6
    });
    const reticle = new THREE.LineLoop(new THREE.CircleGeometry(1.35, 48).deleteAttribute('normal'), reticleMaterial);
    reticle.name = 'Laser Measurement Reticle';
    reticle.rotation.x = -Math.PI / 2;
    reticle.position.y = -3.06;
    scanner.add(reticle);

    return {
        group: scanner,
        update(elapsedTime) {
            const travel = -2.8 + (Math.sin(elapsedTime * 0.72) * 0.5 + 0.5) * 5.35;
            beam.position.y = travel;
            beamMaterial.opacity = 0.12 + (Math.sin(elapsedTime * 2.1) * 0.5 + 0.5) * 0.16;
            reticle.rotation.z = elapsedTime * 0.28;
        }
    };
}

function createSupplyChainFlow(THREE) {
    const flow = new THREE.Group();
    flow.name = 'Open-Box Supply Chain Flow';
    const structuralMaterial = new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.46 });
    const activeMaterial = new THREE.LineBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.84 });
    const crimsonMaterial = new THREE.LineBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.86 });
    const amberMaterial = new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.82 });
    const statusMaterial = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.9 });

    const conveyorRailGeometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-6.5, -3.0, -1.2),
        new THREE.Vector3(6.7, -3.0, -1.2),
        new THREE.Vector3(6.7, -3.0, 1.2),
        new THREE.Vector3(-6.5, -3.0, 1.2)
    ]);
    const conveyorRail = new THREE.LineLoop(conveyorRailGeometry, structuralMaterial);
    conveyorRail.name = 'Inbound Conveyor Perimeter';
    flow.add(conveyorRail);

    const rollers = [];
    for (let index = 0; index < 12; index += 1) {
        const rollerGeometry = new THREE.CylinderGeometry(0.07, 0.07, 2.25, 10);
        const roller = new THREE.Mesh(rollerGeometry, new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.34 }));
        roller.name = `Inbound Conveyor Roller ${String(index + 1).padStart(2, '0')}`;
        roller.rotation.z = Math.PI / 2;
        roller.position.set(-5.8 + index * 1.02, -3.04, 0);
        flow.add(roller);
        rollers.push(roller);
    }

    const palletGeometry = new THREE.BoxGeometry(4.9, 0.22, 3.25);
    const pallet = new THREE.LineSegments(new THREE.EdgesGeometry(palletGeometry), amberMaterial);
    pallet.name = 'Inbound Freight Pallet';
    pallet.position.set(-0.7, -2.84, 0);
    flow.add(pallet);

    const intakeGate = new THREE.Group();
    intakeGate.name = 'Serial Intake and Power-Test Gate';
    const gateGeometry = new THREE.BoxGeometry(5.45, 7.7, 3.55);
    const gate = new THREE.LineSegments(new THREE.EdgesGeometry(gateGeometry), crimsonMaterial);
    intakeGate.add(gate);
    const sensorBar = new THREE.Mesh(
        new THREE.BoxGeometry(4.78, 0.075, 0.075),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.94 })
    );
    sensorBar.position.set(0, 2.34, 1.82);
    intakeGate.add(sensorBar);
    intakeGate.position.set(-0.7, 0.56, 0);
    flow.add(intakeGate);

    const qaBeacon = new THREE.Group();
    qaBeacon.name = 'Function Test Station';
    const qaGeometry = new THREE.OctahedronGeometry(0.34, 1);
    const qaCore = new THREE.Mesh(qaGeometry, statusMaterial);
    qaCore.name = 'Power Test Status Core';
    const qaEdges = new THREE.LineSegments(new THREE.EdgesGeometry(qaGeometry), activeMaterial);
    qaBeacon.add(qaCore, qaEdges);
    qaBeacon.position.set(4.25, 2.22, 1.48);
    flow.add(qaBeacon);

    const warrantySeal = new THREE.Group();
    warrantySeal.name = 'Brand Warranty Verification Seal';
    const createSealRing = (radius, segments, material) => {
        const points = Array.from({ length: segments }, (_, index) => {
            const angle = (index / segments) * Math.PI * 2;
            return new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
        });
        return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points), material);
    };
    const sealOuter = createSealRing(0.54, 36, amberMaterial);
    const sealInner = createSealRing(0.34, 28, activeMaterial);
    warrantySeal.add(sealOuter, sealInner);
    warrantySeal.position.set(5.86, 1.42, 0.52);
    flow.add(warrantySeal);

    const routeNodes = [-5.55, -3.9, -2.3, 1.35, 3.1, 5.9].map((x, index) => {
        const node = new THREE.Mesh(
            new THREE.SphereGeometry(0.08, 12, 12),
            new THREE.MeshBasicMaterial({ color: index < 2 ? 0x94a3b8 : 0x10b981, transparent: true, opacity: 0.7 })
        );
        node.name = `Traceability Route Node ${index + 1}`;
        node.position.set(x, -2.88, -1.22);
        flow.add(node);
        return node;
    });

    return {
        group: flow,
        setProgress(progress) {
            const intakeStrength = THREE.MathUtils.smoothstep(progress, 0.22, 0.54);
            const testStrength = THREE.MathUtils.smoothstep(progress, 0.4, 0.72);
            const warrantyStrength = THREE.MathUtils.smoothstep(progress, 0.64, 0.9);
            crimsonMaterial.opacity = 0.25 + intakeStrength * 0.66;
            statusMaterial.opacity = 0.28 + testStrength * 0.66;
            activeMaterial.opacity = 0.24 + testStrength * 0.6;
            amberMaterial.opacity = 0.28 + warrantyStrength * 0.54;
            warrantySeal.scale.setScalar(0.76 + warrantyStrength * 0.32);
            routeNodes.forEach((node, index) => {
                const nodeProgress = THREE.MathUtils.smoothstep(progress, index * 0.12, index * 0.12 + 0.2);
                node.material.opacity = 0.28 + nodeProgress * 0.66;
            });
        },
        update(elapsedTime) {
            rollers.forEach((roller, index) => {
                roller.rotation.x = elapsedTime * 1.8 + index * 0.22;
            });
            qaBeacon.rotation.y = elapsedTime * 0.78;
            qaBeacon.scale.setScalar(0.9 + Math.sin(elapsedTime * 2.8) * 0.08);
            warrantySeal.rotation.z = elapsedTime * 0.42;
        }
    };
}

function createHudCallouts(stage) {
    const definitions = [
        { label: 'OPEN-BOX INBOUND // BRAND-SOURCED', target: 'coolingCore', offsetX: -156, offsetY: -60 },
        { label: 'A4L INTAKE // SERIAL + POWER TEST', target: 'leftDoor', offsetX: -166, offsetY: 38 },
        { label: 'GE 1-YR // LG 3-YR WARRANTY', target: 'drumAssembly', offsetX: 34, offsetY: -12 }
    ];

    const callouts = definitions.map((definition) => {
        const element = document.createElement('div');
        element.className = 'hero-telemetry-callout';
        element.textContent = definition.label;
        element.setAttribute('aria-hidden', 'true');
        Object.assign(element.style, {
            position: 'absolute',
            zIndex: '3',
            display: 'flex',
            alignItems: 'center',
            width: 'max-content',
            maxWidth: 'min(230px, 46vw)',
            padding: '7px 9px',
            border: '1px solid rgba(239, 68, 68, 0.55)',
            background: 'rgba(6, 8, 13, 0.78)',
            color: '#F8FAFC',
            fontSize: '0.59rem',
            fontWeight: '800',
            letterSpacing: '0.08em',
            lineHeight: '1.35',
            fontVariantNumeric: 'tabular-nums',
            opacity: '0',
            pointerEvents: 'none',
            transform: 'translate3d(-999px, -999px, 0)'
        });
        stage.append(element);
        return { ...definition, element };
    });

    return {
        callouts,
        dispose() {
            callouts.forEach(({ element }) => element.remove());
        }
    };
}

function setPartPosition(part, position) {
    part.position.copy(position);
}

function resetExplodedParts(unitA, unitB) {
    const { coolingCore, freezerDrawer, leftDoor, leftHandle, rightDoor, rightHandle } = unitA.userData.parts;
    const { doorAssembly, drumAssembly } = unitB.userData.parts;
    [coolingCore, freezerDrawer, leftDoor, leftHandle, rightDoor, rightHandle, doorAssembly, drumAssembly].forEach((part) => {
        setPartPosition(part, part.userData.closedPos);
    });
    leftDoor.rotation.y = leftDoor.userData.closedRotationY;
    rightDoor.rotation.y = rightDoor.userData.closedRotationY;
    coolingCore.scale.setScalar(1);
}

function initializeScrollChoreography({ THREE, scene, camera, unitA, unitB, assembly, stage, hud, supplyFlow, reducedMotion }) {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const hero = stage.closest('.hero-section');
    const heroCopy = hero?.querySelector('.hero-copy');
    const isMobile = window.innerWidth <= MOBILE_BREAKPOINT;

    if (!hero || !gsap || !ScrollTrigger || reducedMotion || isMobile) return null;

    gsap.registerPlugin(ScrollTrigger);
    const { coolingCore, freezerDrawer, leftDoor, leftHandle, rightDoor, rightHandle } = unitA.userData.parts;
    const { doorAssembly, drumAssembly } = unitB.userData.parts;
    const partTargets = [
        [coolingCore, coolingCore.userData.explodedPos],
        [freezerDrawer, freezerDrawer.userData.explodedPos],
        [leftDoor, leftDoor.userData.explodedPos],
        [leftHandle, leftHandle.userData.explodedPos],
        [rightDoor, rightDoor.userData.explodedPos],
        [rightHandle, rightHandle.userData.explodedPos],
        [doorAssembly, doorAssembly.userData.explodedPos],
        [drumAssembly, drumAssembly.userData.explodedPos]
    ];

    resetExplodedParts(unitA, unitB);
    supplyFlow.setProgress(0);
    assembly.rotation.set(0, THREE.MathUtils.degToRad(-18), 0);
    assembly.position.set(0, 0, 0);
    camera.position.set(7.2, 5.4, 9.6);
    hud.callouts.forEach(({ element }) => gsap.set(element, { autoAlpha: 0 }));

    const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: '+=180%',
            pin: true,
            pinType: 'fixed',
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true
        }
    });
    const supplyProgress = { value: 0 };

    timeline
        .to(supplyProgress, {
            value: 1,
            duration: 100,
            onUpdate: () => supplyFlow.setProgress(supplyProgress.value)
        }, 0)
        .to(assembly.rotation, { y: THREE.MathUtils.degToRad(25), duration: 30 }, 0)
        .to(camera.position, { z: 8.7, x: 6.75, duration: 30 }, 0)
        .to(heroCopy, { autoAlpha: 0, y: -30, duration: 24, ease: 'power3.out' }, 0);

    partTargets.forEach(([part, explodedPos]) => {
        timeline.to(part.position, { x: explodedPos.x, y: explodedPos.y, z: explodedPos.z, duration: 40 }, 30);
    });
    timeline
        .to(leftDoor.rotation, { y: leftDoor.userData.explodedRotationY, duration: 40 }, 30)
        .to(rightDoor.rotation, { y: rightDoor.userData.explodedRotationY, duration: 40 }, 30)
        .to(coolingCore.scale, { x: 1.15, y: 1.15, z: 1.15, duration: 40 }, 30)
        .to(hud.callouts.map(({ element }) => element), { autoAlpha: 1, stagger: 4, duration: 10, ease: 'power3.out' }, 35)
        .to(assembly.rotation, { x: THREE.MathUtils.degToRad(-12), y: THREE.MathUtils.degToRad(42), duration: 30 }, 70)
        .to(assembly.position, { y: 0.65, z: -0.7, duration: 30 }, 70)
        .to(hud.callouts.map(({ element }) => element), { autoAlpha: 0, duration: 12 }, 85);

    return {
        kill() {
            timeline.scrollTrigger?.kill();
            timeline.kill();
            resetExplodedParts(unitA, unitB);
            assembly.rotation.set(0, 0, 0);
            assembly.position.set(0, 0, 0);
            supplyFlow.setProgress(0);
            if (heroCopy) gsap.set(heroCopy, { clearProps: 'opacity,visibility,transform' });
        }
    };
}

function disposeSceneObject(object) {
    const disposedGeometries = new Set();
    const disposedMaterials = new Set();

    object.traverse((child) => {
        if (child.geometry && !disposedGeometries.has(child.geometry)) {
            child.geometry.dispose();
            disposedGeometries.add(child.geometry);
        }

        const materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.filter(Boolean).forEach((material) => {
            if (!disposedMaterials.has(material)) {
                material.dispose();
                disposedMaterials.add(material);
            }
        });
    });
}

export function initializeHero3D() {
    const canvas = document.getElementById('hero-3d-canvas');
    const stage = canvas?.closest('.hero-3d-stage');

    if (!canvas || !stage || !THREE) return null;

    try {
        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x06080d, 0.075);

        const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
        camera.position.set(7.2, 5.4, 9.6);
        camera.lookAt(0, -0.55, 0);

        const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            canvas,
            powerPreference: 'high-performance'
        });
        renderer.setClearColor(0x06080d, 0);
        renderer.setPixelRatio(getPixelRatio());
        if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;

        const ambientLight = new THREE.AmbientLight(0xb9c7d9, 0.72);
        const coolKeyLight = new THREE.PointLight(0xe2e8f0, 20, 28, 2);
        const crimsonRimLight = new THREE.PointLight(0xef4444, 28, 24, 2);
        coolKeyLight.position.set(-4.8, 5.6, 4.2);
        crimsonRimLight.position.set(4.4, 2.2, -2.4);
        scene.add(ambientLight, coolKeyLight, crimsonRimLight);

        const measurementGrid = new THREE.GridHelper(22, 44, 0xef4444, 0x334155);
        measurementGrid.position.y = -3.1;
        measurementGrid.material.transparent = true;
        measurementGrid.material.opacity = 0.52;
        measurementGrid.material.depthWrite = false;
        scene.add(measurementGrid);
        const laserScanner = createLaserScanner(THREE);
        scene.add(laserScanner.group);
        const supplyFlow = createSupplyChainFlow(THREE);
        scene.add(supplyFlow.group);

        const pointerTilt = new THREE.Group();
        pointerTilt.name = 'Pointer Physics Tilt';
        const assembly = new THREE.Group();
        assembly.name = 'Appliance Deconstruction Assembly';
        const unitA = createUnitARefrigerator(THREE);
        const unitB = createUnitBWasher(THREE);
        const externalRefrigerator = loadExternalRefrigerator(unitA);
        assembly.add(unitA, unitB);
        pointerTilt.add(assembly);
        scene.add(pointerTilt);

        const hud = createHudCallouts(stage);
        const pointer = new THREE.Vector2();
        const pointerTarget = new THREE.Vector2();
        const isMobile = () => window.innerWidth <= MOBILE_BREAKPOINT;
        const updateHudPositions = () => {
            if (isMobile()) return;
            const { width, height } = stage.getBoundingClientRect();
            if (!width || !height) return;

            hud.callouts.forEach((callout) => {
                const target = unitA.userData.parts[callout.target] || unitB.userData.parts[callout.target];
                if (!target) return;
                const position = target.getWorldPosition(new THREE.Vector3()).project(camera);
                const x = (position.x * 0.5 + 0.5) * width + callout.offsetX;
                const y = (-position.y * 0.5 + 0.5) * height + callout.offsetY;
                callout.element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            });
        };
        const handlePointerMove = (event) => {
            if (isMobile()) return;
            const bounds = stage.getBoundingClientRect();
            pointerTarget.set(
                ((event.clientX - bounds.left) / bounds.width - 0.5) * 2,
                ((event.clientY - bounds.top) / bounds.height - 0.5) * 2
            );
        };
        stage.addEventListener('pointermove', handlePointerMove, { passive: true });

        const resize = () => {
            const { width, height } = stage.getBoundingClientRect();
            if (!width || !height) return;

            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setPixelRatio(getPixelRatio());
            renderer.setSize(width, height, false);
            renderer.render(scene, camera);
        };

        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(stage);
        window.addEventListener('resize', resize, { passive: true });
        resize();

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const scrollChoreography = initializeScrollChoreography({
            THREE,
            scene,
            camera,
            unitA,
            unitB,
            externalRefrigerator,
            supplyFlow,
            assembly,
            stage,
            hud,
            reducedMotion
        });
        const clock = new THREE.Clock();
        let animationFrameId;
        const renderFrame = () => {
            const elapsedTime = clock.getElapsedTime();
            if (!reducedMotion) {
                unitB.userData.update(elapsedTime);
                laserScanner.update(elapsedTime);
                supplyFlow.update(elapsedTime);
                if (isMobile()) {
                    const mobileExpansion = 0.12 + Math.sin(elapsedTime * 0.7) * 0.06;
                    assembly.rotation.y = elapsedTime * 0.22;
                    assembly.rotation.x = Math.sin(elapsedTime * 0.45) * 0.05;
                    unitA.userData.parts.leftDoor.position.lerpVectors(
                        unitA.userData.parts.leftDoor.userData.closedPos,
                        unitA.userData.parts.leftDoor.userData.explodedPos,
                        mobileExpansion
                    );
                    unitA.userData.parts.rightDoor.position.lerpVectors(
                        unitA.userData.parts.rightDoor.userData.closedPos,
                        unitA.userData.parts.rightDoor.userData.explodedPos,
                        mobileExpansion
                    );
                    unitB.userData.parts.doorAssembly.position.lerpVectors(
                        unitB.userData.parts.doorAssembly.userData.closedPos,
                        unitB.userData.parts.doorAssembly.userData.explodedPos,
                        mobileExpansion
                    );
                    unitB.userData.parts.drumAssembly.position.lerpVectors(
                        unitB.userData.parts.drumAssembly.userData.closedPos,
                        unitB.userData.parts.drumAssembly.userData.explodedPos,
                        mobileExpansion
                    );
                } else {
                    pointer.lerp(pointerTarget, 0.05);
                    pointerTilt.rotation.x = pointer.y * THREE.MathUtils.degToRad(-8);
                    pointerTilt.rotation.z = pointer.x * THREE.MathUtils.degToRad(8);
                }
            }
            updateHudPositions();
            renderer.render(scene, camera);
            animationFrameId = window.requestAnimationFrame(renderFrame);
        };
        renderFrame();

        return {
            camera,
            renderer,
            scene,
            unitA,
            unitB,
            externalRefrigerator,
            supplyFlow,
            assembly,
            pointerTilt,
            dispose() {
                resizeObserver.disconnect();
                window.removeEventListener('resize', resize);
                stage.removeEventListener('pointermove', handlePointerMove);
                window.cancelAnimationFrame(animationFrameId);
                scrollChoreography?.kill();
                hud.dispose();
                disposeSceneObject(scene);
                renderer.dispose();
            }
        };
    } catch {
        return null;
    }
}
