/* ==========================================================================
   3D SCENE ENGINE v4 (HIGH-DETAIL PBR + 144Hz INSTANCED EDITION)
   VĂN HIẾN HÁN LÂM CÁC — KHOA NGÔN NGỮ & VĂN HÓA TRUNG QUỐC (ULIS – VNU)
   Detail & Performance Engineering:
   - Procedural PBR Color + Bump Maps (Palace Wall Wainscot & Key-Fret Frieze,
     Glazed Barrel Roof Tiles with Golden Eave Drip-Ends, Carved Marble Reliefs,
     Lacquer Column Grain with Gold Cloud Collars, Striated Cliff Rock)
   - Architectural Craftsmanship: Grand Palace Doors with Gold Studs & Knockers,
     Vertical Scholarly Couplets (对联), Tiered Dougong Brackets (InstancedMesh),
     Carved Marble Terrace Balustrades (InstancedMesh), Stone Lion Pedestals,
     Hexagonal Decorative Side Windows, Dragon-Cloud Courtyard Walkway (丹陛)
   - Locked 144Hz/240Hz Engine: Real performance.now() delta-time, exponential
     damping, static shadow baking, InstancedMesh batching, zero-GC hot loop,
     GPU-composited translate3d hotspots, smooth 3D atmosphere interpolation.
   ========================================================================== */

(function () {
  const SceneEngine = {
    renderer: null,
    scene: null,
    camera: null,
    canvas: null,
    isFallback: false,
    atmosphere: 'night',
    resonancePower: 0,
    time: 0,
    lastFrameMs: 0,
    _projVec: null,
    atmoLerp: null,
    maxAniso: 4,
    inInterior: false,
    isTransitioning: false,
    exteriorGroup: null,
    interiorGroup: null,
    buildingGroups: {},
    mats: null,

    orbit: {
      theta: 0.24,
      phi: 1.34,
      radius: 41,
      targetTheta: 0.24,
      targetPhi: 1.34,
      targetRadius: 41,
      lookAt: { x: 0, y: 6.0, z: 0 },
      targetLookAt: { x: 0, y: 6.0, z: 0 },
      autoRotate: true,
      dragging: false,
      lastX: 0,
      lastY: 0,
      dampingRate: 5.5,
    },

    refs: {
      rings: [],
      lanternLights: [],
      swayingLanterns: [],
      skyLanterns: [],
      petals: null,
      petalData: [],
      waterfallPoints: null,
      waterfallData: [],
      waterfallMats: [],
      waterUniforms: null,
      ripples: [],
      smokePuffs: [],
      koiList: [],
      cranes: [],
      floatingIslets: [],
      lotuses: [],
      spiritWisps: [],
      treesSway: [],
      stars: null,
      goldDust: null,
      clouds: [],
      shockwaves: [],
      resonanceBeam: null,
      celestialGroup: null,
      celestialBody: null,
      celestialHalo: null,
      celestialRays: null,
      mountains: null,
      water: null,
      jadeCore: null,
      pagodaRings: [],
      ambientLight: null,
      hemiLight: null,
      dirLight: null,
      rimLight: null,
      skyDome: null,
      hotspots: [],
    },

    landmarks: [
      {
        id: 'gate',
        panel: 'about',
        badge: '門',
        pos: [0, 8.8, 15.2],
        cam: { theta: 0.08, phi: 1.36, radius: 24, lookAt: [0, 5.2, 10] },
      },
      {
        id: 'mainHall',
        panel: 'about',
        badge: '中',
        pos: [0, 15.4, -1.5],
        cam: { theta: 0.24, phi: 1.33, radius: 37, lookAt: [0, 6.2, 0] },
      },
      {
        id: 'library',
        panel: 'projects',
        badge: '經',
        pos: [-14.2, 17.8, -2.5],
        cam: { theta: -0.52, phi: 1.28, radius: 30, lookAt: [-11.5, 7.6, -2] },
      },
      {
        id: 'showcase',
        panel: 'showcase',
        badge: '寶',
        pos: [14.2, 15.2, -2.5],
        cam: { theta: 0.62, phi: 1.28, radius: 30, lookAt: [11.5, 6.8, -2] },
      },
      {
        id: 'reflection',
        panel: 'reflection',
        badge: '蓮',
        pos: [-9.8, 7.2, 10.6],
        cam: { theta: -0.34, phi: 1.32, radius: 26, lookAt: [-7, 4.0, 8] },
      },
      {
        id: 'contact',
        panel: 'contact',
        badge: '音',
        pos: [9.8, 7.2, 10.6],
        cam: { theta: 0.42, phi: 1.32, radius: 26, lookAt: [7, 4.0, 8] },
      },
    ],

    init: function (onHotspotClick) {
      this.onHotspotClick = onHotspotClick;
      this.canvas = document.getElementById('scene-canvas');

      if (typeof window.THREE === 'undefined') {
        this.initFallback2D();
        return;
      }

      try {
        this.initThree();
        this.buildWorld();
        this.bindPointerEvents();
        this.setAtmosphere(this.atmosphere, true, true);
        this.animate();
      } catch (err) {
        console.warn('WebGL fallback triggered:', err);
        this.initFallback2D();
      }
    },

    /* ======================================================================
       PROCEDURAL PBR TEXTURES & BUMP MAPS (HIGH DETAIL, ZERO EXTRA POLYGONS)
       ====================================================================== */
    prepTex: function (canvas, repX, repY) {
      const tex = new window.THREE.CanvasTexture(canvas);
      if (repX || repY) {
        tex.wrapS = tex.wrapT = window.THREE.RepeatWrapping;
        tex.repeat.set(repX || 1, repY || 1);
      }
      tex.anisotropy = this.maxAniso;
      tex.needsUpdate = true;
      return tex;
    },

    createGlowTexture: function (inner, mid, outer) {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
      g.addColorStop(0, inner || 'rgba(255,248,220,1)');
      g.addColorStop(0.32, mid || 'rgba(255,204,102,0.55)');
      g.addColorStop(0.7, outer || 'rgba(255,150,48,0.1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      return this.prepTex(c);
    },

    // 1. Palace Wall Texture + Bump Map (Stone Dado + Plaster + Cinnabar Wainscot + Gold Key-Fret Frieze)
    createPalaceWallTextures: function () {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext('2d');

      const b = document.createElement('canvas');
      b.width = 512;
      b.height = 512;
      const bctx = b.getContext('2d');

      // Base warm aged plaster wall
      ctx.fillStyle = '#efe2c9';
      ctx.fillRect(0, 0, 512, 512);
      bctx.fillStyle = '#808080';
      bctx.fillRect(0, 0, 512, 512);

      // Subtle plaster grain & vertical panel seams
      for (let i = 0; i < 650; i++) {
        const x = (i * 73) % 512;
        const y = (i * 137) % 512;
        const v = i % 2 === 0 ? 'rgba(130,104,76,0.06)' : 'rgba(255,250,240,0.08)';
        ctx.fillStyle = v;
        ctx.fillRect(x, y, 6, 4);
        bctx.fillStyle = i % 2 === 0 ? 'rgba(110,110,110,0.25)' : 'rgba(155,155,155,0.25)';
        bctx.fillRect(x, y, 5, 4);
      }

      // Top Ornamental Timber Frieze (Xà ngang sơn son thếp vàng + Hồi văn 回纹)
      ctx.fillStyle = '#6d1712';
      ctx.fillRect(0, 0, 512, 68);
      ctx.fillStyle = '#184b44';
      ctx.fillRect(0, 14, 512, 36);
      ctx.strokeStyle = '#e5b856';
      ctx.lineWidth = 3;
      ctx.strokeRect(0, 12, 512, 40);
      // Repeating Chinese Key-Fret (Hồi văn) pattern along top frieze
      for (let x = 8; x < 512; x += 32) {
        ctx.strokeRect(x, 20, 22, 22);
        ctx.strokeRect(x + 6, 26, 10, 10);
        bctx.fillStyle = '#d8d8d8';
        bctx.fillRect(x, 20, 22, 22);
      }

      // Vertical Red Timber Framing Ribs
      ctx.fillStyle = '#7c1a14';
      [0, 168, 340, 498].forEach((x) => {
        ctx.fillRect(x, 68, 14, 330);
        bctx.fillStyle = '#cccccc';
        bctx.fillRect(x, 68, 14, 330);
      });

      // Decorative Carved Wall Medallions inside bays
      [88, 256, 424].forEach((cx) => {
        ctx.strokeStyle = 'rgba(166, 42, 34, 0.32)';
        ctx.lineWidth = 3;
        ctx.strokeRect(cx - 54, 104, 108, 210);
        ctx.strokeStyle = 'rgba(196, 146, 56, 0.42)';
        ctx.lineWidth = 2;
        ctx.strokeRect(cx - 46, 112, 92, 194);
        bctx.strokeStyle = '#c8c8c8';
        bctx.lineWidth = 4;
        bctx.strokeRect(cx - 54, 104, 108, 210);
      });

      // Lower Cinnabar-Brick Wainscot & Carved Grey Stone Plinth Dado
      ctx.fillStyle = '#8b241c';
      ctx.fillRect(0, 368, 512, 74);
      ctx.fillStyle = '#d9b059';
      ctx.fillRect(0, 364, 512, 6);
      ctx.fillStyle = '#6c7079';
      ctx.fillRect(0, 442, 512, 70);

      // Stone ashlar brick seams at bottom plinth
      ctx.strokeStyle = 'rgba(30,32,38,0.45)';
      ctx.lineWidth = 2;
      bctx.strokeStyle = '#383838';
      bctx.lineWidth = 3;
      for (let y = 442; y < 512; y += 24) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
        bctx.beginPath(); bctx.moveTo(0, y); bctx.lineTo(512, y); bctx.stroke();
        const off = ((y / 24) % 2) * 32;
        for (let x = off; x < 512; x += 64) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 24); ctx.stroke();
          bctx.beginPath(); bctx.moveTo(x, y); bctx.lineTo(x, y + 24); bctx.stroke();
        }
      }

      return {
        map: this.prepTex(c, 2, 1),
        bumpMap: this.prepTex(b, 2, 1),
      };
    },

    // 2. Detailed Glazed Barrel Roof Tiles + Bump Map + Golden Drip-Eave Border (Ngói lưu ly + Ngói câu đầu)
    createRoofTileTextures: function (baseHex, highlightHex) {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');

      const b = document.createElement('canvas');
      b.width = 256;
      b.height = 256;
      const bctx = b.getContext('2d');

      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, 256, 256);
      bctx.fillStyle = '#505050';
      bctx.fillRect(0, 0, 256, 256);

      // Curved barrel flutes (high contrast gradient per rib)
      for (let x = 0; x < 256; x += 16) {
        const g = ctx.createLinearGradient(x, 0, x + 16, 0);
        g.addColorStop(0, 'rgba(0,0,0,0.42)');
        g.addColorStop(0.35, highlightHex);
        g.addColorStop(0.65, 'rgba(255,255,255,0.06)');
        g.addColorStop(1, 'rgba(0,0,0,0.45)');
        ctx.fillStyle = g;
        ctx.fillRect(x, 0, 16, 256);

        const bg = bctx.createLinearGradient(x, 0, x + 16, 0);
        bg.addColorStop(0, '#202020');
        bg.addColorStop(0.5, '#f0f0f0');
        bg.addColorStop(1, '#202020');
        bctx.fillStyle = bg;
        bctx.fillRect(x, 0, 16, 256);
      }

      // Horizontal overlapping tile steps
      ctx.strokeStyle = 'rgba(0,0,0,0.48)';
      ctx.lineWidth = 2.5;
      bctx.strokeStyle = '#181818';
      bctx.lineWidth = 3;
      for (let y = 0; y < 256; y += 22) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
        bctx.beginPath(); bctx.moveTo(0, y); bctx.lineTo(256, y); bctx.stroke();
      }

      // Bottom Eave Golden Round Drip-Tiles (Ngói câu đầu / 瓦当)
      ctx.fillStyle = '#d9a848';
      ctx.fillRect(0, 240, 256, 16);
      for (let x = 8; x < 256; x += 16) {
        ctx.fillStyle = '#ffdf85';
        ctx.beginPath();
        ctx.arc(x, 248, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      return {
        map: this.prepTex(c, 5, 2),
        bumpMap: this.prepTex(b, 5, 2),
      };
    },

    // 3. Carved Imperial Marble Relief Texture + Bump Map (For Terraces, Pedestals & Bridge)
    createCarvedMarbleTextures: function () {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas');
      b.width = 256;
      b.height = 256;
      const bctx = b.getContext('2d');

      ctx.fillStyle = '#ebe2cf';
      ctx.fillRect(0, 0, 256, 256);
      bctx.fillStyle = '#909090';
      bctx.fillRect(0, 0, 256, 256);

      // Subtle marble veins
      ctx.strokeStyle = 'rgba(130,120,104,0.16)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 14; i++) {
        ctx.beginPath();
        ctx.moveTo((i * 47) % 256, 0);
        ctx.bezierCurveTo((i * 89) % 256, 90, (i * 31) % 256, 170, (i * 63) % 256, 256);
        ctx.stroke();
      }

      // Carved Recessed Cloud-Panel Reliefs (Phù điêu ô đá)
      for (let x = 10; x < 256; x += 128) {
        ctx.strokeStyle = 'rgba(125,112,92,0.45)';
        ctx.lineWidth = 4;
        ctx.strokeRect(x, 28, 108, 200);
        ctx.strokeStyle = 'rgba(186,144,68,0.28)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 12, 42, 84, 172);

        bctx.strokeStyle = '#383838';
        bctx.lineWidth = 6;
        bctx.strokeRect(x, 28, 108, 200);
        bctx.strokeStyle = '#e5e5e5';
        bctx.lineWidth = 3;
        bctx.strokeRect(x + 14, 44, 80, 168);
      }

      return {
        map: this.prepTex(c, 4, 1),
        bumpMap: this.prepTex(b, 4, 1),
      };
    },

    // 4. Vermilion Lacquer Column Texture with Gilded Cloud Collar Bands
    createLacquerColumnTextures: function () {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 256;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas');
      b.width = 128;
      b.height = 256;
      const bctx = b.getContext('2d');

      ctx.fillStyle = '#a31f19';
      ctx.fillRect(0, 0, 128, 256);
      bctx.fillStyle = '#808080';
      bctx.fillRect(0, 0, 128, 256);

      // Subtle vertical timber grain
      for (let x = 0; x < 128; x += 4) {
        ctx.fillStyle = x % 8 === 0 ? 'rgba(60,8,6,0.14)' : 'rgba(255,140,100,0.06)';
        ctx.fillRect(x, 0, 2, 256);
        bctx.fillStyle = x % 8 === 0 ? '#6e6e6e' : '#969696';
        bctx.fillRect(x, 0, 2, 256);
      }

      // Top & Bottom Ornate Gold Collar Rings (Cổ cột thếp vàng)
      [14, 226].forEach((y) => {
        ctx.fillStyle = '#e5b954';
        ctx.fillRect(0, y, 128, 14);
        ctx.fillStyle = '#6b120e';
        for (let x = 6; x < 128; x += 16) {
          ctx.fillRect(x, y + 4, 8, 6);
        }
        bctx.fillStyle = '#e8e8e8';
        bctx.fillRect(0, y, 128, 14);
      });

      return {
        map: this.prepTex(c, 1, 1),
        bumpMap: this.prepTex(b, 1, 1),
      };
    },

    // 5. Grand Palace Double Doors Texture (Đinh đồng hoàng cung + Tay nắm sư tử vàng + Chấn song trên)
    createPalaceDoorTexture: function () {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 384;
      const ctx = c.getContext('2d');

      // Deep vermilion door frame
      ctx.fillStyle = '#7e1611';
      ctx.fillRect(0, 0, 256, 384);

      // Double door leaves
      [10, 132].forEach((lx) => {
        ctx.fillStyle = '#a42019';
        ctx.fillRect(lx, 12, 114, 360);
        ctx.strokeStyle = '#e6b856';
        ctx.lineWidth = 3;
        ctx.strokeRect(lx + 4, 16, 106, 352);

        // Upper Glowing Lattice Window Pane
        const g = ctx.createRadialGradient(lx + 57, 104, 6, lx + 57, 104, 72);
        g.addColorStop(0, '#fff2bf');
        g.addColorStop(0.7, '#ffba52');
        g.addColorStop(1, '#c96f20');
        ctx.fillStyle = g;
        ctx.fillRect(lx + 14, 28, 86, 148);

        ctx.strokeStyle = '#5a130e';
        ctx.lineWidth = 3;
        for (let x = lx + 35; x < lx + 96; x += 21) {
          ctx.beginPath(); ctx.moveTo(x, 28); ctx.lineTo(x, 176); ctx.stroke();
        }
        for (let y = 52; y < 176; y += 24) {
          ctx.beginPath(); ctx.moveTo(lx + 14, y); ctx.lineTo(lx + 100, y); ctx.stroke();
        }

        // Middle Gold Door-Stud Matrix (Đinh đồng 4x3)
        ctx.fillStyle = '#f3cb6e';
        for (let r = 0; r < 3; r++) {
          for (let col = 0; col < 4; col++) {
            ctx.beginPath();
            ctx.arc(lx + 24 + col * 22, 198 + r * 20, 4.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Brass Lion-Ring Knocker (Thú hoàn)
        ctx.strokeStyle = '#ffe08a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(lx + 57, 278, 12, 0, Math.PI * 2);
        ctx.stroke();

        // Lower Carved Panel
        ctx.strokeStyle = '#d9a848';
        ctx.lineWidth = 2;
        ctx.strokeRect(lx + 18, 304, 78, 52);
      });

      return this.prepTex(c);
    },

    // 6. Vertical Imperial Red-Gold Couplet Texture (Câu Đối Khoa Trung ULIS / 对联)
    createCoupletTexture: function (chars) {
      const c = document.createElement('canvas');
      c.width = 96;
      c.height = 512;
      const ctx = c.getContext('2d');

      ctx.fillStyle = '#8b1410';
      ctx.fillRect(0, 0, 96, 512);
      ctx.strokeStyle = '#f2c566';
      ctx.lineWidth = 6;
      ctx.strokeRect(6, 6, 84, 500);
      ctx.lineWidth = 2;
      ctx.strokeRect(13, 13, 70, 486);

      ctx.fillStyle = '#ffe499';
      ctx.shadowColor = 'rgba(255, 200, 80, 0.65)';
      ctx.shadowBlur = 6;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 46px "Noto Serif SC", serif';
      const step = 440 / chars.length;
      for (let i = 0; i < chars.length; i++) {
        ctx.fillText(chars[i], 48, 56 + i * step);
      }

      return this.prepTex(c);
    },

    // 7. Imperial Courtyard Stone Flagging + Bump Map + Central Ceremonial Runner
    createCourtyardTextures: function () {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas');
      b.width = 512;
      b.height = 512;
      const bctx = b.getContext('2d');

      ctx.fillStyle = '#525763';
      ctx.fillRect(0, 0, 512, 512);
      bctx.fillStyle = '#909090';
      bctx.fillRect(0, 0, 512, 512);

      for (let y = 0; y < 512; y += 32) {
        for (let x = 0; x < 512; x += 32) {
          const tone = 74 + (((x * 13 + y * 29) % 19) - 9);
          ctx.fillStyle = `rgb(${tone}, ${tone + 4}, ${tone + 12})`;
          ctx.fillRect(x + 2, y + 2, 28, 28);
          bctx.fillStyle = `rgb(${135 + ((x + y) % 24)}, ${135 + ((x + y) % 24)}, ${135 + ((x + y) % 24)})`;
          bctx.fillRect(x + 2, y + 2, 28, 28);
        }
      }

      // Subtle golden courtyard inlay lines
      ctx.strokeStyle = 'rgba(230, 184, 92, 0.24)';
      ctx.lineWidth = 3;
      ctx.strokeRect(24, 24, 464, 464);

      return {
        map: this.prepTex(c, 5, 5),
        bumpMap: this.prepTex(b, 5, 5),
      };
    },

    // 8. Striated Mountain Cliff Rock Texture + Bump Map
    createCliffRockTextures: function () {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas');
      b.width = 256;
      b.height = 256;
      const bctx = b.getContext('2d');

      ctx.fillStyle = '#333946';
      ctx.fillRect(0, 0, 256, 256);
      bctx.fillStyle = '#808080';
      bctx.fillRect(0, 0, 256, 256);

      for (let y = 0; y < 256; y += 8) {
        const shade = 42 + ((y * 19) % 28);
        ctx.fillStyle = `rgb(${shade}, ${shade + 5}, ${shade + 14})`;
        ctx.fillRect(0, y, 256, 6);
        bctx.fillStyle = y % 16 === 0 ? '#404040' : '#c4c4c4';
        bctx.fillRect(0, y, 256, 5);
      }
      ctx.fillStyle = 'rgba(42, 108, 78, 0.26)';
      ctx.fillRect(0, 0, 256, 46);

      return {
        map: this.prepTex(c, 3, 2),
        bumpMap: this.prepTex(b, 3, 2),
      };
    },

    // 9. Gnarled Peach Tree Bark Texture + Bump Map (Vỏ cây đào cổ thụ có rãnh sâu & rêu nhẹ)
    createBarkTextures: function () {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas');
      b.width = 256;
      b.height = 256;
      const bctx = b.getContext('2d');

      ctx.fillStyle = '#472a20';
      ctx.fillRect(0, 0, 256, 256);
      bctx.fillStyle = '#787878';
      bctx.fillRect(0, 0, 256, 256);

      // Vertical twisting bark ridges & dark fissures
      for (let i = 0; i < 95; i++) {
        const x = (i * 19) % 256;
        const w = 3 + (i % 5);
        ctx.strokeStyle = i % 3 === 0 ? '#2b160f' : i % 3 === 1 ? '#5e3b2c' : '#3a2017';
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(x + ((i % 7) - 3) * 4, 85, x - ((i % 5) - 2) * 4, 170, x + 2, 256);
        ctx.stroke();

        bctx.strokeStyle = i % 3 === 0 ? '#222222' : '#d8d8d8';
        bctx.lineWidth = w;
        bctx.beginPath();
        bctx.moveTo(x, 0);
        bctx.bezierCurveTo(x + ((i % 7) - 3) * 4, 85, x - ((i % 5) - 2) * 4, 170, x + 2, 256);
        bctx.stroke();
      }
      // Subtle horizontal lenticel knots
      ctx.fillStyle = 'rgba(28, 14, 10, 0.55)';
      for (let y = 18; y < 256; y += 34) {
        ctx.fillRect((y * 7) % 210, y, 22, 4);
      }

      return {
        map: this.prepTex(c, 1, 3),
        bumpMap: this.prepTex(b, 1, 3),
      };
    },

    // 10. Jointed Emerald Bamboo Culm Texture + Bump Map (Thân trúc có đốt nổi chân thực)
    createBambooCulmTextures: function () {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 256;
      const ctx = c.getContext('2d');
      const b = document.createElement('canvas');
      b.width = 128;
      b.height = 256;
      const bctx = b.getContext('2d');

      const g = ctx.createLinearGradient(0, 0, 128, 0);
      g.addColorStop(0, '#23593a');
      g.addColorStop(0.45, '#469663');
      g.addColorStop(0.75, '#357b4e');
      g.addColorStop(1, '#1e4e32');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 256);

      bctx.fillStyle = '#808080';
      bctx.fillRect(0, 0, 128, 256);

      // Subtle vertical bamboo fibers
      for (let x = 0; x < 128; x += 4) {
        ctx.fillStyle = x % 8 === 0 ? 'rgba(255,255,220,0.06)' : 'rgba(10,35,20,0.08)';
        ctx.fillRect(x, 0, 2, 256);
      }

      // Raised pale ivory-gold Bamboo Node Rings (Đốt trúc / 竹节)
      [64, 192].forEach((ny) => {
        ctx.fillStyle = '#1b432b';
        ctx.fillRect(0, ny - 6, 128, 4);
        ctx.fillStyle = '#c8dba6';
        ctx.fillRect(0, ny - 2, 128, 5);
        ctx.fillStyle = '#85b37c';
        ctx.fillRect(0, ny + 3, 128, 5);

        bctx.fillStyle = '#252525';
        bctx.fillRect(0, ny - 6, 128, 4);
        bctx.fillStyle = '#ffffff';
        bctx.fillRect(0, ny - 2, 128, 6);
      });

      return {
        map: this.prepTex(c, 1, 3),
        bumpMap: this.prepTex(b, 1, 3),
      };
    },

    // 11. Hand-Painted Botanical Bamboo Leaf Spray Texture (Alpha-Cutout — Crisp Pointed Leaves!)
    createBambooLeafTexture: function () {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, 256, 256);

      // Central delicate bamboo twig
      ctx.strokeStyle = '#3c7a4e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 246);
      ctx.quadraticCurveTo(126, 145, 132, 42);
      ctx.stroke();

      // Helper to paint an arching slender pointed bamboo leaf with center midrib vein
      const drawLeaf = (ox, oy, angle, len, wid, colA, colB) => {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(angle);
        const grad = ctx.createLinearGradient(0, 0, 0, -len);
        grad.addColorStop(0, colA);
        grad.addColorStop(1, colB);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-wid, -len * 0.38, 0, -len);
        ctx.quadraticCurveTo(wid, -len * 0.38, 0, 0);
        ctx.closePath();
        ctx.fill();

        // Crisp midrib vein
        ctx.strokeStyle = 'rgba(215, 245, 185, 0.45)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.lineTo(0, -len * 0.88);
        ctx.stroke();
        ctx.restore();
      };

      const leaves = [
        [128, 210, -1.08, 108, 15, '#1e5e39', '#499e63'],
        [128, 205, 1.02, 112, 16, '#1a5333', '#3e8d58'],
        [128, 168, -0.78, 124, 17, '#256e43', '#5cb574'],
        [129, 162, 0.74, 122, 16, '#21663e', '#52a86a'],
        [129, 122, -0.52, 118, 15, '#2b7c4b', '#6cc480'],
        [130, 118, 0.48, 116, 15, '#257044', '#5fb875'],
        [131, 82, -0.25, 96, 13, '#348e58', '#82d48f'],
        [131, 82, 0.24, 92, 13, '#2e8450', '#74c984'],
        [131, 66, 0.02, 86, 12, '#3a9a5f', '#92de9b'],
      ];
      leaves.forEach((l) => drawLeaf(...l));

      return this.prepTex(c);
    },

    // 12. Hand-Painted 5-Petal Peach Blossom & Spring Leaf Spray Texture (Alpha-Cutout)
    createPeachBlossomTexture: function () {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, 256, 256);

      // Dark brown organic twig fork
      ctx.strokeStyle = '#4a261b';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(128, 244);
      ctx.quadraticCurveTo(124, 165, 116, 80);
      ctx.moveTo(124, 180);
      ctx.quadraticCurveTo(165, 145, 204, 108);
      ctx.moveTo(122, 148);
      ctx.quadraticCurveTo(80, 120, 48, 92);
      ctx.stroke();

      // Small fresh green spring leaves tucked behind blossoms
      const drawTwigLeaf = (x, y, ang, len) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.fillStyle = '#4b8f55';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-9, -len * 0.45, 0, -len);
        ctx.quadraticCurveTo(9, -len * 0.45, 0, 0);
        ctx.fill();
        ctx.restore();
      };
      drawTwigLeaf(106, 198, -0.8, 40);
      drawTwigLeaf(158, 166, 0.9, 38);
      drawTwigLeaf(84, 118, -1.1, 36);
      drawTwigLeaf(162, 102, 0.6, 36);
      drawTwigLeaf(120, 74, -0.2, 34);

      // Helper to paint an authentic 5-petal Chinese Peach Blossom (Hoa đào 5 cánh)
      const drawBlossom = (cx, cy, r, rot) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        for (let i = 0; i < 5; i++) {
          ctx.save();
          ctx.rotate((i / 5) * Math.PI * 2);
          const pg = ctx.createRadialGradient(0, -r * 0.3, 2, 0, -r * 0.65, r * 0.9);
          pg.addColorStop(0, '#d94d78');
          pg.addColorStop(0.45, '#f79ab6');
          pg.addColorStop(1, '#ffe0ea');
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.ellipse(0, -r * 0.68, r * 0.46, r * 0.62, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        // Deep rose heart & golden stamens
        ctx.fillStyle = '#b82952';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe27a';
        for (let s = 0; s < 6; s++) {
          const sa = (s / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(Math.cos(sa) * r * 0.34, Math.sin(sa) * r * 0.34, r * 0.08, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      };

      const flowers = [
        [126, 142, 34, 0.2],
        [78, 116, 30, 0.8],
        [176, 128, 32, 1.1],
        [114, 82, 30, 0.4],
        [164, 80, 26, 1.5],
        [62, 162, 24, 2.0],
        [192, 170, 25, 0.6],
        [128, 194, 26, 1.8],
        [86, 62, 22, 0.3],
        [204, 102, 22, 1.2],
      ];
      flowers.forEach((f) => drawBlossom(...f));

      return this.prepTex(c);
    },

    // 13. Veined Notched Lotus Leaf Texture (Lá sen có gân nổi chân thực)
    createLotusLeafTexture: function () {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, 128, 128);

      const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
      g.addColorStop(0, '#5bb077');
      g.addColorStop(0.65, '#2b7d4e');
      g.addColorStop(1, '#1a5434');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(64, 64);
      ctx.arc(64, 64, 58, 0.16, Math.PI * 2 - 0.16);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(180, 238, 190, 0.42)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 12; i++) {
        const a = 0.25 + (i / 12) * (Math.PI * 2 - 0.5);
        ctx.beginPath();
        ctx.moveTo(64, 64);
        ctx.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54);
        ctx.stroke();
      }
      return this.prepTex(c);
    },

    // 14. Painted Calico Koi Fish Texture (Kohaku Red-White / Golden Yamabuki / Sanke)
    createKoiTexture: function (variant) {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 64;
      const ctx = c.getContext('2d');

      if (variant === 0) {
        // Kohaku (Pearl White with Vibrant Vermilion-Orange Spots)
        ctx.fillStyle = '#fff5e6';
        ctx.fillRect(0, 0, 128, 64);
        ctx.fillStyle = '#e83d1c';
        ctx.beginPath(); ctx.ellipse(26, 32, 18, 16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(72, 28, 22, 18, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(106, 36, 12, 12, 0, 0, Math.PI * 2); ctx.fill();
      } else if (variant === 1) {
        // Golden Yamabuki Ogon (Luminous Imperial Gold)
        const g = ctx.createLinearGradient(0, 0, 128, 0);
        g.addColorStop(0, '#ffae24');
        g.addColorStop(0.5, '#ffd859');
        g.addColorStop(1, '#ff941a');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 128, 64);
      } else {
        // Taisho Sanke (White + Orange-Red + Sumi Ink Accents)
        ctx.fillStyle = '#faf3e8';
        ctx.fillRect(0, 0, 128, 64);
        ctx.fillStyle = '#f05224';
        ctx.beginPath(); ctx.ellipse(38, 30, 20, 17, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(88, 34, 18, 15, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1b1d24';
        ctx.beginPath(); ctx.ellipse(62, 24, 9, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(98, 42, 7, 6, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Subtle shimmering scales
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1;
      for (let x = 16; x < 118; x += 12) {
        for (let y = 10; y < 58; y += 12) {
          ctx.beginPath();
          ctx.arc(x, y, 5, -Math.PI * 0.4, Math.PI * 0.4);
          ctx.stroke();
        }
      }
      return this.prepTex(c);
    },

    // Helper: Build an Articulated 3D Swimming Koi Fish (Body + Pectoral Fins + Wagging Forked Tail!)
    createArticulatedKoi: function (variant) {
      const THREE = window.THREE;
      const root = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({
        map: this.createKoiTexture(variant),
        emissive: variant === 1 ? 0x663800 : 0x3b1208,
        emissiveIntensity: 0.35,
        roughness: 0.24,
        metalness: 0.15,
      });
      const finMat = new THREE.MeshStandardMaterial({
        color: variant === 1 ? 0xffe49c : 0xffefe0,
        emissive: variant === 1 ? 0x4d3000 : 0x261a14,
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.82,
        side: THREE.DoubleSide,
        roughness: 0.3,
      });

      // Streamlined Fore-Body (Head + Torso)
      const headBody = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), bodyMat);
      headBody.scale.set(0.75, 0.72, 2.35);
      headBody.position.z = 0.08;
      root.add(headBody);

      // Glossy Dark Eyes
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
      [-0.085, 0.085].forEach((ex) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), eyeMat);
        eye.position.set(ex, 0.04, 0.34);
        root.add(eye);
      });

      // Dorsal Fin Ridge
      const dorsal = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.13), finMat);
      dorsal.rotation.y = Math.PI / 2;
      dorsal.position.set(0, 0.12, -0.02);
      root.add(dorsal);

      // Articulated Left & Right Pectoral Fins
      const finGeo = new THREE.ConeGeometry(0.09, 0.24, 4);
      finGeo.rotateZ(Math.PI / 2);
      const finL = new THREE.Mesh(finGeo, finMat);
      finL.scale.set(1, 0.25, 0.85);
      finL.position.set(-0.14, -0.02, 0.16);
      finL.rotation.y = 0.45;
      root.add(finL);

      const finR = new THREE.Mesh(finGeo, finMat);
      finR.scale.set(1, 0.25, 0.85);
      finR.position.set(0.14, -0.02, 0.16);
      finR.rotation.y = Math.PI - 0.45;
      root.add(finR);

      // Articulated Mid-Tail Segment (S-wave pivot 1)
      const tailMid = new THREE.Group();
      tailMid.position.set(0, 0, -0.22);
      const midMesh = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.34, 8), bodyMat);
      midMesh.rotation.x = -Math.PI / 2;
      midMesh.scale.set(0.78, 1, 0.8);
      midMesh.position.z = -0.15;
      tailMid.add(midMesh);
      root.add(tailMid);

      // Articulated Flowing Forked Caudal Tail Fin (S-wave pivot 2)
      const tailFinPivot = new THREE.Group();
      tailFinPivot.position.set(0, 0, -0.3);
      const lobeTop = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 4), finMat);
      lobeTop.rotation.x = -Math.PI / 2 - 0.32;
      lobeTop.scale.set(0.22, 1, 0.9);
      lobeTop.position.set(0, 0.05, -0.14);
      tailFinPivot.add(lobeTop);

      const lobeBot = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.3, 4), finMat);
      lobeBot.rotation.x = -Math.PI / 2 + 0.32;
      lobeBot.scale.set(0.22, 1, 0.9);
      lobeBot.position.set(0, -0.05, -0.14);
      tailFinPivot.add(lobeBot);
      tailMid.add(tailFinPivot);

      root.userData.parts = { tailMid, tailFinPivot, finL, finR };
      return root;
    },

    // Helper: Build a Flowing GLSL Waterfall Curtain Ribbon (100% GPU-Animated at 144Hz!)
    createWaterfallShaderMat: function () {
      const THREE = window.THREE;
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uColorCore: { value: new THREE.Color(0x52c4d6) },
          uColorFoam: { value: new THREE.Color(0xedfaff) },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uColorCore;
          uniform vec3 uColorFoam;
          varying vec2 vUv;
          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }
          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
              mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
              f.y
            );
          }
          void main() {
            // Fast scrolling vertical silk streaks
            float streak1 = noise(vec2(vUv.x * 14.0, vUv.y * 5.0 + uTime * 3.4));
            float streak2 = noise(vec2(vUv.x * 26.0 + 3.1, vUv.y * 9.0 + uTime * 5.2));
            float streaks = streak1 * 0.62 + streak2 * 0.38;

            // Bright whitewater crest at top spillway & misty fade at bottom drop
            float crestFoam = smoothstep(0.82, 1.0, vUv.y) * 0.85;
            float sideSoft = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
            float bottomFade = smoothstep(0.0, 0.28, vUv.y);

            float foamMask = clamp(smoothstep(0.46, 0.78, streaks) + crestFoam, 0.0, 1.0);
            vec3 col = mix(uColorCore, uColorFoam, foamMask);
            float alpha = sideSoft * bottomFade * (0.48 + foamMask * 0.48);
            gl_FragColor = vec4(col, alpha);
          }
        `,
      });
      this.refs.waterfallMats.push(mat);
      return mat;
    },

    createPlaqueTexture: function (mainText, subText) {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 160;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#290907';
      ctx.fillRect(0, 0, 512, 160);
      ctx.strokeStyle = '#f3c669';
      ctx.lineWidth = 8;
      ctx.strokeRect(8, 8, 496, 144);
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, 476, 124);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(255, 198, 80, 0.7)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#ffe59c';
      ctx.font = 'bold 42px "Noto Serif SC", "Noto Serif", Georgia, serif';
      ctx.fillText(mainText, 256, subText ? 66 : 82);

      if (subText) {
        ctx.shadowBlur = 4;
        ctx.fillStyle = '#f2c76e';
        ctx.font = '600 21px "Be Vietnam Pro", sans-serif';
        ctx.fillText(subText, 256, 118);
      }
      return this.prepTex(c);
    },

    createLatticeTexture: function () {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 84);
      grad.addColorStop(0, '#fff3c4');
      grad.addColorStop(0.65, '#ffba52');
      grad.addColorStop(1, '#c96f20');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);

      ctx.strokeStyle = '#4e120e';
      ctx.lineWidth = 5;
      ctx.strokeRect(3, 3, 122, 122);
      ctx.lineWidth = 3;
      for (let i = 32; i < 128; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 128);
        ctx.moveTo(0, i); ctx.lineTo(128, i); ctx.stroke();
      }
      ctx.strokeRect(20, 20, 88, 88);
      return this.prepTex(c);
    },

    createCustomRingTexture: function (labelText, repeatX) {
      const c = document.createElement('canvas');
      c.width = 2048;
      c.height = 96;
      const ctx = c.getContext('2d');

      // Deep antique bronze band with subtle metallic sheen
      const bg = ctx.createLinearGradient(0, 0, 0, 96);
      bg.addColorStop(0, '#291505');
      bg.addColorStop(0.5, '#3d220a');
      bg.addColorStop(1, '#261304');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 2048, 96);

      // Ornate Double Gold Border Rails
      ctx.strokeStyle = '#ffd97d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 10); ctx.lineTo(2048, 10);
      ctx.moveTo(0, 86); ctx.lineTo(2048, 86);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 217, 125, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 17); ctx.lineTo(2048, 17);
      ctx.moveTo(0, 79); ctx.lineTo(2048, 79);
      ctx.stroke();

      // Crisp Glowing Embossed Text centered across the full 2048px tile
      ctx.fillStyle = '#ffeb9e';
      ctx.shadowColor = 'rgba(255, 198, 76, 0.75)';
      ctx.shadowBlur = 8;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const fullStr = `✦   ${labelText}   ✦`;
      // Auto-fit font size cleanly so zero clipping or stretching occurs
      let fontSize = 44;
      ctx.font = `700 ${fontSize}px "Be Vietnam Pro", "Noto Serif", sans-serif`;
      while (ctx.measureText(fullStr).width > 1920 && fontSize > 26) {
        fontSize -= 2;
        ctx.font = `700 ${fontSize}px "Be Vietnam Pro", "Noto Serif", sans-serif`;
      }
      ctx.fillText(fullStr, 1024, 49);

      return this.prepTex(c, repeatX || 5, 1);
    },

    createRuneRingTexture: function () {
      const c = document.createElement('canvas');
      c.width = 1024;
      c.height = 64;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#331e07';
      ctx.fillRect(0, 0, 1024, 64);
      ctx.strokeStyle = '#ffd67a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 8); ctx.lineTo(1024, 8);
      ctx.moveTo(0, 56); ctx.lineTo(1024, 56);
      ctx.stroke();

      const glyphs = '汉 文 阁 · 河 内 国 家 大 学 · 外 国 语 大 学 · 中 文 系 · 乾 坤 离 坎 · 智 慧 启 明 · ';
      ctx.fillStyle = '#ffdf88';
      ctx.font = 'bold 26px "Noto Serif SC", serif';
      ctx.textBaseline = 'middle';
      let x = 14;
      for (let rep = 0; rep < 2; rep++) {
        for (let i = 0; i < glyphs.length; i++) {
          ctx.fillText(glyphs[i], x, 33);
          x += 22;
        }
      }
      return this.prepTex(c, 3, 1);
    },

    /* ======================================================================
       ARCHITECTURAL ROOFS (Sweeping Concave Eaves + Exact Curve-Hugging Ribs)
       ====================================================================== */
    createPalaceRoof: function (width, depth, height, roofMat, goldMat, woodMat) {
      const THREE = window.THREE;
      const group = new THREE.Group();

      const hw = width / 2;
      const hd = depth / 2;
      const ridgeHW = Math.max(0.6, hw * 0.46);
      const layers = 9;
      const positions = [];
      const uvs = [];
      const indices = [];
      const cornerCoordsByLayer = [[], [], [], []];

      for (let l = 0; l <= layers; l++) {
        const t = l / layers;
        const yBase = height * Math.pow(t, 1.55);
        const eaveLift = t < 0.25 ? Math.pow((0.25 - t) / 0.25, 2) * (height * 0.16) : 0;
        const curW = hw + (ridgeHW - hw) * t;
        const curD = hd * (1 - t) + 0.12 * t;
        const cornerFlare = Math.pow(1 - t, 3.0) * (height * 0.24);
        const y = yBase + eaveLift + cornerFlare;

        const ring = [
          [-curW, y, curD],
          [curW, y, curD],
          [curW, y, -curD],
          [-curW, y, -curD],
        ];
        ring.forEach((pt, ci) => {
          cornerCoordsByLayer[ci].push(new THREE.Vector3(pt[0], pt[1] + 0.05, pt[2]));
          positions.push(pt[0], pt[1], pt[2]);
          uvs.push(ci * 0.5, 1 - t); // Bottom edge aligns with Golden Drip-Tile border!
        });
      }

      for (let l = 0; l < layers; l++) {
        const rowA = l * 4;
        const rowB = (l + 1) * 4;
        for (let s = 0; s < 4; s++) {
          const nextS = (s + 1) % 4;
          indices.push(rowA + s, rowA + nextS, rowB + nextS, rowA + s, rowB + nextS, rowB + s);
        }
      }
      const topRow = layers * 4;
      indices.push(topRow + 0, topRow + 1, topRow + 2, topRow + 0, topRow + 2, topRow + 3);

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();

      const roofMesh = new THREE.Mesh(geo, roofMat);
      roofMesh.castShadow = true;
      roofMesh.receiveShadow = true;
      group.add(roofMesh);

      const soffit = new THREE.Mesh(new THREE.BoxGeometry(width * 0.74, 0.28, depth * 0.72), woodMat);
      soffit.position.y = 0.02;
      group.add(soffit);

      const mainRidge = new THREE.Mesh(new THREE.BoxGeometry(ridgeHW * 2 + 0.35, 0.34, 0.32), goldMat);
      mainRidge.position.y = height + 0.14;
      group.add(mainRidge);

      [-ridgeHW - 0.05, ridgeHW + 0.05].forEach((rx) => {
        const finial = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.72, 0.28), goldMat);
        finial.position.set(rx, height + 0.48, 0);
        finial.rotation.z = rx < 0 ? 0.22 : -0.22;
        group.add(finial);
      });

      for (let i = 0; i < 4; i++) {
        const curve = new THREE.CatmullRomCurve3(cornerCoordsByLayer[i]);
        group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.09, 6, false), goldMat));
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), goldMat);
        tip.position.copy(cornerCoordsByLayer[i][0]);
        group.add(tip);
      }

      return group;
    },

    createPagodaRoof: function (radiusBottom, height, sides, roofMat, goldMat, woodMat) {
      const THREE = window.THREE;
      const group = new THREE.Group();

      const pts = [];
      const steps = 10;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const r = Math.max(0.06, radiusBottom * (1 - t));
        const ySlope = height * Math.pow(t, 1.55);
        const eaveCurl = t < 0.28 ? Math.pow((0.28 - t) / 0.28, 2) * (height * 0.26) : 0;
        pts.push(new THREE.Vector2(r, ySlope + eaveCurl));
      }

      const geo = new THREE.LatheGeometry(pts, sides);
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, roofMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);

      const underRing = new THREE.Mesh(
        new THREE.CylinderGeometry(radiusBottom * 0.66, radiusBottom * 0.7, 0.18, sides),
        woodMat
      );
      underRing.position.y = -0.04;
      group.add(underRing);

      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        const ribPts = pts.map((p) => new THREE.Vector3(Math.sin(a) * p.x, p.y + 0.04, Math.cos(a) * p.x));
        const curve = new THREE.CatmullRomCurve3(ribPts);
        group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.055, 5, false), goldMat));
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 7), goldMat);
        bead.position.copy(ribPts[0]);
        group.add(bead);
      }

      return group;
    },

    initThree: function () {
      const THREE = window.THREE;
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.shadowMap.autoUpdate = false;
      this.renderer.shadowMap.needsUpdate = true;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.08;
      this.maxAniso = Math.min(this.renderer.capabilities.getMaxAnisotropy(), 4);
      this._projVec = new THREE.Vector3();

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0x0b1224, 0.008);

      this.camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.5, 420);

      this.refs.ambientLight = new THREE.AmbientLight(0xd9c7a8, 0.42);
      this.scene.add(this.refs.ambientLight);

      this.refs.hemiLight = new THREE.HemisphereLight(0xa3c2ff, 0x3b2216, 0.6);
      this.scene.add(this.refs.hemiLight);

      this.refs.dirLight = new THREE.DirectionalLight(0xffe1b0, 1.55);
      this.refs.dirLight.position.set(20, 38, -24);
      this.refs.dirLight.castShadow = true;
      this.refs.dirLight.shadow.mapSize.width = 1024;
      this.refs.dirLight.shadow.mapSize.height = 1024;
      const d = 34;
      this.refs.dirLight.shadow.camera.left = -d;
      this.refs.dirLight.shadow.camera.right = d;
      this.refs.dirLight.shadow.camera.top = d;
      this.refs.dirLight.shadow.camera.bottom = -d;
      this.scene.add(this.refs.dirLight);

      this.refs.rimLight = new THREE.DirectionalLight(0xffb866, 0.72);
      this.refs.rimLight.position.set(-22, 16, 30);
      this.scene.add(this.refs.rimLight);

      window.addEventListener('resize', () => {
        if (!this.renderer || !this.camera) return;
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
      });
    },

    createMaterials: function () {
      const THREE = window.THREE;
      const wallTex = this.createPalaceWallTextures();
      const darkRoofTex = this.createRoofTileTextures('#1c2532', 'rgba(170,198,230,0.16)');
      const jadeRoofTex = this.createRoofTileTextures('#145044', 'rgba(130,245,212,0.18)');
      const marbleTex = this.createCarvedMarbleTextures();
      const colTex = this.createLacquerColumnTextures();
      const courtTex = this.createCourtyardTextures();
      const cliffTex = this.createCliffRockTextures();
      const barkTex = this.createBarkTextures();
      const bambooCulmTex = this.createBambooCulmTextures();
      const bambooLeafTex = this.createBambooLeafTexture();
      const peachBlossomTex = this.createPeachBlossomTexture();
      const lotusLeafTex = this.createLotusLeafTexture();
      const latticeTex = this.createLatticeTexture();
      const runeTex = this.createRuneRingTexture();
      const doorTex = this.createPalaceDoorTexture();

      return {
        lacquerRed: new THREE.MeshStandardMaterial({
          map: colTex.map,
          bumpMap: colTex.bumpMap,
          bumpScale: 0.035,
          roughness: 0.34,
          metalness: 0.16,
        }),
        solidRed: new THREE.MeshStandardMaterial({
          color: 0x9b1b15,
          roughness: 0.38,
          metalness: 0.14,
        }),
        deepWood: new THREE.MeshStandardMaterial({
          color: 0x451710,
          roughness: 0.58,
          metalness: 0.12,
        }),
        imperialRoof: new THREE.MeshStandardMaterial({
          map: darkRoofTex.map,
          bumpMap: darkRoofTex.bumpMap,
          bumpScale: 0.08,
          roughness: 0.36,
          metalness: 0.36,
          side: THREE.DoubleSide,
        }),
        jadeRoof: new THREE.MeshStandardMaterial({
          map: jadeRoofTex.map,
          bumpMap: jadeRoofTex.bumpMap,
          bumpScale: 0.08,
          roughness: 0.32,
          metalness: 0.34,
          side: THREE.DoubleSide,
        }),
        gold: new THREE.MeshStandardMaterial({
          color: 0xebb952,
          roughness: 0.25,
          metalness: 0.86,
          emissive: 0x4a2f06,
          emissiveIntensity: 0.32,
        }),
        runeGold: new THREE.MeshStandardMaterial({
          map: runeTex,
          emissiveMap: runeTex,
          emissive: 0xffc65c,
          emissiveIntensity: 0.78,
          roughness: 0.28,
          metalness: 0.82,
          side: THREE.DoubleSide,
        }),
        marble: new THREE.MeshStandardMaterial({
          map: marbleTex.map,
          bumpMap: marbleTex.bumpMap,
          bumpScale: 0.055,
          roughness: 0.64,
          metalness: 0.06,
        }),
        marblePlain: new THREE.MeshStandardMaterial({
          color: 0xe9e0cd,
          roughness: 0.66,
          metalness: 0.05,
        }),
        courtyardFloor: new THREE.MeshStandardMaterial({
          map: courtTex.map,
          bumpMap: courtTex.bumpMap,
          bumpScale: 0.05,
          roughness: 0.76,
          metalness: 0.1,
        }),
        cliffRock: new THREE.MeshStandardMaterial({
          map: cliffTex.map,
          bumpMap: cliffTex.bumpMap,
          bumpScale: 0.14,
          roughness: 0.9,
          metalness: 0.05,
          flatShading: true,
        }),
        jadeCrystal: new THREE.MeshStandardMaterial({
          color: 0x45ebc6,
          emissive: 0x1bb898,
          emissiveIntensity: 1.0,
          roughness: 0.18,
          metalness: 0.45,
        }),
        palaceWall: new THREE.MeshStandardMaterial({
          map: wallTex.map,
          bumpMap: wallTex.bumpMap,
          bumpScale: 0.06,
          roughness: 0.72,
          metalness: 0.04,
        }),
        palaceDoor: new THREE.MeshStandardMaterial({
          map: doorTex,
          emissiveMap: doorTex,
          emissive: 0xffb347,
          emissiveIntensity: 0.35,
          roughness: 0.35,
          metalness: 0.22,
        }),
        latticeWindow: new THREE.MeshStandardMaterial({
          map: latticeTex,
          emissiveMap: latticeTex,
          emissive: 0xffb347,
          emissiveIntensity: 1.15,
          roughness: 0.3,
        }),
        lanternMat: new THREE.MeshStandardMaterial({
          color: 0xff5226,
          emissive: 0xff4b1a,
          emissiveIntensity: 1.65,
          roughness: 0.32,
        }),
        bark: new THREE.MeshStandardMaterial({
          map: barkTex.map,
          bumpMap: barkTex.bumpMap,
          bumpScale: 0.12,
          roughness: 0.88,
          metalness: 0.03,
        }),
        bamboo: new THREE.MeshStandardMaterial({
          map: bambooCulmTex.map,
          bumpMap: bambooCulmTex.bumpMap,
          bumpScale: 0.08,
          roughness: 0.44,
          metalness: 0.08,
        }),
        bambooLeaf: new THREE.MeshStandardMaterial({
          map: bambooLeafTex,
          alphaTest: 0.42,
          side: THREE.DoubleSide,
          roughness: 0.62,
          metalness: 0.04,
        }),
        peachBlossom: new THREE.MeshStandardMaterial({
          map: peachBlossomTex,
          alphaTest: 0.38,
          side: THREE.DoubleSide,
          emissive: 0x5c192d,
          emissiveIntensity: 0.16,
          roughness: 0.65,
        }),
        lotusPink: new THREE.MeshStandardMaterial({
          color: 0xf786a8,
          emissive: 0x5c1830,
          emissiveIntensity: 0.28,
          roughness: 0.52,
        }),
        lilyPad: new THREE.MeshStandardMaterial({
          map: lotusLeafTex,
          alphaTest: 0.4,
          side: THREE.DoubleSide,
          roughness: 0.58,
        }),
        koiGold: new THREE.MeshStandardMaterial({
          color: 0xff7020,
          emissive: 0xe64d10,
          emissiveIntensity: 0.55,
          roughness: 0.3,
        }),
      };
    },

    buildWorld: function () {
      const THREE = window.THREE;
      const mat = this.createMaterials();

      const skyGeo = new THREE.SphereGeometry(260, 36, 24);
      const skyMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        uniforms: {
          topColor: { value: new THREE.Color(0x060b1a) },
          midColor: { value: new THREE.Color(0x162447) },
          horizonColor: { value: new THREE.Color(0x4a2f40) },
          bottomColor: { value: new THREE.Color(0x0d1324) },
        },
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 topColor;
          uniform vec3 midColor;
          uniform vec3 horizonColor;
          uniform vec3 bottomColor;
          varying vec3 vWorldPos;
          void main() {
            float h = normalize(vWorldPos).y;
            vec3 col;
            if (h > 0.12) col = mix(midColor, topColor, smoothstep(0.12, 0.78, h));
            else if (h > -0.05) col = mix(horizonColor, midColor, smoothstep(-0.05, 0.12, h));
            else col = mix(horizonColor, bottomColor, smoothstep(-0.05, -0.5, h));
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      });
      this.refs.skyDome = new THREE.Mesh(skyGeo, skyMat);
      this.scene.add(this.refs.skyDome);

      this.mats = mat;
      this.buildingGroups = {};

      this.buildCelestialSunMoon();
      this.buildDistantMountains();
      this.buildFloatingIsland(mat);
      this.buildPaifangGate(mat, 0, 0.2, 15.2);
      this.buildingGroups.mainHall = this.buildMainHall(mat, 0, 0.2, -1.5);
      this.buildingGroups.library = this.buildPagodaTower(mat, -14.2, 0.2, -2.5, 6, mat.imperialRoof, true);
      this.buildingGroups.showcase = this.buildPagodaTower(mat, 14.2, 0.2, -2.5, 5, mat.jadeRoof, false);
      this.buildLevitatingJadeCore(mat, 14.2, 14.5, -2.5);
      this.buildingGroups.reflection = this.buildCurvedPavilion(mat, -9.8, 0.2, 10.6);
      this.buildingGroups.contact = this.buildCurvedPavilion(mat, 9.8, 0.2, 10.6);
      this.buildIncenseCenser(mat, 0, 0.35, 3.8);
      this.buildNatureAccents(mat);
      this.buildArmillaryRings(mat);
      this.buildAnimatedAtmosphere();
      this.createHotspotDOM();

      // Group all non-light exterior objects into exteriorGroup for instant 144Hz indoor/outdoor swap
      this.exteriorGroup = new THREE.Group();
      const toMove = this.scene.children.filter((obj) => !obj.isLight);
      toMove.forEach((obj) => this.exteriorGroup.add(obj));
      this.scene.add(this.exteriorGroup);

      // Build 3D Interior Exhibition Hall & Raycaster if interior3d.js is loaded
      if (typeof this.initInteriorModule === 'function') {
        this.initInteriorModule(mat);
      }

      // Bake shadow map once after all static architecture is placed!
      this.renderer.shadowMap.needsUpdate = true;
    },

    buildCelestialSunMoon: function () {
      const THREE = window.THREE;
      const g = new THREE.Group();
      g.position.set(0, 26, -104);
      this.refs.celestialGroup = g;

      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(15.5, 48),
        new THREE.MeshBasicMaterial({ color: 0xfff0c8, fog: false })
      );
      g.add(disc);
      this.refs.celestialBody = disc;

      const haloTex = this.createGlowTexture(
        'rgba(255,244,210,0.85)',
        'rgba(255,188,88,0.34)',
        'rgba(255,130,50,0.04)'
      );
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: haloTex,
          color: 0xffd584,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        })
      );
      halo.scale.set(82, 82, 1);
      g.add(halo);
      this.refs.celestialHalo = halo;

      const rayRing = new THREE.Mesh(
        new THREE.RingGeometry(18.5, 19.2, 64),
        new THREE.MeshBasicMaterial({
          color: 0xffd98a,
          transparent: true,
          opacity: 0.24,
          side: THREE.DoubleSide,
          fog: false,
        })
      );
      g.add(rayRing);
      this.refs.celestialRays = rayRing;
      this.scene.add(g);
    },

    // Dual-Layer Organic Guilin / Shan-Shui Karst Mountain Horizon + Floating Satellite Jade Islets + Soaring Cranes!
    buildDistantMountains: function () {
      const THREE = window.THREE;
      const group = new THREE.Group();

      // Custom height-mist ShaderMaterial so mountain bases dissolve seamlessly into the horizon clouds!
      const mtMat = new THREE.MeshStandardMaterial({
        color: 0x1b2b44,
        roughness: 0.96,
        metalness: 0.02,
        flatShading: true,
      });
      const farMtMat = new THREE.MeshStandardMaterial({
        color: 0x263a57,
        roughness: 1.0,
        metalness: 0.0,
        flatShading: true,
        transparent: true,
        opacity: 0.78,
      });

      // Helper to sculpt organic ridged Shan-Shui Karst Peaks (Quế Lâm / Tràng An style)
      const makeKarstPeak = (r, h, seed) => {
        const geo = new THREE.ConeGeometry(r, h, 9, 5);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const y = pos.getY(i);
          const z = pos.getZ(i);
          const ang = Math.atan2(z, x);
          const normY = (y + h * 0.5) / h; // 0 bottom -> 1 peak
          const ridge = 1 + Math.sin(ang * 3 + seed) * 0.22 + Math.cos(ang * 5 - seed * 1.7) * 0.12;
          const bulge = 1 + Math.sin(normY * Math.PI) * 0.16;
          pos.setXYZ(i, x * ridge * bulge, y, z * ridge * bulge);
        }
        geo.computeVertexNormals();
        return geo;
      };

      // Inner Ring: 24 Dramatic Sculpted Karst Peaks
      for (let i = 0; i < 24; i++) {
        const angle = (i / 24) * Math.PI * 2;
        const dist = 104 + (i % 3) * 14;
        const h = 30 + ((i * 19) % 38);
        const r = 13 + ((i * 7) % 12);
        const peak = new THREE.Mesh(makeKarstPeak(r, h, i * 1.3), mtMat);
        peak.position.set(Math.cos(angle) * dist, -22 + h * 0.46, Math.sin(angle) * dist);
        peak.rotation.y = i * 0.75;
        group.add(peak);
      }

      // Outer Ring: 20 Distant Ethereal Mountain Silhouettes
      for (let i = 0; i < 20; i++) {
        const angle = (i / 20) * Math.PI * 2 + 0.16;
        const dist = 152 + (i % 3) * 18;
        const h = 44 + ((i * 23) % 42);
        const r = 22 + ((i * 11) % 16);
        const peak = new THREE.Mesh(makeKarstPeak(r, h, i * 2.1 + 5), farMtMat);
        peak.position.set(Math.cos(angle) * dist, -24 + h * 0.44, Math.sin(angle) * dist);
        peak.rotation.y = i * 1.1;
        group.add(peak);
      }

      this.refs.mountains = group;
      this.refs.farMtMat = farMtMat;
      this.scene.add(group);

      // 4 FLOATING SATELLITE JADE ISLETS (Đảo bay ngoại cảnh có thông bonsai, đèn đá & thác nước mảnh!)
      const isletSpecs = [
        { x: -42, y: 4.5, z: -26, s: 1.15 },
        { x: 44, y: 6.5, z: -24, s: 1.05 },
        { x: -38, y: -1.5, z: 24, s: 0.9 },
        { x: 39, y: 1.5, z: 22, s: 0.95 },
      ];
      const wfMat = this.createWaterfallShaderMat();

      isletSpecs.forEach((sp, idx) => {
        const ig = new THREE.Group();
        ig.position.set(sp.x, sp.y, sp.z);
        ig.scale.setScalar(sp.s);

        // Craggy floating rock + mossy emerald cap
        const rock = new THREE.Mesh(new THREE.ConeGeometry(5.6, 10.5, 7), this.mats.cliffRock);
        rock.rotation.x = Math.PI;
        rock.position.y = -5.2;
        ig.add(rock);

        const cap = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 5.2, 0.9, 8), this.mats.bamboo);
        cap.position.y = 0.25;
        ig.add(cap);

        // Stylized Twisted Pine Bonsai Tree on the Islet
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 3.4, 6), this.mats.bark);
        trunk.position.set(0.4, 2.1, 0);
        trunk.rotation.z = -0.25;
        ig.add(trunk);

        [
          [1.2, 3.8, 0.2, 2.2, 0.85],
          [-0.6, 3.2, -0.4, 1.7, 0.72],
          [0.5, 4.7, -0.1, 1.5, 0.68],
        ].forEach(([px, py, pz, pr, ph]) => {
          const pad = new THREE.Mesh(new THREE.CylinderGeometry(pr * 0.7, pr, ph, 7), this.mats.bamboo);
          pad.position.set(px, py, pz);
          ig.add(pad);
        });

        // Tiny Glowing Stone Lantern on Islet
        const lanStand = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 1.1, 6), this.mats.marblePlain);
        lanStand.position.set(-2.2, 1.1, 1.4);
        ig.add(lanStand);
        const lanGlow = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), this.mats.lanternMat);
        lanGlow.position.set(-2.2, 1.85, 1.4);
        ig.add(lanGlow);

        // Slender Silk-Thread Waterfall Ribbon cascading off the Islet!
        const silkFall = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 14.5, 1, 6), wfMat);
        silkFall.position.set(sp.x < 0 ? 4.4 : -4.4, -7.2, 1.2);
        silkFall.rotation.y = sp.x < 0 ? Math.PI / 2 : -Math.PI / 2;
        ig.add(silkFall);

        ig.userData = { baseY: sp.y, phase: idx * 1.65 };
        this.scene.add(ig);
        this.refs.floatingIslets.push(ig);
      });

      // 6 ANIMATED SOARING WHITE IMMORTAL CRANES (Đàn Hạc Trắng vỗ cánh bay lượn quanh Tiên Sơn!)
      const craneWhite = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x3b3528,
        emissiveIntensity: 0.35,
        roughness: 0.4,
      });
      const craneTip = new THREE.MeshBasicMaterial({ color: 0x1a1e28 });
      const craneCrown = new THREE.MeshBasicMaterial({ color: 0xd92b24 });

      for (let i = 0; i < 6; i++) {
        const crane = new THREE.Group();
        const body = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.15, 6), craneWhite);
        body.rotation.x = Math.PI / 2;
        crane.add(body);

        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.72, 5), craneWhite);
        neck.rotation.x = Math.PI / 2 - 0.18;
        neck.position.set(0, 0.08, 0.72);
        crane.add(neck);

        const head = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), craneCrown);
        head.position.set(0, 0.15, 1.08);
        crane.add(head);

        // Articulated Left & Right Flapping Wings
        const makeWing = (side) => {
          const piv = new THREE.Group();
          piv.position.set(side * 0.12, 0.05, 0.1);
          const inner = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.42), craneWhite);
          inner.position.set(side * 0.48, 0, 0);
          piv.add(inner);
          const outer = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.035, 0.32), craneTip);
          outer.position.set(side * 1.18, -0.02, -0.05);
          piv.add(outer);
          return piv;
        };
        const wingL = makeWing(-1);
        const wingR = makeWing(1);
        crane.add(wingL, wingR);

        crane.scale.setScalar(0.95 + (i % 3) * 0.18);
        crane.userData = {
          radius: 26 + (i % 3) * 8.5,
          height: 15.5 + (i % 4) * 3.8,
          speed: 0.22 + (i % 3) * 0.04,
          phase: i * 1.05,
          wingL,
          wingR,
        };
        this.scene.add(crane);
        this.refs.cranes.push(crane);
      }
    },

    buildFloatingIsland: function (mat) {
      const THREE = window.THREE;
      const island = new THREE.Group();

      // Carved Marble Rim + Flagstone Courtyard
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(21.4, 19.6, 2.0, 16), mat.marble);
      rim.position.y = -1.0;
      rim.receiveShadow = true;
      island.add(rim);

      const floor = new THREE.Mesh(new THREE.CylinderGeometry(20.6, 20.6, 0.24, 16), mat.courtyardFloor);
      floor.position.y = 0.08;
      floor.receiveShadow = true;
      island.add(floor);

      // Ceremonial Imperial Stone Walkway (Đan Bệ runner connecting Gate -> Bridge -> Main Hall)
      const walkway = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 22.0), mat.marble);
      walkway.position.set(0, 0.22, 6.5);
      walkway.receiveShadow = true;
      island.add(walkway);

      // Sculpted Striated Floating Cliff Mountain
      const mainCliff = new THREE.Mesh(new THREE.ConeGeometry(19.4, 19.5, 11), mat.cliffRock);
      mainCliff.rotation.x = Math.PI;
      mainCliff.position.y = -11.4;
      island.add(mainCliff);

      [
        [-12, -8, 8, 5.2, 11],
        [12, -9, 7, 4.8, 12],
        [-13, -7, -9, 5.6, 13],
        [13, -8, -8, 5.1, 11],
      ].forEach(([x, y, z, r, h]) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), mat.cliffRock);
        cone.rotation.x = Math.PI;
        cone.position.set(x, y, z);
        island.add(cone);
      });

      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(2.4, 0), mat.jadeCrystal);
      crystal.scale.set(0.7, 1.9, 0.7);
      crystal.position.set(0, -21.2, 0);
      island.add(crystal);

      // ================================================================
      // UPGRADED LOTUS POND: SUBMERGED PEBBLE BED + ANIMATED GLSL WATER SHADER
      // ================================================================
      const pondBed = new THREE.Mesh(
        new THREE.PlaneGeometry(17.4, 7.0),
        new THREE.MeshStandardMaterial({ color: 0x0b2c30, roughness: 0.95 })
      );
      pondBed.rotation.x = -Math.PI / 2;
      pondBed.position.set(0, 0.14, 8.6);
      island.add(pondBed);

      // Instanced Smooth River Pebbles visible through translucent jade pond water (1 draw call!)
      const pebbleCount = 46;
      const pebGeo = new THREE.DodecahedronGeometry(0.28, 1);
      const pebInst = new THREE.InstancedMesh(pebGeo, mat.cliffRock, pebbleCount);
      const pebDummy = new THREE.Object3D();
      for (let i = 0; i < pebbleCount; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        pebDummy.position.set(
          side * (2.3 + ((i * 37) % 60) * 0.1),
          0.16,
          5.6 + ((i * 53) % 58) * 0.1
        );
        pebDummy.scale.set(0.8 + (i % 4) * 0.3, 0.32, 0.7 + ((i + 1) % 3) * 0.28);
        pebDummy.rotation.y = i * 0.9;
        pebDummy.updateMatrix();
        pebInst.setMatrixAt(i, pebDummy.matrix);
      }
      pebInst.instanceMatrix.needsUpdate = true;
      island.add(pebInst);

      // Custom 144Hz GPU GLSL Animated Shimmering Jade-Water Shader
      const waterGeo = new THREE.PlaneGeometry(17.4, 6.9, 32, 16);
      waterGeo.rotateX(-Math.PI / 2);
      const waterUniforms = {
        uTime: { value: 0 },
        uDeepColor: { value: new THREE.Color(0x0b3c46) },
        uShallowColor: { value: new THREE.Color(0x1f878a) },
        uGlintColor: { value: new THREE.Color(0xffdfa0) },
      };
      this.refs.waterUniforms = waterUniforms;

      const waterMat = new THREE.ShaderMaterial({
        transparent: true,
        uniforms: waterUniforms,
        vertexShader: `
          uniform float uTime;
          varying vec2 vUv;
          varying float vWave;
          void main() {
            vUv = uv;
            vec3 p = position;
            float w = sin(p.x * 1.45 + uTime * 1.8) * 0.022
                    + cos(p.z * 2.1 - uTime * 1.5) * 0.018
                    + sin((p.x + p.z) * 2.6 + uTime * 2.4) * 0.012;
            p.y += w;
            vWave = w;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uDeepColor;
          uniform vec3 uShallowColor;
          uniform vec3 uGlintColor;
          varying vec2 vUv;
          varying float vWave;

          void main() {
            // Distance from pond banks for natural shallow-to-deep jade gradient
            float edgeX = min(vUv.x, 1.0 - vUv.x);
            float edgeY = min(vUv.y, 1.0 - vUv.y);
            float shore = 1.0 - smoothstep(0.0, 0.22, min(edgeX, edgeY));

            // Animated caustic shimmer lattice
            float c1 = sin(vUv.x * 38.0 + uTime * 1.7 + sin(vUv.y * 16.0 - uTime));
            float c2 = cos(vUv.y * 28.0 - uTime * 1.4 + cos(vUv.x * 20.0 + uTime * 0.9));
            float caustics = smoothstep(0.55, 0.98, (c1 * c2) * 0.5 + 0.5);

            // Specular sparkle glints on wave crests
            float sparkle = smoothstep(0.032, 0.05, vWave) * 0.55;

            vec3 col = mix(uDeepColor, uShallowColor, shore * 0.65 + caustics * 0.35);
            col += uGlintColor * (caustics * 0.22 + sparkle * 0.55 + shore * 0.1);
            float alpha = mix(0.84, 0.66, shore * 0.5);
            gl_FragColor = vec4(col, alpha);
          }
        `,
      });
      this.refs.water = new THREE.Mesh(waterGeo, waterMat);
      this.refs.water.position.set(0, 0.28, 8.6);
      island.add(this.refs.water);

      // Subtle Expanding Concentric Surface Ripple Rings around the Koi Pond
      const rippleMatBase = new THREE.MeshBasicMaterial({
        color: 0xdffbff,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      [[-5.2, 8.2], [-4.0, 9.6], [5.1, 8.4], [6.2, 9.4], [4.2, 7.2]].forEach(([rx, rz], idx) => {
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.24, 24), rippleMatBase.clone());
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(rx, 0.31, rz);
        ring.userData = { progress: idx * 0.2 };
        island.add(ring);
        this.refs.ripples.push(ring);
      });

      // Carved Marble Pond Coping Walls
      const borderFront = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.46, 0.48), mat.marble);
      borderFront.position.set(0, 0.32, 12.05);
      island.add(borderFront);
      const borderBack = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.46, 0.48), mat.marble);
      borderBack.position.set(0, 0.32, 5.15);
      island.add(borderBack);

      // Arched Carved Stone Bridge
      const bridgeGroup = new THREE.Group();
      for (let i = -4; i <= 4; i++) {
        const t = i / 4;
        const archY = Math.cos(t * Math.PI * 0.5) * 0.85;
        const plank = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.34, 0.92), mat.marblePlain);
        plank.position.set(0, 0.32 + archY, 8.6 + i * 0.88);
        bridgeGroup.add(plank);
        if (i % 2 === 0) {
          [-1.8, 1.8].forEach((bx) => {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.08, 0.26), mat.marblePlain);
            post.position.set(bx, 0.92 + archY, 8.6 + i * 0.88);
            bridgeGroup.add(post);
            const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), mat.gold);
            cap.position.set(bx, 1.52 + archY, 8.6 + i * 0.88);
            bridgeGroup.add(cap);
          });
        }
      }
      island.add(bridgeGroup);

      // Veined Lotus Pads & Multi-Petal Layered Lotus Blooms
      [
        [-5.2, 7.6], [-3.8, 9.8], [-6.8, 9.4], [-4.4, 6.8],
        [4.8, 7.8], [6.4, 9.5], [3.9, 10.2], [5.8, 6.9],
      ].forEach(([lx, lz], idx) => {
        const lg = new THREE.Group();
        lg.position.set(lx, 0.29, lz);
        const pad = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), mat.lilyPad);
        pad.rotation.x = -Math.PI / 2;
        pad.rotation.z = idx * 1.3;
        lg.add(pad);
        if (idx % 2 === 0) {
          // Layered lotus flower petals around golden stamen core
          for (let p = 0; p < 6; p++) {
            const pa = (p / 6) * Math.PI * 2;
            const petal = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 4), mat.lotusPink);
            petal.position.set(Math.cos(pa) * 0.14, 0.13, Math.sin(pa) * 0.14);
            petal.rotation.z = -Math.cos(pa) * 0.62;
            petal.rotation.x = Math.sin(pa) * 0.62;
            lg.add(petal);
          }
          const core = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), mat.gold);
          core.position.y = 0.14;
          lg.add(core);
        }
        lg.userData = { phase: idx * 1.1 };
        island.add(lg);
        this.refs.lotuses.push(lg);
      });

      // 10 ARTICULATED SWIMMING KOI FISH (Kohaku Red-White, Golden Yamabuki & Calico Sanke!)
      for (let i = 0; i < 10; i++) {
        const koi = this.createArticulatedKoi(i % 3);
        const side = i < 5 ? -1 : 1;
        koi.scale.setScalar(0.82 + (i % 3) * 0.18);
        koi.userData = {
          parts: koi.userData.parts,
          cx: side * (5.2 + ((i % 3) - 1) * 0.7),
          cz: 8.6 + ((i % 2) - 0.5) * 0.6,
          rx: 2.0 + (i % 3) * 0.65,
          rz: 1.55 + (i % 2) * 0.65,
          speed: 0.42 + (i % 4) * 0.11,
          phase: i * 1.25,
          swimFreq: 6.5 + (i % 3) * 1.4,
        };
        koi.position.y = 0.22;
        island.add(koi);
        this.refs.koiList.push(koi);
      }

      // 144Hz INSTANCED Perimeter Carved Balustrades (32 Posts + 32 Rail Slabs + 32 Gold Finials in 3 Draw Calls!)
      const segs = 32;
      const postInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.36, 1.32, 0.36), mat.marblePlain, segs);
      const finialInst = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.16, 0), mat.gold, segs);
      const panelInst = new THREE.InstancedMesh(new THREE.BoxGeometry(3.85, 0.78, 0.16), mat.marble, segs);
      const dummy = new THREE.Object3D();

      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const aNext = ((i + 1) / segs) * Math.PI * 2;
        const aMid = (a + aNext) * 0.5;
        const rEdge = 20.4;

        // Post
        dummy.position.set(Math.cos(a) * rEdge, 0.78, Math.sin(a) * rEdge);
        dummy.rotation.set(0, -a, 0);
        dummy.updateMatrix();
        postInst.setMatrixAt(i, dummy.matrix);

        // Gold Finial
        dummy.position.set(Math.cos(a) * rEdge, 1.56, Math.sin(a) * rEdge);
        dummy.updateMatrix();
        finialInst.setMatrixAt(i, dummy.matrix);

        // Carved Rail Panel (skip front gate opening!)
        const mx = Math.cos(aMid) * rEdge;
        const mz = Math.sin(aMid) * rEdge;
        if (mz > 17.5 && Math.abs(mx) < 4.5) {
          dummy.scale.set(0, 0, 0);
        } else {
          dummy.scale.set(1, 1, 1);
        }
        dummy.position.set(mx, 0.65, mz);
        dummy.rotation.set(0, -aMid + Math.PI / 2, 0);
        dummy.updateMatrix();
        panelInst.setMatrixAt(i, dummy.matrix);
        dummy.scale.set(1, 1, 1);
      }
      postInst.instanceMatrix.needsUpdate = true;
      finialInst.instanceMatrix.needsUpdate = true;
      panelInst.instanceMatrix.needsUpdate = true;
      island.add(postInst, finialInst, panelInst);

      // ================================================================
      // UPGRADED FLOWING WATER CHANNELS + GLSL SILK WATERFALL CURTAINS + SPRAY
      // ================================================================
      const wfShaderMat = this.createWaterfallShaderMat();
      [-1, 1].forEach((side) => {
        // Carved Marble Spillway Channel carrying pond water cleanly to cliff lip
        const channel = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.26, 2.3), mat.marble);
        channel.position.set(side * 14.3, 0.12, 8.6);
        island.add(channel);

        // Glowing Flowing Stream Ribbon inside the Spillway Channel
        const stream = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 1.75), wfShaderMat);
        stream.rotation.x = -Math.PI / 2;
        stream.rotation.z = side === 1 ? -Math.PI / 2 : Math.PI / 2;
        stream.position.set(side * 14.3, 0.27, 8.6);
        island.add(stream);

        // Curved Arching Waterfall Curtain pouring smoothly over the cliff lip!
        const fallGeo = new THREE.PlaneGeometry(2.6, 22.0, 4, 16);
        const fPos = fallGeo.attributes.position;
        for (let i = 0; i < fPos.count; i++) {
          const fy = fPos.getY(i); // +11 (top) -> -11 (bottom)
          const tDown = (11.0 - fy) / 22.0; // 0 top -> 1 bottom
          // Graceful parabolic outward water arc!
          const arcOut = Math.sin(Math.min(tDown * 3.2, Math.PI * 0.5)) * 1.65;
          fPos.setZ(i, arcOut);
        }
        fallGeo.computeVertexNormals();
        const curtain = new THREE.Mesh(fallGeo, wfShaderMat);
        curtain.position.set(side * 19.9, -10.8, 8.6);
        curtain.rotation.y = side === 1 ? Math.PI / 2 : -Math.PI / 2;
        island.add(curtain);

        // Foaming Crest Cushion Sprite at the Cliff Lip
        const foamLip = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: this.createGlowTexture('rgba(255,255,255,0.95)', 'rgba(180,242,255,0.55)', 'rgba(120,210,240,0)'),
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        foamLip.scale.set(4.2, 2.4, 1);
        foamLip.position.set(side * 20.4, 0.1, 8.6);
        island.add(foamLip);
      });

      // Rising Mist & Spray Droplets around both waterfalls
      const wfCount = 190;
      const wfPos = new Float32Array(wfCount * 3);
      for (let i = 0; i < wfCount; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const y = -Math.random() * 20;
        const x = side * (20.4 + Math.random() * 1.8);
        const z = 8.6 + (Math.random() - 0.5) * 2.8;
        wfPos[i * 3] = x;
        wfPos[i * 3 + 1] = y;
        wfPos[i * 3 + 2] = z;
        this.refs.waterfallData.push({ side, baseZ: z, speed: 6.5 + Math.random() * 4.5 });
      }
      const wfGeo = new THREE.BufferGeometry();
      wfGeo.setAttribute('position', new THREE.BufferAttribute(wfPos, 3));
      const wfTex = this.createGlowTexture(
        'rgba(235,254,255,0.9)',
        'rgba(140,226,248,0.42)',
        'rgba(80,170,220,0)'
      );
      this.refs.waterfallPoints = new THREE.Points(
        wfGeo,
        new THREE.PointsMaterial({
          map: wfTex,
          size: 1.75,
          transparent: true,
          opacity: 0.65,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      island.add(this.refs.waterfallPoints);

      this.scene.add(island);
    },

    buildPaifangGate: function (mat, x, y, z) {
      const THREE = window.THREE;
      const g = new THREE.Group();
      g.position.set(x, y, z);

      [-4.9, -2.1, 2.1, 4.9].forEach((px, idx) => {
        const h = idx === 1 || idx === 2 ? 6.2 : 4.7;
        // Carved Drum-Stone Plinth (Đá tảng chạm trổ)
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.9, 1.15), mat.marble);
        plinth.position.set(px, 0.45, 0);
        g.add(plinth);
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.36, 12), mat.marblePlain);
        drum.position.set(px, 1.02, 0);
        g.add(drum);

        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, h, 12), mat.lacquerRed);
        col.position.set(px, h / 2 + 0.5, 0);
        col.castShadow = true;
        g.add(col);
      });

      // Multi-layered Carved Tie-Beams & Dougong Brackets on Archway
      const mainBeam = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.52, 0.66), mat.solidRed);
      mainBeam.position.set(0, 4.7, 0);
      g.add(mainBeam);
      const goldBand = new THREE.Mesh(new THREE.BoxGeometry(11.3, 0.14, 0.7), mat.gold);
      goldBand.position.set(0, 4.42, 0);
      g.add(goldBand);

      const upperBeam = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.44, 0.58), mat.deepWood);
      upperBeam.position.set(0, 6.05, 0);
      g.add(upperBeam);

      const vnuTex = this.createPlaqueTexture('ĐHQGHN · VNU', '河内国家大学');
      const plaque = new THREE.Mesh(
        new THREE.BoxGeometry(3.45, 1.1, 0.26),
        new THREE.MeshStandardMaterial({
          map: vnuTex,
          emissiveMap: vnuTex,
          emissive: 0xffd27a,
          emissiveIntensity: 0.4,
          roughness: 0.32,
        })
      );
      plaque.position.set(0, 5.45, 0.32);
      g.add(plaque);

      const centerRoof = this.createPalaceRoof(6.2, 2.8, 1.85, mat.imperialRoof, mat.gold, mat.deepWood);
      centerRoof.position.set(0, 6.25, 0);
      g.add(centerRoof);

      [-3.6, 3.6].forEach((sx) => {
        const sideRoof = this.createPalaceRoof(3.5, 2.2, 1.25, mat.imperialRoof, mat.gold, mat.deepWood);
        sideRoof.position.set(sx, 4.95, 0);
        g.add(sideRoof);
        this.addSwayingLantern(g, mat, sx, 4.45, 0.44, sx * 0.4);
      });

      this.scene.add(g);
    },

    buildMainHall: function (mat, x, y, z) {
      const THREE = window.THREE;
      const g = new THREE.Group();
      g.position.set(x, y, z);

      // Double Carved Marble Imperial Foundation Terrace
      const t1 = new THREE.Mesh(new THREE.BoxGeometry(15.8, 1.0, 11.0), mat.marble);
      t1.position.y = 0.5;
      t1.receiveShadow = true;
      g.add(t1);

      const t2 = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.85, 9.2), mat.marble);
      t2.position.y = 1.4;
      t2.receiveShadow = true;
      g.add(t2);

      // Carved Marble Terrace Balustrades (Left & Right of Front Staircase)
      [-5.4, 5.4].forEach((bx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.68, 0.24), mat.marble);
        rail.position.set(bx, 1.32, 5.38);
        g.add(rail);
        [-2.2, 0, 2.2].forEach((px) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.02, 0.28), mat.marblePlain);
          post.position.set(bx + px, 1.48, 5.38);
          g.add(post);
          const finial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 7), mat.gold);
          finial.position.set(bx + px, 2.08, 5.38);
          g.add(finial);
        });
      });

      // Grand Front Marble Staircase + Central Carved Dragon Ramp (Long Bệ)
      for (let i = 0; i < 5; i++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.34, 1.15), mat.marblePlain);
        step.position.set(0, 0.22 + i * 0.34, 5.75 - i * 0.36);
        g.add(step);
      }
      const dragonRamp = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.24, 2.55), mat.gold);
      dragonRamp.position.set(0, 1.02, 5.15);
      dragonRamp.rotation.x = 0.62;
      g.add(dragonRamp);

      // Pair of Stylized Stone Guardian Lion Pedestals Flanking Staircase
      [-3.15, 3.15].forEach((lx) => {
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 0.85), mat.marble);
        ped.position.set(lx, 1.35, 5.75);
        g.add(ped);
        const lionBody = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), mat.marblePlain);
        lionBody.scale.set(0.9, 1.25, 1.1);
        lionBody.position.set(lx, 2.12, 5.75);
        g.add(lionBody);
        const lionOrb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mat.gold);
        lionOrb.position.set(lx, 1.95, 6.08);
        g.add(lionOrb);
      });

      // First Floor Textured Palace Wall Core (Wainscot + Plaster + Key-Fret Frieze + BumpMap!)
      const body1 = new THREE.Mesh(new THREE.BoxGeometry(11.4, 3.9, 7.2), mat.palaceWall);
      body1.position.y = 3.75;
      body1.castShadow = true;
      body1.receiveShadow = true;
      g.add(body1);

      // Grand Central Palace Double Doors (Đinh đồng + Thú hoàn + Chấn song!)
      const mainDoor = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 3.15), mat.palaceDoor);
      mainDoor.position.set(0, 3.4, 3.64);
      g.add(mainDoor);

      // Flanking Glowing Lattice Windows on Front & Back Walls
      [-3.6, 3.6].forEach((wx) => {
        const wf = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.25), mat.latticeWindow);
        wf.position.set(wx, 3.72, 3.64);
        g.add(wf);
        // Sculpted Red Window Sill & Header Moulding
        const sill = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.16, 0.18), mat.solidRed);
        sill.position.set(wx, 2.55, 3.66);
        g.add(sill);
        const header = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.16, 0.18), mat.solidRed);
        header.position.set(wx, 4.9, 3.66);
        g.add(header);
      });

      // Decorative Side Wall Hexagonal Lattice Windows (Hoa song lục giác trên tường hồi!)
      [-5.73, 5.73].forEach((sx) => {
        const rotY = sx < 0 ? -Math.PI / 2 : Math.PI / 2;
        [-1.8, 1.8].forEach((sz) => {
          const hexWin = new THREE.Mesh(new THREE.CircleGeometry(0.92, 6), mat.latticeWindow);
          hexWin.rotation.y = rotY;
          hexWin.position.set(sx, 3.75, sz);
          g.add(hexWin);
          const hexRim = new THREE.Mesh(new THREE.RingGeometry(0.88, 1.05, 6), mat.gold);
          hexRim.rotation.y = rotY;
          hexRim.position.set(sx + (sx < 0 ? -0.02 : 0.02), 3.75, sz);
          g.add(hexRim);
        });
      });

      // Vermilion Colonnade with Carved Marble Drum Bases & Gilded Capitals
      const colPositions = [-5.8, -2.9, 2.9, 5.8];
      colPositions.forEach((px) => {
        [-3.95, 3.95].forEach((pz) => {
          const drumBase = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.34, 10), mat.marblePlain);
          drumBase.position.set(px, 1.98, pz);
          g.add(drumBase);
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 3.9, 12), mat.lacquerRed);
          col.position.set(px, 3.95, pz);
          col.castShadow = true;
          g.add(col);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 0.68), mat.gold);
          cap.position.set(px, 5.72, pz);
          g.add(cap);
        });
      });

      // Pair of Vertical Scholarly Couplets (Câu đối Khoa Trung ULIS) on Front Inner Pillars!
      const cLeftTex = this.createCoupletTexture('学贯中西承文脉');
      const cRightTex = this.createCoupletTexture('智启数元展华章');
      const coupletLeftMat = new THREE.MeshStandardMaterial({
        map: cLeftTex,
        emissiveMap: cLeftTex,
        emissive: 0xffcc66,
        emissiveIntensity: 0.28,
        roughness: 0.4,
      });
      const coupletRightMat = new THREE.MeshStandardMaterial({
        map: cRightTex,
        emissiveMap: cRightTex,
        emissive: 0xffcc66,
        emissiveIntensity: 0.28,
        roughness: 0.4,
      });
      const cpL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.75, 0.08), coupletLeftMat);
      cpL.position.set(-2.9, 3.85, 4.24);
      g.add(cpL);
      const cpR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.75, 0.08), coupletRightMat);
      cpR.position.set(2.9, 3.85, 4.24);
      g.add(cpR);

      // 144Hz INSTANCED Dougong Under-Eave Brackets (Đấu củng 斗拱 — 36 brackets in 1 draw call!)
      const dgGeo = new THREE.BoxGeometry(0.32, 0.36, 0.62);
      const dgInst = new THREE.InstancedMesh(dgGeo, mat.gold, 36);
      const dummy = new THREE.Object3D();
      let idx = 0;
      for (let i = 0; i < 10; i++) {
        const bx = -5.4 + i * 1.2;
        dummy.position.set(bx, 5.68, 4.15);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        dgInst.setMatrixAt(idx++, dummy.matrix);

        dummy.position.set(bx, 5.68, -4.15);
        dummy.updateMatrix();
        dgInst.setMatrixAt(idx++, dummy.matrix);
      }
      for (let i = 0; i < 8; i++) {
        const bz = -3.15 + i * 0.9;
        dummy.position.set(-5.95, 5.68, bz);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.updateMatrix();
        dgInst.setMatrixAt(idx++, dummy.matrix);

        dummy.position.set(5.95, 5.68, bz);
        dummy.updateMatrix();
        dgInst.setMatrixAt(idx++, dummy.matrix);
      }
      dgInst.instanceMatrix.needsUpdate = true;
      g.add(dgInst);

      // First Tier Palace Roof
      const roof1 = this.createPalaceRoof(16.2, 11.4, 2.55, mat.imperialRoof, mat.gold, mat.deepWood);
      roof1.position.y = 5.75;
      g.add(roof1);

      // Glowing Plaque: HÁN VĂN CÁC · 汉文阁
      const hallTex = this.createPlaqueTexture('汉文阁 · HÁN VĂN CÁC', 'KHOA TRUNG · ULIS – VNU');
      const plaque = new THREE.Mesh(
        new THREE.BoxGeometry(4.2, 1.25, 0.26),
        new THREE.MeshStandardMaterial({
          map: hallTex,
          emissiveMap: hallTex,
          emissive: 0xffd27a,
          emissiveIntensity: 0.45,
          roughness: 0.3,
        })
      );
      plaque.position.set(0, 6.2, 4.95);
      g.add(plaque);

      // Second Floor Chamber with Textured Palace Walls & Upper Balcony Rail
      const body2 = new THREE.Mesh(new THREE.BoxGeometry(8.4, 2.8, 5.4), mat.palaceWall);
      body2.position.y = 8.95;
      body2.castShadow = true;
      g.add(body2);

      // Upper Red Gallery Framing & Glowing Windows
      for (let wx = -2.4; wx <= 2.4; wx += 2.4) {
        const upWin = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.65), mat.latticeWindow);
        upWin.position.set(wx, 8.95, 2.74);
        g.add(upWin);
      }
      const upperBalcony = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.45, 6.4), mat.solidRed);
      upperBalcony.position.y = 7.75;
      g.add(upperBalcony);

      // Second Tier Grand Imperial Roof
      const roof2 = this.createPalaceRoof(12.2, 8.6, 3.05, mat.imperialRoof, mat.gold, mat.deepWood);
      roof2.position.y = 10.3;
      g.add(roof2);

      const pearl = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), mat.gold);
      pearl.position.set(0, 14.05, 0);
      g.add(pearl);

      this.addSwayingLantern(g, mat, -4.4, 5.45, 4.25, 0.2);
      this.addSwayingLantern(g, mat, 4.4, 5.45, 4.25, 1.6);
      this.addSwayingLantern(g, mat, -3.2, 10.1, 3.3, 2.4);
      this.addSwayingLantern(g, mat, 3.2, 10.1, 3.3, 3.5);

      const hallLight = new THREE.PointLight(0xffb454, 2.2, 28);
      hallLight.position.set(0, 5.2, 5.6);
      g.add(hallLight);
      this.refs.lanternLights.push(hallLight);

      this.scene.add(g);
      return g;
    },

    buildPagodaTower: function (mat, x, y, z, tiers, roofMat, addScrollRings) {
      const THREE = window.THREE;
      const g = new THREE.Group();
      g.position.set(x, y, z);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 4.4, 1.25, 8), mat.marble);
      base.position.y = 0.62;
      g.add(base);

      let currY = 1.25;
      for (let i = 0; i < tiers; i++) {
        const scale = 1 - i * 0.1;
        const h = 1.65;
        const bodyR = 2.4 * scale;
        const roofR = 3.9 * scale;

        const body = new THREE.Mesh(
          new THREE.CylinderGeometry(bodyR * 0.96, bodyR, h, 8),
          i % 2 === 0 ? mat.palaceWall : mat.solidRed
        );
        body.position.y = currY + h / 2;
        body.castShadow = true;
        g.add(body);

        const glowBand = new THREE.Mesh(
          new THREE.CylinderGeometry(bodyR * 1.015, bodyR * 1.015, 0.65, 8),
          mat.latticeWindow
        );
        glowBand.position.y = currY + h * 0.52;
        g.add(glowBand);

        // Carved Golden Balcony Waist Trim per Floor
        const waist = new THREE.Mesh(new THREE.TorusGeometry(bodyR * 1.04, 0.08, 6, 8), mat.gold);
        waist.rotation.x = Math.PI / 2;
        waist.position.y = currY + 0.12;
        g.add(waist);

        const roof = this.createPagodaRoof(roofR, 1.28, 8, roofMat, mat.gold, mat.deepWood);
        roof.position.y = currY + h - 0.1;
        g.add(roof);

        currY += h + 0.62;
      }

      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.3, 8), mat.gold);
      spire.position.y = currY + 1.15;
      g.add(spire);

      if (addScrollRings) {
        [6.0, 10.2].forEach((ry, idx) => {
          const ring = new THREE.Mesh(
            new THREE.CylinderGeometry(4.5 - idx * 0.7, 4.5 - idx * 0.7, 0.45, 32, 1, true),
            mat.runeGold
          );
          ring.position.y = ry;
          ring.userData = { speed: idx === 0 ? 0.35 : -0.45 };
          g.add(ring);
          this.refs.pagodaRings.push(ring);
        });
      }

      const towerLight = new THREE.PointLight(0xffae52, 1.5, 20);
      towerLight.position.set(0, currY * 0.45, 3.0);
      g.add(towerLight);
      this.refs.lanternLights.push(towerLight);

      this.scene.add(g);
      return g;
    },

    buildLevitatingJadeCore: function (mat, x, y, z) {
      const THREE = window.THREE;
      const g = new THREE.Group();
      g.position.set(x, y, z);

      const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 1), mat.jadeCrystal);
      g.add(core);
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.065, 8, 36), mat.gold);
      ring1.rotation.x = Math.PI / 3;
      g.add(ring1);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.05, 8, 36), mat.jadeCrystal);
      ring2.rotation.y = Math.PI / 3;
      g.add(ring2);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.createGlowTexture('rgba(160,255,235,0.85)', 'rgba(47,216,184,0.3)', 'rgba(0,0,0,0)'),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      halo.scale.set(6.0, 6.0, 1);
      g.add(halo);

      this.refs.jadeCore = { group: g, core, ring1, ring2, baseY: y };
      this.scene.add(g);
    },

    buildCurvedPavilion: function (mat, x, y, z) {
      const THREE = window.THREE;
      const g = new THREE.Group();
      g.position.set(x, y, z);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.2, 0.65, 6), mat.marble);
      base.position.y = 0.32;
      g.add(base);

      // Low Red Wooden Bench Seating Rail around Pavilion (Mỹ nhân kháo / 美人靠)
      const bench = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.14, 6, 6), mat.solidRed);
      bench.rotation.x = Math.PI / 2;
      bench.position.y = 1.1;
      g.add(bench);

      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 3.2, 8), mat.lacquerRed);
        col.position.set(Math.cos(a) * 2.05, 2.2, Math.sin(a) * 2.05);
        g.add(col);
      }

      const roof = this.createPagodaRoof(3.65, 2.05, 6, mat.imperialRoof, mat.gold, mat.deepWood);
      roof.position.y = 3.7;
      g.add(roof);

      const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), mat.gold);
      finial.position.y = 5.95;
      g.add(finial);

      this.addSwayingLantern(g, mat, 0, 3.55, 0, x * 0.5);
      this.scene.add(g);
      return g;
    },

    buildIncenseCenser: function (mat, x, y, z) {
      const THREE = window.THREE;
      const g = new THREE.Group();
      g.position.set(x, y, z);

      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 0.5, 8), mat.marble);
      stand.position.y = 0.25;
      g.add(stand);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.42, 0.68, 12), mat.gold);
      bowl.position.y = 0.84;
      g.add(bowl);

      const smokeTex = this.createGlowTexture(
        'rgba(255,248,235,0.45)',
        'rgba(220,210,200,0.18)',
        'rgba(0,0,0,0)'
      );
      for (let i = 0; i < 8; i++) {
        const puff = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: smokeTex, transparent: true, opacity: 0.42, depthWrite: false })
        );
        puff.position.set(0, 1.3 + i * 0.6, 0);
        puff.scale.set(0.7, 0.7, 1);
        puff.userData = { progress: i / 8, phase: i * 0.9 };
        g.add(puff);
        this.refs.smokePuffs.push(puff);
      }
      this.scene.add(g);
    },

    addSwayingLantern: function (parent, mat, x, y, z, phase) {
      const THREE = window.THREE;
      const pivot = new THREE.Group();
      pivot.position.set(x, y, z);

      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 5), mat.gold);
      cord.position.y = -0.28;
      pivot.add(cord);

      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), mat.lanternMat);
      globe.scale.set(1.0, 1.22, 1.0);
      globe.position.y = -0.76;
      pivot.add(globe);

      const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 10), mat.gold);
      capTop.position.y = -0.38;
      pivot.add(capTop);

      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.42, 6), mat.gold);
      tassel.position.y = -1.32;
      pivot.add(tassel);

      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.createGlowTexture('rgba(255,215,120,0.85)', 'rgba(255,105,45,0.32)', 'rgba(0,0,0,0)'),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      glow.scale.set(2.2, 2.2, 1);
      glow.position.y = -0.76;
      pivot.add(glow);

      pivot.userData = { phase: phase || Math.random() * 6 };
      parent.add(pivot);
      this.refs.swayingLanterns.push(pivot);
    },

    // Helper: Build a crossed 2-plane botanical leaf/blossom spray geometry (looks lush from every 360° angle!)
    createCrossedFoliageGeo: function (w, h) {
      const THREE = window.THREE;
      const g1 = new THREE.PlaneGeometry(w, h);
      g1.translate(0, h * 0.42, 0);
      const g2 = new THREE.PlaneGeometry(w, h);
      g2.rotateY(Math.PI / 2);
      g2.translate(0, h * 0.42, 0);

      // Merge 2 perpendicular planes into 1 lightweight BufferGeometry (8 verts, 4 tris!)
      const p1 = g1.attributes.position.array;
      const p2 = g2.attributes.position.array;
      const u1 = g1.attributes.uv.array;
      const u2 = g2.attributes.uv.array;
      const n1 = g1.attributes.normal.array;
      const n2 = g2.attributes.normal.array;

      const pos = new Float32Array(p1.length + p2.length);
      pos.set(p1, 0); pos.set(p2, p1.length);
      const uv = new Float32Array(u1.length + u2.length);
      uv.set(u1, 0); uv.set(u2, u1.length);
      const norm = new Float32Array(n1.length + n2.length);
      norm.set(n1, 0); norm.set(n2, n1.length);

      const merged = new THREE.BufferGeometry();
      merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
      merged.setIndex([0, 2, 1, 2, 3, 1, 4, 6, 5, 6, 7, 5]);
      return merged;
    },

    // Helper: Tapered organic curved trunk / branch geometry along a 3D CatmullRomCurve3
    createCurvedBranch: function (points, rBottom, rTop, radialSegs, tubularSegs, material) {
      const THREE = window.THREE;
      const curve = new THREE.CatmullRomCurve3(points);
      const geo = new THREE.TubeGeometry(curve, tubularSegs || 12, 1, radialSegs || 7, false);
      const pos = geo.attributes.position;
      const center = new THREE.Vector3();

      for (let i = 0; i <= (tubularSegs || 12); i++) {
        const t = i / (tubularSegs || 12);
        curve.getPointAt(t, center);
        // Smooth organic taper + slight root flare at base
        const flare = t < 0.18 ? Math.pow((0.18 - t) / 0.18, 2) * rBottom * 0.45 : 0;
        const r = rBottom + (rTop - rBottom) * t + flare;
        for (let j = 0; j <= (radialSegs || 7); j++) {
          const idx = i * ((radialSegs || 7) + 1) + j;
          if (idx >= pos.count) continue;
          const vx = pos.getX(idx) - center.x;
          const vy = pos.getY(idx) - center.y;
          const vz = pos.getZ(idx) - center.z;
          pos.setXYZ(idx, center.x + vx * r, center.y + vy * r, center.z + vz * r);
        }
      }
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, material);
      mesh.castShadow = true;
      return mesh;
    },

    // Sculpted Organic Peach Blossom Trees & Jointed Arching Bamboo Groves (144Hz Instanced Foliage!)
    buildNatureAccents: function (mat) {
      const THREE = window.THREE;
      const dummy = new THREE.Object3D();

      // 1. FOUR SCULPTED GNARLED PEACH BLOSSOM TREES (Cây Hoa Đào Cổ Thụ — Curved Bark Trunks & Multi-Tier Branches)
      const peachSpots = [
        [-15.6, 0.2, 6.2, 1],
        [15.6, 0.2, 6.2, -1],
        [-10.8, 0.2, -10.5, 1],
        [10.8, 0.2, -10.5, -1],
      ];

      const blossomMatrices = [];
      peachSpots.forEach(([tx, ty, tz, leanDir], tIdx) => {
        const treeGroup = new THREE.Group();
        treeGroup.position.set(tx, ty, tz);

        // Curved Gnarled Main Trunk (Thân cây đào uốn lượn tự nhiên)
        const trunkPts = [
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(leanDir * 0.35, 1.35, 0.15),
          new THREE.Vector3(leanDir * 0.85, 2.7, -0.1),
          new THREE.Vector3(leanDir * 0.55, 3.85, 0.2),
        ];
        treeGroup.add(this.createCurvedBranch(trunkPts, 0.36, 0.14, 8, 12, mat.bark));

        // Sculpted Exposed Surface Roots (Rễ cây bám sân đá)
        for (let r = 0; r < 3; r++) {
          const ra = (r / 3) * Math.PI * 2 + tIdx * 0.6;
          const rootPts = [
            new THREE.Vector3(Math.cos(ra) * 0.12, 0.45, Math.sin(ra) * 0.12),
            new THREE.Vector3(Math.cos(ra) * 0.55, 0.12, Math.sin(ra) * 0.55),
            new THREE.Vector3(Math.cos(ra) * 0.92, 0.0, Math.sin(ra) * 0.92),
          ];
          treeGroup.add(this.createCurvedBranch(rootPts, 0.14, 0.04, 5, 6, mat.bark));
        }

        // 5 Sweeping Primary & Secondary Branches reaching outward
        const branchSpecs = [
          [
            new THREE.Vector3(leanDir * 0.65, 2.35, 0.0),
            new THREE.Vector3(leanDir * 1.65, 3.05, 0.65),
            new THREE.Vector3(leanDir * 2.45, 3.35, 1.15),
          ],
          [
            new THREE.Vector3(leanDir * 0.72, 2.65, -0.08),
            new THREE.Vector3(leanDir * -0.45, 3.4, -0.85),
            new THREE.Vector3(leanDir * -1.35, 3.7, -1.35),
          ],
          [
            new THREE.Vector3(leanDir * 0.75, 2.95, 0.05),
            new THREE.Vector3(leanDir * 1.35, 3.9, -0.95),
            new THREE.Vector3(leanDir * 1.85, 4.35, -1.55),
          ],
          [
            new THREE.Vector3(leanDir * 0.6, 3.25, 0.12),
            new THREE.Vector3(leanDir * -0.55, 4.05, 0.95),
            new THREE.Vector3(leanDir * -1.15, 4.55, 1.4),
          ],
          [
            new THREE.Vector3(leanDir * 0.55, 3.65, 0.18),
            new THREE.Vector3(leanDir * 0.45, 4.55, 0.05),
            new THREE.Vector3(leanDir * 0.85, 5.15, 0.25),
          ],
        ];

        branchSpecs.forEach((bPts, bIdx) => {
          treeGroup.add(this.createCurvedBranch(bPts, 0.15, 0.035, 6, 8, mat.bark));

          // Place lush layered 5-petal blossom sprays along outer half of every branch!
          const tip = bPts[2];
          const mid = bPts[1];
          const clusterOffsets = [
            [tip.x, tip.y, tip.z, 1.05],
            [tip.x + 0.45, tip.y + 0.2, tip.z - 0.35, 0.9],
            [tip.x - 0.45, tip.y + 0.15, tip.z + 0.4, 0.88],
            [mid.x + 0.3, mid.y + 0.25, mid.z + 0.25, 0.85],
            [mid.x - 0.3, mid.y + 0.1, mid.z - 0.3, 0.8],
          ];
          clusterOffsets.forEach(([cx, cy, cz, sc], cIdx) => {
            dummy.position.set(tx + cx, ty + cy - 0.35, tz + cz);
            dummy.rotation.set(
              ((cIdx % 3) - 1) * 0.28,
              (tIdx * 1.4 + bIdx * 1.1 + cIdx * 0.9),
              ((bIdx % 3) - 1) * 0.24
            );
            dummy.scale.set(sc, sc, sc);
            dummy.updateMatrix();
            blossomMatrices.push(dummy.matrix.clone());
          });
        });

        // Anchor rooted trunk firmly on courtyard stones (leaves rustle cleanly in the breeze)
        this.scene.add(treeGroup);
      });

      // Batch ALL 100 Peach Blossom Canopy Clusters into 1 single GPU Draw Call!
      const blossomGeo = this.createCrossedFoliageGeo(1.75, 1.75);
      const blossomInst = new THREE.InstancedMesh(blossomGeo, mat.peachBlossom, blossomMatrices.length);
      blossomMatrices.forEach((m, i) => blossomInst.setMatrixAt(i, m));
      blossomInst.instanceMatrix.needsUpdate = true;
      blossomInst.userData = { phase: 0.4, amp: 0.055 };
      this.scene.add(blossomInst);
      this.refs.treesSway.push(blossomInst);

      // 2. FOUR LUSH JOINTED BAMBOO GROVES (Rừng Trúc Xanh Có Đốt & Lá Trúc Liễu Diệp — Instanced!)
      const bambooSpots = [
        [-7.6, 0.2, -11.4],
        [7.6, 0.2, -11.4],
        [-16.8, 0.2, -9.0],
        [16.8, 0.2, -9.0],
      ];

      const bambooLeafMatrices = [];
      const nodeRingMatrices = [];
      bambooSpots.forEach(([gx, gy, gz], gIdx) => {
        const groveGroup = new THREE.Group();
        groveGroup.position.set(gx, gy, gz);

        // 8 Gracefully Arching Jointed Bamboo Culms per Grove
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2 + gIdx * 0.4;
          const dist = 0.45 + (i % 3) * 0.55;
          const bx = Math.cos(angle) * dist;
          const bz = Math.sin(angle) * dist;
          const h = 5.4 + (i % 4) * 1.25;
          const bendX = Math.cos(angle) * 0.85;
          const bendZ = Math.sin(angle) * 0.85;

          const culmPts = [
            new THREE.Vector3(bx, 0, bz),
            new THREE.Vector3(bx + bendX * 0.2, h * 0.38, bz + bendZ * 0.2),
            new THREE.Vector3(bx + bendX * 0.65, h * 0.74, bz + bendZ * 0.65),
            new THREE.Vector3(bx + bendX * 1.15, h, bz + bendZ * 1.15),
          ];
          const curve = new THREE.CatmullRomCurve3(culmPts);
          groveGroup.add(this.createCurvedBranch(culmPts, 0.1, 0.042, 6, 10, mat.bamboo));

          // Sculpted 3D Raised Bamboo Joint Rings along each culm (batched via InstancedMesh!)
          const nodeSteps = 5;
          for (let n = 1; n <= nodeSteps; n++) {
            const nt = n / (nodeSteps + 0.5);
            const pt = curve.getPointAt(nt);
            const rNode = 0.1 + (0.042 - 0.1) * nt;
            dummy.position.set(gx + pt.x, gy + pt.y, gz + pt.z);
            dummy.rotation.set(Math.PI / 2, 0, 0);
            dummy.scale.set(rNode * 1.28, rNode * 1.28, 1);
            dummy.updateMatrix();
            nodeRingMatrices.push(dummy.matrix.clone());

            // Fan crisp arching bamboo leaf sprays off the upper 3 nodes!
            if (n >= 3) {
              for (let f = 0; f < 2; f++) {
                const fa = angle + (f === 0 ? 0.85 : -0.85) + n * 0.7;
                dummy.position.set(gx + pt.x, gy + pt.y - 0.1, gz + pt.z);
                dummy.rotation.set(0.45, fa, 0.22);
                const lScale = 0.82 + (n === nodeSteps ? 0.25 : 0);
                dummy.scale.set(lScale, lScale, lScale);
                dummy.updateMatrix();
                bambooLeafMatrices.push(dummy.matrix.clone());
              }
            }
          }

          // Top crown leaf spray
          const topPt = curve.getPointAt(1.0);
          dummy.position.set(gx + topPt.x, gy + topPt.y - 0.2, gz + topPt.z);
          dummy.rotation.set(0.25, angle, 0.15);
          dummy.scale.set(1.15, 1.15, 1.15);
          dummy.updateMatrix();
          bambooLeafMatrices.push(dummy.matrix.clone());
        }

        this.scene.add(groveGroup);
      });

      // Batch ALL Bamboo Node Rings & ALL 224 Bamboo Leaf Sprays into just 2 GPU Draw Calls!
      const nodeRingGeo = new THREE.TorusGeometry(1.0, 0.16, 5, 8);
      const nodeRingInst = new THREE.InstancedMesh(nodeRingGeo, mat.marblePlain, nodeRingMatrices.length);
      nodeRingMatrices.forEach((m, i) => nodeRingInst.setMatrixAt(i, m));
      nodeRingInst.instanceMatrix.needsUpdate = true;
      this.scene.add(nodeRingInst);

      const bLeafGeo = this.createCrossedFoliageGeo(1.65, 1.65);
      const bLeafInst = new THREE.InstancedMesh(bLeafGeo, mat.bambooLeaf, bambooLeafMatrices.length);
      bambooLeafMatrices.forEach((m, i) => bLeafInst.setMatrixAt(i, m));
      bLeafInst.instanceMatrix.needsUpdate = true;
      bLeafInst.userData = { phase: 1.9, amp: 0.075 };
      this.scene.add(bLeafInst);
      this.refs.treesSway.push(bLeafInst);
    },

    buildArmillaryRings: function (mat) {
      const THREE = window.THREE;
      const specs = [
        {
          radius: 26.8,
          width: 1.24,
          tiltX: 0.44,
          tiltZ: 0.2,
          speed: 0.12,
          repeatX: 6,
          text: 'Nghiêm Thị Hồng Nhung - 26041541',
        },
        {
          radius: 30.2,
          width: 1.18,
          tiltX: -0.62,
          tiltZ: -0.34,
          speed: -0.09,
          repeatX: 5,
          text: 'Khoa ngôn ngữ và Văn Hóa Trung Quốc - Khóa 60',
        },
        {
          radius: 33.4,
          width: 1.14,
          tiltX: 1.15,
          tiltZ: 0.14,
          speed: 0.075,
          repeatX: 5,
          text: 'Trường Đại học Ngoại ngữ - Đại Học Quốc Gia Hà Nội',
        },
      ];

      const beadGlow = this.createGlowTexture(
        'rgba(255,248,215,1)',
        'rgba(255,204,90,0.52)',
        'rgba(255,150,40,0)'
      );

      specs.forEach((spec) => {
        const group = new THREE.Group();
        group.position.set(0, 5.2, 0);
        group.rotation.x = spec.tiltX;
        group.rotation.z = spec.tiltZ;

        const ringTex = this.createCustomRingTexture(spec.text, spec.repeatX);
        const ringBandMat = new THREE.MeshStandardMaterial({
          map: ringTex,
          emissiveMap: ringTex,
          emissive: 0xffcc66,
          emissiveIntensity: 0.85,
          roughness: 0.28,
          metalness: 0.78,
          side: THREE.DoubleSide,
        });

        const band = new THREE.Mesh(
          new THREE.CylinderGeometry(spec.radius, spec.radius, spec.width, 96, 1, true),
          ringBandMat
        );
        band.rotation.x = Math.PI / 2;
        group.add(band);

        [-spec.width * 0.5, spec.width * 0.5].forEach((offsetZ) => {
          const rim = new THREE.Mesh(new THREE.TorusGeometry(spec.radius, 0.13, 10, 96), mat.gold);
          rim.position.z = offsetZ;
          group.add(rim);
        });

        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const nx = Math.cos(a) * spec.radius;
          const ny = Math.sin(a) * spec.radius;
          const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.4, 0), mat.gold);
          star.position.set(nx, ny, 0);
          group.add(star);

          const halo = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: beadGlow,
              transparent: true,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          );
          halo.scale.set(2.6, 2.6, 1);
          halo.position.set(nx, ny, 0);
          group.add(halo);
        }

        group.userData = { speed: spec.speed };
        this.scene.add(group);
        this.refs.rings.push(group);
      });

      [0xffd573, 0x4df0cb, 0xff8a54].forEach((hex) => {
        const sw = new THREE.Mesh(
          new THREE.RingGeometry(1.2, 2.5, 64),
          new THREE.MeshBasicMaterial({
            color: hex,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        sw.rotation.x = -Math.PI / 2;
        sw.position.y = 1.6;
        sw.userData = { delay: 0, active: false };
        this.scene.add(sw);
        this.refs.shockwaves.push(sw);
      });

      this.refs.resonanceBeam = new THREE.Mesh(
        new THREE.CylinderGeometry(1.6, 5.2, 90, 24, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xffd97d,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      this.refs.resonanceBeam.position.set(0, 44, -1.5);
      this.scene.add(this.refs.resonanceBeam);
    },

    buildAnimatedAtmosphere: function () {
      const THREE = window.THREE;

      const lanternTex = this.createGlowTexture(
        'rgba(255,244,200,1)',
        'rgba(255,155,55,0.55)',
        'rgba(255,90,20,0)'
      );
      const lanternBodyMat = new THREE.MeshStandardMaterial({
        color: 0xff9b3d,
        emissive: 0xff6e1f,
        emissiveIntensity: 1.7,
        transparent: true,
        opacity: 0.92,
      });

      for (let i = 0; i < 32; i++) {
        const lg = new THREE.Group();
        lg.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.56, 6), lanternBodyMat));
        const halo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: lanternTex,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        halo.scale.set(2.3, 2.3, 1);
        lg.add(halo);

        const angle = Math.random() * Math.PI * 2;
        const radius = 18 + Math.random() * 44;
        const startY = -6 + Math.random() * 44;
        lg.position.set(Math.cos(angle) * radius, startY, Math.sin(angle) * radius);
        lg.userData = {
          angle,
          radius,
          speedY: 0.55 + Math.random() * 0.75,
          drift: 0.05 + Math.random() * 0.08,
          phase: Math.random() * 6.28,
        };
        this.scene.add(lg);
        this.refs.skyLanterns.push(lg);
      }

      const pCount = 130;
      const pPos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i++) {
        pPos[i * 3] = (Math.random() - 0.5) * 52;
        pPos[i * 3 + 1] = Math.random() * 28;
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 52;
        this.refs.petalData.push({
          vx: 0.4 + Math.random() * 0.7,
          vy: -(0.35 + Math.random() * 0.55),
          phase: Math.random() * 6.28,
        });
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      this.refs.petals = new THREE.Points(
        pGeo,
        new THREE.PointsMaterial({
          map: this.createGlowTexture('rgba(255,200,218,1)', 'rgba(244,142,175,0.7)', 'rgba(245,130,165,0)'),
          size: 0.8,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
        })
      );
      this.scene.add(this.refs.petals);

      const wispTex = this.createGlowTexture(
        'rgba(255,255,240,1)',
        'rgba(255,216,120,0.65)',
        'rgba(98,242,210,0)'
      );
      for (let i = 0; i < 6; i++) {
        const wisp = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: wispTex,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        wisp.scale.set(2.1, 2.1, 1);
        wisp.userData = {
          radius: 13 + i * 2.6,
          height: 6.5 + (i % 3) * 3.5,
          speed: (i % 2 === 0 ? 1 : -1) * (0.35 + i * 0.06),
          phase: i * 1.05,
        };
        this.scene.add(wisp);
        this.refs.spiritWisps.push(wisp);
      }

      const dCount = 220;
      const dPos = new Float32Array(dCount * 3);
      for (let i = 0; i < dCount; i++) {
        dPos[i * 3] = (Math.random() - 0.5) * 72;
        dPos[i * 3 + 1] = Math.random() * 32 - 6;
        dPos[i * 3 + 2] = (Math.random() - 0.5) * 72;
      }
      const dGeo = new THREE.BufferGeometry();
      dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
      this.refs.goldDust = new THREE.Points(
        dGeo,
        new THREE.PointsMaterial({
          map: wispTex,
          color: 0xffd97d,
          size: 0.65,
          transparent: true,
          opacity: 0.78,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      this.scene.add(this.refs.goldDust);

      const sCount = 700;
      const sPos = new Float32Array(sCount * 3);
      for (let i = 0; i < sCount; i++) {
        const r = 135 + Math.random() * 65;
        const t = Math.random() * Math.PI * 2;
        const p = Math.acos(2 * Math.random() - 1);
        sPos[i * 3] = r * Math.sin(p) * Math.cos(t);
        sPos[i * 3 + 1] = Math.abs(r * Math.cos(p)) + 4;
        sPos[i * 3 + 2] = r * Math.sin(p) * Math.sin(t);
      }
      const sGeo = new THREE.BufferGeometry();
      sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
      this.refs.stars = new THREE.Points(
        sGeo,
        new THREE.PointsMaterial({
          map: this.createGlowTexture('rgba(255,255,255,1)', 'rgba(200,220,255,0.5)', 'rgba(0,0,0,0)'),
          size: 1.45,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
          fog: false,
        })
      );
      this.scene.add(this.refs.stars);

      const cloudTex = this.createGlowTexture(
        'rgba(255,248,238,0.4)',
        'rgba(235,222,208,0.2)',
        'rgba(200,200,210,0)'
      );
      for (let i = 0; i < 34; i++) {
        const a = (i / 34) * Math.PI * 2;
        const dist = 25 + (i % 4) * 10;
        const sp = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: cloudTex,
            color: 0xffffff,
            transparent: true,
            opacity: 0.42,
            depthWrite: false,
          })
        );
        const sc = 18 + (i % 5) * 6;
        sp.scale.set(sc * 1.8, sc * 0.6, 1);
        sp.position.set(Math.cos(a) * dist, -10.8 + (i % 4) * 2.4, Math.sin(a) * dist);
        sp.userData = { angle: a, dist, speed: 0.014 + (i % 4) * 0.004 };
        this.scene.add(sp);
        this.refs.clouds.push(sp);
      }
    },

    createHotspotDOM: function () {
      const layer = document.getElementById('hotspots-layer');
      if (!layer) return;
      layer.innerHTML = '';
      this.refs.hotspots = [];

      this.landmarks.forEach((lm) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hotspot-pin';
        btn.dataset.landmark = lm.id;
        btn.innerHTML = `<span class="pin-badge">${lm.badge}</span><span class="pin-label"></span>`;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.focusLandmark(lm.id);
          if (typeof this.onHotspotClick === 'function') {
            this.onHotspotClick(lm.id);
          }
        });
        layer.appendChild(btn);
        this.refs.hotspots.push({ el: btn, landmark: lm });
      });
    },

    updateHotspotLabels: function (labelsMap) {
      this.refs.hotspots.forEach(({ el, landmark }) => {
        const span = el.querySelector('.pin-label');
        if (span && labelsMap[landmark.id]) {
          span.textContent = labelsMap[landmark.id];
        }
      });
    },

    playIntroFlythrough: function () {
      this.orbit.theta = 0.02;
      this.orbit.phi = 1.42;
      this.orbit.radius = 52;
      this.orbit.lookAt = { x: 0, y: 4.5, z: 10 };

      this.orbit.dampingRate = 2.6;
      this.orbit.targetTheta = 0.24;
      this.orbit.targetPhi = 1.33;
      this.orbit.targetRadius = 38;
      this.orbit.targetLookAt = { x: 0, y: 6.2, z: 0 };
      this.orbit.autoRotate = true;
      setTimeout(() => {
        this.orbit.dampingRate = 5.5;
      }, 2400);
    },

    focusLandmark: function (landmarkId) {
      const found = this.landmarks.find((l) => l.id === landmarkId);
      if (!found) return;
      this.orbit.autoRotate = false;
      this.orbit.dampingRate = 5.5;
      this.orbit.targetTheta = found.cam.theta;
      this.orbit.targetPhi = found.cam.phi;
      this.orbit.targetRadius = found.cam.radius;
      this.orbit.targetLookAt = {
        x: found.cam.lookAt[0],
        y: found.cam.lookAt[1],
        z: found.cam.lookAt[2],
      };
    },

    resetOverview: function () {
      this.orbit.dampingRate = 4.6;
      this.orbit.targetTheta = 0.28;
      this.orbit.targetPhi = 1.33;
      this.orbit.targetRadius = 40;
      this.orbit.targetLookAt = { x: 0, y: 6.0, z: 0 };
      this.orbit.autoRotate = true;
    },

    getAtmoPreset: function (mode) {
      if (mode === 'dawn') {
        return {
          top: 0x4674a6, mid: 0xe5a572, horizon: 0xffdfa8, bottom: 0xc98a5b,
          fogColor: 0xf0c99a, fogDensity: 0.0058,
          dirColor: 0xffdfa0, dirIntensity: 1.65,
          rimColor: 0xffb56e, rimIntensity: 0.8,
          ambIntensity: 0.56, starOpacity: 0,
          bodyColor: 0xfff1c4, haloColor: 0xffb85c, bodyY: 22,
          cloudColor: 0xffe6c7, cloudOpacity: 0.5,
          mtColor: 0x7c6259, lanternIntensity: 0.95, showLanterns: true,
        };
      }
      if (mode === 'ink') {
        return {
          top: 0x88a1a0, mid: 0xd4deda, horizon: 0xf2ece0, bottom: 0xc2cdc7,
          fogColor: 0xdfe3db, fogDensity: 0.0072,
          dirColor: 0xfffdf5, dirIntensity: 1.35,
          rimColor: 0xd4e6e0, rimIntensity: 0.65,
          ambIntensity: 0.68, starOpacity: 0,
          bodyColor: 0xfffaf0, haloColor: 0xe0d6c2, bodyY: 28,
          cloudColor: 0xf7f5ee, cloudOpacity: 0.55,
          mtColor: 0x526463, lanternIntensity: 0.7, showLanterns: false,
        };
      }
      return {
        top: 0x050916, mid: 0x111d3a, horizon: 0x3a263a, bottom: 0x090e1c,
        fogColor: 0x0d152b, fogDensity: 0.0078,
        dirColor: 0xa8c6ff, dirIntensity: 1.05,
        rimColor: 0xffab5e, rimIntensity: 0.85,
        ambIntensity: 0.4, starOpacity: 0.9,
        bodyColor: 0xeef4ff, haloColor: 0x9fc2ff, bodyY: 31,
        cloudColor: 0x4a5578, cloudOpacity: 0.32,
        mtColor: 0x141d32, lanternIntensity: 2.3, showLanterns: true,
      };
    },

    setAtmosphere: function (mode, skipThemeSync, instant) {
      const prevMode = this.atmosphere;
      this.atmosphere = mode;
      if (!skipThemeSync) {
        const targetTheme = mode === 'night' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', targetTheme);
      }
      if (this.isFallback || !this.scene) return;
      const THREE = window.THREE;
      const target = this.getAtmoPreset(mode);

      this.refs.skyLanterns.forEach((l) => (l.visible = target.showLanterns));

      this.atmoLerp = {
        top: new THREE.Color(target.top),
        mid: new THREE.Color(target.mid),
        horizon: new THREE.Color(target.horizon),
        bottom: new THREE.Color(target.bottom),
        fogColor: new THREE.Color(target.fogColor),
        dirColor: new THREE.Color(target.dirColor),
        rimColor: new THREE.Color(target.rimColor),
        bodyColor: new THREE.Color(target.bodyColor),
        haloColor: new THREE.Color(target.haloColor),
        cloudColor: new THREE.Color(target.cloudColor),
        mtColor: new THREE.Color(target.mtColor),
        target,
      };

      if (instant) {
        this.applyAtmoBlend(1.0);
        this.renderer.shadowMap.needsUpdate = true;
      } else if (prevMode !== mode) {
        this.triggerThemeWave(mode !== 'night');
      }
    },

    applyAtmoBlend: function (alpha) {
      if (!this.atmoLerp || !this.scene) return;
      const al = this.atmoLerp;
      const tg = al.target;
      const u = this.refs.skyDome.material.uniforms;

      u.topColor.value.lerp(al.top, alpha);
      u.midColor.value.lerp(al.mid, alpha);
      u.horizonColor.value.lerp(al.horizon, alpha);
      u.bottomColor.value.lerp(al.bottom, alpha);

      this.scene.fog.color.lerp(al.fogColor, alpha);
      this.scene.fog.density += (tg.fogDensity - this.scene.fog.density) * alpha;

      this.refs.dirLight.color.lerp(al.dirColor, alpha);
      this.refs.dirLight.intensity += (tg.dirIntensity - this.refs.dirLight.intensity) * alpha;
      this.refs.rimLight.color.lerp(al.rimColor, alpha);
      this.refs.rimLight.intensity += (tg.rimIntensity - this.refs.rimLight.intensity) * alpha;
      this.refs.ambientLight.intensity += (tg.ambIntensity - this.refs.ambientLight.intensity) * alpha;

      if (this.refs.stars) {
        this.refs.stars.visible = true;
        this.refs.stars.material.opacity += (tg.starOpacity - this.refs.stars.material.opacity) * alpha;
        if (this.refs.stars.material.opacity < 0.01 && tg.starOpacity === 0) {
          this.refs.stars.visible = false;
        }
      }

      if (this.refs.celestialBody) this.refs.celestialBody.material.color.lerp(al.bodyColor, alpha);
      if (this.refs.celestialHalo) this.refs.celestialHalo.material.color.lerp(al.haloColor, alpha);
      if (this.refs.celestialGroup) {
        this.refs.celestialGroup.position.y += (tg.bodyY - this.refs.celestialGroup.position.y) * alpha;
      }

      this.refs.clouds.forEach((c) => {
        c.material.color.lerp(al.cloudColor, alpha);
        c.material.opacity += (tg.cloudOpacity - c.material.opacity) * alpha;
      });
      if (this.refs.mountains && this.refs.mountains.children.length) {
        this.refs.mountains.children[0].material.color.lerp(al.mtColor, alpha);
      }
      if (this.refs.farMtMat) {
        this.refs.farMtMat.color.lerp(al.fogColor, alpha);
      }
      if (this.refs.waterUniforms) {
        this.refs.waterUniforms.uGlintColor.value.lerp(al.haloColor, alpha);
      }
      this.refs.lanternLights.forEach((l) => {
        l.intensity += (tg.lanternIntensity - l.intensity) * alpha;
      });
    },

    triggerThemeWave: function (isLight) {
      this.resonancePower = Math.max(this.resonancePower, 0.45);
      const sw = this.refs.shockwaves[0];
      if (sw) {
        sw.material.color.setHex(isLight ? 0xffd573 : 0x7aa8ff);
        sw.scale.set(1, 1, 1);
        sw.material.opacity = 0.85;
        sw.userData.delay = 0;
        sw.userData.active = true;
      }
    },

    triggerResonance: function () {
      this.resonancePower = 1.0;
      this.refs.shockwaves.forEach((sw, idx) => {
        sw.scale.set(1, 1, 1);
        sw.material.opacity = 0;
        sw.userData.delay = idx * 0.14;
        sw.userData.active = true;
      });
      if (this.refs.resonanceBeam) {
        this.refs.resonanceBeam.material.opacity = 0.68;
      }
    },

    bindPointerEvents: function () {
      const el = this.canvas;
      el.addEventListener('pointerdown', (e) => {
        this.orbit.dragging = true;
        this.orbit.autoRotate = false;
        this.orbit.lastX = e.clientX;
        this.orbit.lastY = e.clientY;
        this.orbit.downX = e.clientX;
        this.orbit.downY = e.clientY;
      });
      window.addEventListener('pointermove', (e) => {
        if (this.orbit.dragging) {
          const dx = e.clientX - this.orbit.lastX;
          const dy = e.clientY - this.orbit.lastY;
          this.orbit.lastX = e.clientX;
          this.orbit.lastY = e.clientY;
          this.orbit.targetTheta -= dx * 0.0052;
          const minPhi = this.inInterior ? 1.05 : 0.62;
          const maxPhi = this.inInterior ? 1.66 : 1.48;
          this.orbit.targetPhi = Math.max(minPhi, Math.min(maxPhi, this.orbit.targetPhi - dy * 0.0044));
        } else if (typeof this.handleHoverRaycast === 'function') {
          this.handleHoverRaycast(e);
        }
      });
      window.addEventListener('pointerup', (e) => {
        const wasDragging = this.orbit.dragging;
        this.orbit.dragging = false;
        if (wasDragging && e.target === el) {
          const moved = Math.hypot(e.clientX - (this.orbit.downX || 0), e.clientY - (this.orbit.downY || 0));
          if (moved < 6 && typeof this.handleClickRaycast === 'function') {
            this.handleClickRaycast(e);
          }
        }
      });
      el.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          const minR = this.inInterior ? 4.5 : 18;
          const maxR = this.inInterior ? 15.5 : 68;
          this.orbit.targetRadius = Math.max(minR, Math.min(maxR, this.orbit.targetRadius + e.deltaY * 0.02));
        },
        { passive: false }
      );
    },

    updateHotspotPositions: function () {
      if (!this.camera || !this.refs.hotspots.length || !this._projVec) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const v = this._projVec;

      for (let i = 0; i < this.refs.hotspots.length; i++) {
        const item = this.refs.hotspots[i];
        const el = item.el;
        const pos = item.landmark.pos;
        v.set(pos[0], pos[1], pos[2]);
        v.project(this.camera);

        if (v.z > 1) {
          if (el._vis !== false) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
            el._vis = false;
          }
          continue;
        }
        const sx = (v.x * 0.5 + 0.5) * w;
        const sy = (-v.y * 0.5 + 0.5) * h;

        const inSafeZone = sx > 60 && sx < w - 60 && sy > 96 && sy < h - 108;
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        if (el._vis !== inSafeZone) {
          el.style.opacity = inSafeZone ? '1' : '0';
          el.style.pointerEvents = inSafeZone ? 'auto' : 'none';
          el._vis = inSafeZone;
        }
      }
    },

    animate: function (nowMs) {
      requestAnimationFrame((ts) => this.animate(ts));

      const now = nowMs || performance.now();
      const rawDt = this.lastFrameMs ? (now - this.lastFrameMs) / 1000 : 1 / 144;
      this.lastFrameMs = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      this.time += dt;
      const t = this.time;

      if (this.atmoLerp) {
        const atmoAlpha = 1 - Math.exp(-3.6 * dt);
        this.applyAtmoBlend(atmoAlpha);
      }

      if (this.orbit.autoRotate && !this.orbit.dragging) {
        this.orbit.targetTheta += dt * 0.062;
      }
      const lp = 1 - Math.exp(-this.orbit.dampingRate * dt);
      this.orbit.theta += (this.orbit.targetTheta - this.orbit.theta) * lp;
      this.orbit.phi += (this.orbit.targetPhi - this.orbit.phi) * lp;
      this.orbit.radius += (this.orbit.targetRadius - this.orbit.radius) * lp;
      this.orbit.lookAt.x += (this.orbit.targetLookAt.x - this.orbit.lookAt.x) * lp;
      this.orbit.lookAt.y += (this.orbit.targetLookAt.y - this.orbit.lookAt.y) * lp;
      this.orbit.lookAt.z += (this.orbit.targetLookAt.z - this.orbit.lookAt.z) * lp;

      const sinPhi = Math.sin(this.orbit.phi);
      const rNow = this.orbit.radius + this.resonancePower * 2.2;
      this.camera.position.set(
        this.orbit.lookAt.x + rNow * sinPhi * Math.sin(this.orbit.theta),
        this.orbit.lookAt.y + rNow * Math.cos(this.orbit.phi),
        this.orbit.lookAt.z + rNow * sinPhi * Math.cos(this.orbit.theta)
      );
      this.camera.lookAt(this.orbit.lookAt.x, this.orbit.lookAt.y, this.orbit.lookAt.z);

      if (this.inInterior) {
        if (typeof this.updateInteriorFrame === 'function') {
          this.updateInteriorFrame(dt, t);
        }
        this.renderer.render(this.scene, this.camera);
        if (typeof this.updateInteriorHotspots === 'function') {
          this.updateInteriorHotspots();
        }
        return;
      }

      if (this.resonancePower > 0.003) this.resonancePower *= Math.exp(-1.75 * dt);
      else this.resonancePower = 0;

      this.refs.shockwaves.forEach((sw) => {
        if (!sw.userData.active) return;
        if (sw.userData.delay > 0) {
          sw.userData.delay -= dt;
          if (sw.userData.delay <= 0) sw.material.opacity = 0.92;
          return;
        }
        const s = sw.scale.x + 42 * dt;
        sw.scale.set(s, s, 1);
        sw.material.opacity *= Math.exp(-3.6 * dt);
        if (sw.material.opacity < 0.01) {
          sw.material.opacity = 0;
          sw.userData.active = false;
        }
      });

      if (this.refs.resonanceBeam && this.refs.resonanceBeam.material.opacity > 0.005) {
        this.refs.resonanceBeam.material.opacity *= Math.exp(-2.8 * dt);
        this.refs.resonanceBeam.rotation.y += dt * 2.2;
      }

      const speedBoost = 1 + this.resonancePower * 8.5;
      this.refs.rings.forEach((ring) => {
        ring.rotation.z += ring.userData.speed * dt * speedBoost;
        ring.rotation.y += ring.userData.speed * 0.28 * dt * speedBoost;
      });

      this.refs.pagodaRings.forEach((r) => {
        r.rotation.y += r.userData.speed * dt * (1 + this.resonancePower * 5);
      });
      if (this.refs.jadeCore) {
        const jc = this.refs.jadeCore;
        jc.group.position.y = jc.baseY + Math.sin(t * 2.1) * 0.55;
        jc.core.rotation.y += dt * (1.1 + this.resonancePower * 5);
        jc.ring1.rotation.z += dt * 1.4;
        jc.ring2.rotation.x -= dt * 1.1;
      }

      this.refs.swayingLanterns.forEach((piv) => {
        piv.rotation.z = Math.sin(t * 1.8 + piv.userData.phase) * 0.09;
        piv.rotation.x = Math.cos(t * 1.4 + piv.userData.phase) * 0.05;
      });
      this.refs.treesSway.forEach((foliage) => {
        const amp = foliage.userData.amp || 0.05;
        foliage.position.x = Math.sin(t * 1.55 + foliage.userData.phase) * amp;
        foliage.position.z = Math.cos(t * 1.2 + foliage.userData.phase) * amp * 0.6;
      });

      // 144Hz GPU Water & Waterfall Shader Time Updates
      if (this.refs.waterUniforms) {
        this.refs.waterUniforms.uTime.value = t;
      }
      for (let i = 0; i < this.refs.waterfallMats.length; i++) {
        this.refs.waterfallMats[i].uniforms.uTime.value = t;
      }

      // Expanding Water Ripple Rings on the Lotus Pond
      this.refs.ripples.forEach((rp) => {
        rp.userData.progress += dt * 0.34;
        if (rp.userData.progress > 1) rp.userData.progress = 0;
        const p = rp.userData.progress;
        const sc = 0.6 + p * 4.2;
        rp.scale.set(sc, sc, 1);
        rp.material.opacity = (1 - p) * 0.42;
      });

      // Articulated S-Wave Swimming Koi Fish
      this.refs.koiList.forEach((koi) => {
        const u = koi.userData;
        const a = t * u.speed + u.phase;
        const nx = u.cx + Math.cos(a) * u.rx;
        const nz = u.cz + Math.sin(a * 2) * u.rz * 0.55;
        const dx = nx - koi.position.x;
        const dz = nz - koi.position.z;
        koi.position.x = nx;
        koi.position.z = nz;
        koi.rotation.y = Math.atan2(dx, dz);

        if (u.parts) {
          const sw = Math.sin(t * u.swimFreq + u.phase);
          const sw2 = Math.sin(t * u.swimFreq + u.phase - 0.9);
          u.parts.tailMid.rotation.y = sw * 0.28;
          u.parts.tailFinPivot.rotation.y = sw2 * 0.42;
          u.parts.finL.rotation.z = Math.sin(t * u.swimFreq * 0.6 + u.phase) * 0.24;
          u.parts.finR.rotation.z = -Math.sin(t * u.swimFreq * 0.6 + u.phase) * 0.24;
        }
      });

      // Gently Bobbing Floating Outer Jade Islets
      this.refs.floatingIslets.forEach((ig) => {
        ig.position.y = ig.userData.baseY + Math.sin(t * 0.75 + ig.userData.phase) * 0.65;
      });

      // Soaring White Immortal Cranes with Realistic Wing Flapping
      this.refs.cranes.forEach((cr) => {
        const u = cr.userData;
        const a = t * u.speed + u.phase;
        const nx = Math.cos(a) * u.radius;
        const nz = Math.sin(a) * u.radius;
        const ny = u.height + Math.sin(t * 0.9 + u.phase) * 1.4;
        const dx = nx - cr.position.x;
        const dz = nz - cr.position.z;
        cr.position.set(nx, ny, nz);
        cr.rotation.y = Math.atan2(dx, dz);
        // Smooth wing beat (flapping + brief glide)
        const flap = Math.sin(t * 5.2 + u.phase) * 0.46;
        u.wingL.rotation.z = flap;
        u.wingR.rotation.z = -flap;
      });

      this.refs.lotuses.forEach((lt) => {
        lt.position.y = 0.29 + Math.sin(t * 2.0 + lt.userData.phase) * 0.035;
        lt.rotation.y += dt * 0.14;
      });

      if (this.refs.waterfallPoints) {
        const pos = this.refs.waterfallPoints.geometry.attributes.position;
        for (let i = 0; i < this.refs.waterfallData.length; i++) {
          const wd = this.refs.waterfallData[i];
          let y = pos.getY(i) - wd.speed * dt;
          if (y < -20) {
            y = 0.05;
            pos.setX(i, wd.side * (20.4 + Math.random() * 1.6));
            pos.setZ(i, wd.baseZ + (Math.random() - 0.5) * 0.8);
          } else {
            pos.setX(i, pos.getX(i) + wd.side * dt * 0.45);
          }
          pos.setY(i, y);
        }
        pos.needsUpdate = true;
      }

      this.refs.skyLanterns.forEach((lg) => {
        const u = lg.userData;
        lg.position.y += u.speedY * dt * (1 + this.resonancePower * 2.5);
        u.angle += u.drift * dt * 0.35;
        lg.position.x = Math.cos(u.angle) * u.radius + Math.sin(t + u.phase) * 0.4;
        lg.position.z = Math.sin(u.angle) * u.radius + Math.cos(t + u.phase) * 0.4;
        if (lg.position.y > 42) lg.position.y = -8;
      });

      if (this.refs.petals) {
        const pos = this.refs.petals.geometry.attributes.position;
        for (let i = 0; i < this.refs.petalData.length; i++) {
          const pd = this.refs.petalData[i];
          let x = pos.getX(i) + (pd.vx + Math.sin(t * 1.6 + pd.phase) * 0.55) * dt;
          let y = pos.getY(i) + pd.vy * dt;
          let z = pos.getZ(i) + Math.cos(t * 1.3 + pd.phase) * 0.45 * dt;
          if (y < -2 || x > 28) {
            x = -26 + Math.random() * 44;
            y = 22 + Math.random() * 8;
            z = (Math.random() - 0.5) * 48;
          }
          pos.setXYZ(i, x, y, z);
        }
        pos.needsUpdate = true;
      }

      this.refs.spiritWisps.forEach((w) => {
        const u = w.userData;
        const a = t * u.speed * (1 + this.resonancePower * 3) + u.phase;
        w.position.set(
          Math.cos(a) * u.radius,
          u.height + Math.sin(t * 2.2 + u.phase) * 2.2,
          Math.sin(a) * u.radius
        );
      });

      this.refs.smokePuffs.forEach((puff) => {
        puff.userData.progress += dt * 0.16;
        if (puff.userData.progress > 1) puff.userData.progress = 0;
        const p = puff.userData.progress;
        puff.position.y = 1.2 + p * 4.8;
        puff.position.x = Math.sin(t * 1.4 + puff.userData.phase) * p * 0.75;
        const sc = 0.55 + p * 1.45;
        puff.scale.set(sc, sc, 1);
        puff.material.opacity = Math.sin(p * Math.PI) * 0.36;
      });

      this.refs.clouds.forEach((c) => {
        c.userData.angle += c.userData.speed * dt;
        c.position.x = Math.cos(c.userData.angle) * c.userData.dist;
        c.position.z = Math.sin(c.userData.angle) * c.userData.dist;
      });
      if (this.refs.celestialHalo) {
        const pulse = 82 + Math.sin(t * 1.2) * 4 + this.resonancePower * 22;
        this.refs.celestialHalo.scale.set(pulse, pulse, 1);
      }
      if (this.refs.celestialRays) this.refs.celestialRays.rotation.z += dt * 0.12;
      if (this.refs.goldDust) this.refs.goldDust.rotation.y += dt * (0.045 + this.resonancePower * 0.25);

      this.renderer.render(this.scene, this.camera);
      this.updateHotspotPositions();
    },

    initFallback2D: function () {
      this.isFallback = true;
      const ctx = this.canvas.getContext('2d');
      const bgImg = new Image();
      bgImg.src = 'assets/images/ulis-chinese-pavilion.jpg';

      const resize = () => {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
      };
      resize();
      window.addEventListener('resize', resize);
      this.createHotspotDOM();
      const staticCoords = {
        gate: [0.5, 0.72],
        mainHall: [0.5, 0.42],
        library: [0.22, 0.45],
        showcase: [0.78, 0.45],
        reflection: [0.28, 0.68],
        contact: [0.72, 0.68],
      };

      const draw = () => {
        requestAnimationFrame(draw);
        const w = this.canvas.width;
        const h = this.canvas.height;
        ctx.clearRect(0, 0, w, h);
        if (bgImg.complete && bgImg.naturalWidth > 0) {
          const scale = Math.max(w / bgImg.naturalWidth, h / bgImg.naturalHeight);
          ctx.drawImage(bgImg, (w - bgImg.naturalWidth * scale) / 2, (h - bgImg.naturalHeight * scale) / 2, bgImg.naturalWidth * scale, bgImg.naturalHeight * scale);
        }
        this.refs.hotspots.forEach(({ el, landmark }) => {
          const [rx, ry] = staticCoords[landmark.id] || [0.5, 0.5];
          el.style.transform = `translate3d(${(rx * w).toFixed(1)}px, ${(ry * h).toFixed(1)}px, 0) translate(-50%, -100%)`;
          el.style.opacity = '1';
        });
      };
      draw();
    },
  };

  window.SceneEngine = SceneEngine;
})();
