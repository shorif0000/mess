import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useMess } from '../context/MessContext';
import { Eye, RotateCcw, Box, Sparkles } from 'lucide-react';

export const ThreeCanvas = () => {
  const mountRef = useRef(null);
  const { rooms, setActiveRoomId } = useMess();
  const [hoveredRoom, setHoveredRoom] = useState(null);
  const [is3DExpanded, setIs3DExpanded] = useState(false);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color('#0b0f19');
    scene.fog = new THREE.FogExp2('#0b0f19', 0.025);

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 18, 26);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    // 4. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
    dirLight.position.set(15, 25, 15);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(0xa855f7, 1.5, 30);
    pointLight.position.set(-10, 12, -5);
    scene.add(pointLight);

    // 5. Floor Grid
    const floorGeo = new THREE.PlaneGeometry(38, 28);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.7,
      metalness: 0.2
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.01;
    floor.receiveShadow = true;
    scene.add(floor);

    // Grid helper
    const grid = new THREE.GridHelper(38, 38, 0x3b82f6, 0x1e293b);
    grid.position.y = 0.01;
    scene.add(grid);

    // 6. Generate 3D Room Cubes
    const roomMeshes = [];
    const raycastTargets = [];

    // Layout configuration for 10 rooms (3 floors visually)
    // Floor 1: Room 101, 102, 103 (3-Bed)
    // Floor 2: Room 201..206 (2-Bed)
    // Floor 3: Room 301 (1-Bed VIP)

    const positions = {
      'room-101': { x: -11, z: 7, sizeX: 5.5, sizeZ: 4.5, floor: 1 },
      'room-102': { x: -3.5, z: 7, sizeX: 5.5, sizeZ: 4.5, floor: 1 },
      'room-103': { x: 4, z: 7, sizeX: 5.5, sizeZ: 4.5, floor: 1 },

      'room-201': { x: -12, z: -1, sizeX: 4.5, sizeZ: 4, floor: 2 },
      'room-202': { x: -6, z: -1, sizeX: 4.5, sizeZ: 4, floor: 2 },
      'room-203': { x: 0, z: -1, sizeX: 4.5, sizeZ: 4, floor: 2 },
      'room-204': { x: 6, z: -1, sizeX: 4.5, sizeZ: 4, floor: 2 },
      'room-205': { x: 12, z: -1, sizeX: 4.5, sizeZ: 4, floor: 2 },
      'room-206': { x: 12, z: 7, sizeX: 4.5, sizeZ: 4, floor: 2 },

      'room-301': { x: 0, z: -9, sizeX: 6, sizeZ: 4, floor: 3 }
    };

    rooms.forEach(room => {
      const pos = positions[room.id] || { x: 0, z: 0, sizeX: 4, sizeZ: 4 };

      // Determine color based on room status
      let colorHex = 0x3b82f6; // Default cyan/blue for available space
      if (room.isFull) {
        colorHex = 0xe11d48; // Crimson Red = FULL Room (All beds occupied)
      } else if (room.roomDue > 0 || room.roomUnpaidCount > 0) {
        colorHex = 0xf59e0b; // Amber = Has Dues or Unpaid advance
      } else if (room.occupied > 0) {
        colorHex = 0x10b981; // Emerald Green = Partially occupied & paid
      }

      // Room Outer Glass Structure
      const roomGeo = new THREE.BoxGeometry(pos.sizeX, 2.8, pos.sizeZ);
      const roomMat = new THREE.MeshPhysicalMaterial({
        color: colorHex,
        transparent: true,
        opacity: room.isFull ? 0.85 : 0.75,
        roughness: 0.2,
        metalness: 0.2,
        clearcoat: 1.0,
        emissive: room.isFull ? 0x9f1239 : 0x000000,
        emissiveIntensity: room.isFull ? 0.3 : 0.0
      });
      const roomMesh = new THREE.Mesh(roomGeo, roomMat);
      roomMesh.position.set(pos.x, 1.4, pos.z);
      roomMesh.castShadow = true;
      roomMesh.receiveShadow = true;
      roomMesh.userData = { roomId: room.id, number: room.number, rate: room.ratePerBed, type: room.type };

      scene.add(roomMesh);
      roomMeshes.push(roomMesh);
      raycastTargets.push(roomMesh);

      // Render Beds inside room
      const bedCount = room.capacity;
      const bedWidth = (pos.sizeX - 0.8) / bedCount;

      for (let b = 0; b < bedCount; b++) {
        const boarder = room.boarders.find(item => item.bedIndex === b + 1);
        const bedGeo = new THREE.BoxGeometry(bedWidth * 0.7, 0.6, pos.sizeZ * 0.5);

        let bedColor = 0x64748b; // Empty bed = Slate
        if (boarder) {
          bedColor = (boarder.rentPaid >= boarder.monthlyRent && boarder.advancePaid > 0)
            ? 0x34d399 // Emerald = Occupied & Paid
            : 0xf59e0b; // Amber = Has due / Unpaid advance
        }

        const bedMat = new THREE.MeshStandardMaterial({ color: bedColor, roughness: 0.5 });
        const bedMesh = new THREE.Mesh(bedGeo, bedMat);

        const offsetX = (pos.x - pos.sizeX / 2 + 0.6) + (b * bedWidth) + (bedWidth / 2);
        bedMesh.position.set(offsetX, 0.4, pos.z);
        bedMesh.castShadow = true;
        scene.add(bedMesh);
      }
    });

    // 7. Raycaster setup for click & hover interaction
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handlePointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(raycastTargets);

      if (intersects.length > 0) {
        const hitRoom = intersects[0].object;
        document.body.style.cursor = 'pointer';
        setHoveredRoom(hitRoom.userData);
      } else {
        document.body.style.cursor = 'default';
        setHoveredRoom(null);
      }
    };

    const handlePointerClick = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(raycastTargets);

      if (intersects.length > 0) {
        const hitRoom = intersects[0].object;
        setActiveRoomId(hitRoom.userData.roomId);
      }
    };

    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('click', handlePointerClick);

    // 8. Animation Loop with subtle rotating camera animation
    let animationFrameId;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Gentle floating motion for camera
      camera.position.x = Math.sin(elapsedTime * 0.15) * 4;
      camera.lookAt(0, 0, 0);

      // Subtle pulse for room meshes
      roomMeshes.forEach((mesh, idx) => {
        mesh.position.y = 1.4 + Math.sin(elapsedTime * 1.5 + idx) * 0.08;
      });

      renderer.render(scene, camera);
    };

    animate();

    // 9. Resize Listener
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('click', handlePointerClick);
      cancelAnimationFrame(animationFrameId);
      if (renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [rooms, setActiveRoomId]);

  return (
    <div className={`relative transition-all duration-500 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl ${is3DExpanded ? 'h-[520px]' : 'h-[280px]'}`}>
      {/* Three.js Canvas Container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Header Overlay */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-3 backdrop-blur-md bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-700/60 shadow-lg">
        <Box className="w-5 h-5 text-indigo-400 animate-pulse" />
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            ৩ডি মেস কন্ট্রোল লেআউট <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </h3>
          <p className="text-xs text-slate-400">রুমের উপর ক্লিক করে বিস্তারিত ম্যানেজ করুন</p>
        </div>
      </div>

      {/* Hovered Info Pill */}
      {hoveredRoom && (
        <div className="absolute top-4 right-4 z-10 backdrop-blur-md bg-indigo-950/90 border border-indigo-500/50 text-white px-4 py-2 rounded-xl shadow-xl animate-fade-in">
          <div className="text-xs font-semibold text-indigo-300 flex items-center gap-2">
            রুম নম্বর #{hoveredRoom.number}
          </div>
          <div className="text-sm font-bold text-emerald-400">৳{hoveredRoom.rate} <span className="text-xs text-slate-300 font-normal">/প্রতি বেড</span></div>
          <div className="text-[11px] text-slate-400">{hoveredRoom.type}</div>
        </div>
      )}

      {/* Legend & View Toggle Controls */}
      <div className="absolute bottom-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 backdrop-blur-md bg-slate-900/80 px-4 py-2.5 rounded-xl border border-slate-800">
        <div className="flex items-center gap-4 text-xs font-medium">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span> পরিশোধিত (Green)
          </span>
          <span className="flex items-center gap-1.5 text-rose-400">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> বকেয়া/Unpaid (Red)
          </span>
          <span className="flex items-center gap-1.5 text-cyan-400">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-500"></span> বেড খালি আছে (Cyan)
          </span>
        </div>

        <button
          onClick={() => setIs3DExpanded(!is3DExpanded)}
          className="flex items-center gap-1.5 text-xs font-medium text-indigo-300 hover:text-white bg-indigo-600/30 hover:bg-indigo-600/60 border border-indigo-500/40 px-3 py-1.5 rounded-lg transition"
        >
          <Eye className="w-3.5 h-3.5" />
          {is3DExpanded ? 'ছোট ভিউ' : '৩ডি ভিউ বড় করুন'}
        </button>
      </div>
    </div>
  );
};
