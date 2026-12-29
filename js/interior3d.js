/* ==========================================================================
   3D INTERIOR EXHIBITION HALL MODULE (BIA ĐÁ & TƯỜNG TRƯNG BÀY)
   Extends window.SceneEngine with:
   - Direct 3D Raycasting on Exterior Buildings (click any building to Zoom-In!)
   - Cinematic Zoom-In / Zoom-Out Portal Transition
   - Grand 3D Interior Scholar Chamber:
     * 3 Carved Imperial Stone Steles (Bia Đá / 石碑) on marble cloud pedestals
     * 3 Illuminated Wall Exhibition Panels (Tường Trưng Bày / 展壁) on Left/Back/Right walls
     * Supports live trilingual carved text + high-res gallery paintings
     * Click any Stone Stele or Wall Exhibit to inspect & open full Scroll/Panel!
   ========================================================================== */

(function () {
  if (!window.SceneEngine) return;
  const SE = window.SceneEngine;

  SE.interiorState = {
    currentBuilding: null,
    steles: [],
    wallDisplays: [],
    exhibitsData: [],
    interiorHotspots: [],
    motes: null,
    interiorLanterns: [],
    interiorLights: [],
    raycaster: null,
    mouseNDC: null,
    clickableBuildings: [],
    clickableExhibits: [],
    hoveredExhibit: null,
    onBuildingEnterRequest: null,
    onExhibitActivate: null,
    textureLoader: null,
    lastHoverMs: 0,
  };

  /* ---------- Doorway Zoom-In Target Coordinates for Each Exterior Building ---------- */
  const DOORWAY_TARGETS = {
    mainHall: { theta: 0.0, phi: 1.44, radius: 9.5, lookAt: [0, 3.6, 2.2] },
    library: { theta: -0.35, phi: 1.38, radius: 9.5, lookAt: [-14.2, 3.8, -1.5] },
    showcase: { theta: 0.35, phi: 1.38, radius: 9.5, lookAt: [14.2, 3.8, -1.5] },
    reflection: { theta: -0.25, phi: 1.42, radius: 8.5, lookAt: [-9.8, 2.8, 10.6] },
    contact: { theta: 0.25, phi: 1.42, radius: 8.5, lookAt: [9.8, 2.8, 10.6] },
  };

  /* ---------- Word-Wrapping Helper for Crisp Canvas Stone Carving ---------- */
  function drawWrappedLines(ctx, text, x, startY, maxWidth, lineHeight, maxLines) {
    const words = String(text || '').split(/\s+/);
    let line = '';
    let y = startY;
    let count = 0;

    for (let i = 0; i < words.length; i++) {
      const test = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, y);
        line = words[i];
        y += lineHeight;
        count++;
        if (maxLines && count >= maxLines) return y;
      } else {
        line = test;
      }
    }
    if (line && (!maxLines || count < maxLines)) {
      ctx.fillText(line, x, y);
      y += lineHeight;
    }
    return y;
  }

  /* ---------- Helper: Draw Image with Cover Fit onto 2D Canvas ---------- */
  function drawCoverImg(ctx, img, x, y, w, h, focusY) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    const ir = iw / ih;
    const tr = w / h;
    let sx = 0, sy = 0, sw = iw, sh = ih;
    if (ir > tr) {
      sw = ih * tr;
      sx = (iw - sw) * 0.5;
    } else {
      sh = iw / tr;
      sy = (ih - sh) * (focusY != null ? focusY : 0.2);
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function drawContainImg(ctx, img, x, y, w, h) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    const scale = Math.min(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(img, x + (w - dw) * 0.5, y + (h - dh) * 0.5, dw, dh);
  }

  /* ---------- Procedural Engraved Stone Stele Texture (Bia Đá Tiến Sĩ 512x768 · Tông Hồng Dâu Mận – Vàng Đồng) ---------- */
  SE.createSteleTexture = function (data, isLight) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 768;
    const ctx = c.getContext('2d');
    const tex = this.prepTex(c);
    const thumbs = window.STELE_THUMBS || {};

    // Deep Plum-Slate Granite (Dark Mode) or Warm Rose-Charcoal Stone (Light Mode)
    const grad = ctx.createLinearGradient(0, 0, 0, 768);
    if (isLight) {
      grad.addColorStop(0, '#3D2732');
      grad.addColorStop(0.5, '#2E1E26');
      grad.addColorStop(1, '#24171D');
    } else {
      grad.addColorStop(0, '#271A21');
      grad.addColorStop(0.5, '#1D1318');
      grad.addColorStop(1, '#140E11');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 768);

    // Subtle chiseled stone speckles
    for (let i = 0; i < 900; i++) {
      const sx = (i * 83) % 512;
      const sy = (i * 151) % 768;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(242,201,217,0.04)' : 'rgba(0,0,0,0.14)';
      ctx.fillRect(sx, sy, 3, 3);
    }

    // Engraved Double Antique-Gold & Rose-Blush Frame
    ctx.strokeStyle = '#DFB569';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, 476, 732);
    ctx.strokeStyle = '#D77DA0';
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, 452, 708);

    // Top Rose-Plum Number Seal Stamp (1..5)
    ctx.fillStyle = '#9B2D58';
    ctx.fillRect(216, 46, 80, 76);
    ctx.strokeStyle = '#DFB569';
    ctx.lineWidth = 3;
    ctx.strokeRect(216, 46, 80, 76);
    ctx.fillStyle = '#FFFDFE';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 38px "Noto Serif", "Noto Serif SC", serif';
    ctx.fillText(data.seal || '1', 256, 85);

    // Special Crest + Campus Banner Rendering for Bia 1 (Trường ĐHQGHN & ULIS — thống nhất với PDF Bia 1)
    if (data.isSchoolLogo) {
      ctx.fillStyle = '#FFFDFE';
      ctx.fillRect(58, 134, 396, 128);
      ctx.strokeStyle = '#DFB569';
      ctx.lineWidth = 4;
      ctx.strokeRect(58, 134, 396, 128);
      ctx.fillStyle = '#ECD7DF';
      ctx.fillRect(254, 150, 4, 96);

      if (thumbs.logoVnu) {
        const imgV = new Image();
        imgV.onload = () => {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(70, 142, 174, 112);
          drawContainImg(ctx, imgV, 76, 146, 162, 104);
          tex.needsUpdate = true;
        };
        imgV.src = thumbs.logoVnu;
      }
      if (thumbs.logoUlis) {
        const imgU = new Image();
        imgU.onload = () => {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(268, 142, 174, 112);
          drawContainImg(ctx, imgU, 274, 146, 162, 104);
          tex.needsUpdate = true;
        };
        imgU.src = thumbs.logoUlis;
      }

      // Unified "I ❤ ULIS" Hero Banner right on Bia 1 (matching Bia 1 Drawer & PDF)
      ctx.fillStyle = '#2B1A23';
      ctx.fillRect(58, 274, 396, 162);
      ctx.strokeStyle = '#DFB569';
      ctx.lineWidth = 3;
      ctx.strokeRect(58, 274, 396, 162);
      if (thumbs.ulisBanner) {
        const imgB = new Image();
        imgB.onload = () => {
          drawCoverImg(ctx, imgB, 60, 276, 392, 158, 0.78);
          ctx.strokeStyle = '#DFB569';
          ctx.lineWidth = 3;
          ctx.strokeRect(58, 274, 396, 162);
          tex.needsUpdate = true;
        };
        imgB.src = thumbs.ulisBanner;
      }

      ctx.fillStyle = '#F2C9D9';
      ctx.font = 'bold 24px "Noto Serif", "Noto Serif SC", serif';
      let nextY = drawWrappedLines(ctx, data.title || '', 256, 472, 420, 32, 2);

      ctx.strokeStyle = 'rgba(223, 181, 105, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(76, nextY + 4);
      ctx.lineTo(436, nextY + 4);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#F6ECF0';
      ctx.font = '400 18px "Be Vietnam Pro", "Noto Serif SC", sans-serif';
      nextY += 28;
      (data.bullets || []).slice(0, 3).forEach((item) => {
        nextY = drawWrappedLines(ctx, '✦ ' + item, 54, nextY, 404, 24, 2);
        nextY += 6;
      });
    } else if (data.isPersonalProfile) {
      // Special Portrait Gallery Rendering for Bia 2 (Nghiêm Thị Hồng Nhung)
      ctx.fillStyle = '#F2C9D9';
      ctx.shadowColor = 'rgba(215, 125, 160, 0.45)';
      ctx.shadowBlur = 7;
      ctx.font = 'bold 31px "Noto Serif", "Noto Serif SC", serif';
      ctx.fillText(data.title || 'Nghiêm Thị Hồng Nhung', 256, 154);
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#DFB569';
      ctx.font = '600 15px "Be Vietnam Pro", sans-serif';
      ctx.fillText('NGÔN NGỮ TRUNG QUỐC · ULIS – VNU', 256, 186);

      // Center Featured Portrait Frame (nhung-1: cầm thư pháp chữ Hán)
      const drawPhotoSlot = (src, x, y, w, h, focusY) => {
        ctx.fillStyle = '#2B1A23';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#DFB569';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, w, h);
        if (src) {
          const im = new Image();
          im.onload = () => {
            drawCoverImg(ctx, im, x + 2, y + 2, w - 4, h - 4, focusY);
            ctx.strokeStyle = '#DFB569';
            ctx.lineWidth = 3;
            ctx.strokeRect(x, y, w, h);
            tex.needsUpdate = true;
          };
          im.src = src;
        }
      };

      // Main Hero Portrait (220x255) + 3 curated side/bottom portrait strip slots!
      drawPhotoSlot(thumbs.nhung1, 56, 208, 224, 276, 0.14);
      drawPhotoSlot(thumbs.nhung2, 294, 208, 162, 132, 0.16);
      drawPhotoSlot(thumbs.nhung4, 294, 352, 162, 132, 0.16);

      // Subtle rose-gold divider + highlights below the photo collage
      ctx.strokeStyle = 'rgba(223, 181, 105, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(64, 504);
      ctx.lineTo(448, 504);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#F6ECF0';
      ctx.font = '400 18.5px "Be Vietnam Pro", "Noto Serif SC", sans-serif';
      let py = 532;
      (data.bullets || []).slice(1, 4).forEach((item) => {
        py = drawWrappedLines(ctx, '✦ ' + item, 56, py, 400, 24, 2);
        py += 6;
      });
    } else {
      // Standard Stele (Bia 3, 4, 5)
      ctx.fillStyle = '#F2C9D9';
      ctx.shadowColor = 'rgba(215, 125, 160, 0.45)';
      ctx.shadowBlur = 7;
      ctx.font = 'bold 30px "Noto Serif", "Noto Serif SC", serif';
      let nextY = drawWrappedLines(ctx, data.title || '', 256, 174, 420, 40, 3);
      ctx.shadowBlur = 0;

      ctx.strokeStyle = 'rgba(223, 181, 105, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(76, nextY + 4);
      ctx.lineTo(436, nextY + 4);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#F6ECF0';
      ctx.font = '400 20px "Be Vietnam Pro", "Noto Serif SC", sans-serif';
      nextY += 34;
      const lines = data.bullets || [data.desc || ''];
      lines.slice(0, 4).forEach((item) => {
        nextY = drawWrappedLines(ctx, '✦ ' + item, 54, nextY, 404, 30, 3);
        nextY += 12;
      });
    }

    // Bottom Call-To-Action Engraved Strip (Rose-Plum)
    ctx.fillStyle = '#9B2D58';
    ctx.fillRect(58, 656, 396, 54);
    ctx.strokeStyle = '#DFB569';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(58, 656, 396, 54);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFDFE';
    ctx.font = '700 20px "Be Vietnam Pro", sans-serif';
    ctx.fillText(data.cta || 'Nhấp xem thông tin & PDF →', 256, 685);

    return tex;
  };

  /* ---------- Procedural Illuminated Wall Board Texture (Bảng Trưng Bày Trên Cao 6, 7, 8 · 768x480) ---------- */
  SE.createWallBoardTexture = function (data, isLight) {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 480;
    const ctx = c.getContext('2d');

    // Warm Blush-Cream (Light) or Deep Plum-Velvet (Dark)
    ctx.fillStyle = isLight ? '#FDF4F7' : '#21161C';
    ctx.fillRect(0, 0, 768, 480);

    // Ornate Rose-Plum & Antique Gold Gallery Border
    ctx.strokeStyle = isLight ? '#9B2D58' : '#DFB569';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, 740, 452);
    ctx.strokeStyle = isLight ? '#B88B44' : 'rgba(240, 139, 180, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, 716, 428);

    // Top Header Banner
    ctx.fillStyle = isLight ? 'rgba(155, 45, 88, 0.12)' : 'rgba(155, 45, 88, 0.36)';
    ctx.fillRect(28, 28, 712, 90);

    // Number Seal on Left (6, 7, 8)
    ctx.fillStyle = '#9B2D58';
    ctx.fillRect(46, 44, 58, 58);
    ctx.strokeStyle = '#DFB569';
    ctx.lineWidth = 2;
    ctx.strokeRect(46, 44, 58, 58);
    ctx.fillStyle = '#FFFDFE';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 30px "Noto Serif", "Noto Serif SC", serif';
    ctx.fillText(data.seal || '6', 75, 74);

    ctx.textAlign = 'left';
    ctx.fillStyle = isLight ? '#2A2125' : '#F2C9D9';
    ctx.font = 'bold 26px "Noto Serif", "Noto Serif SC", serif';
    drawWrappedLines(ctx, data.title || '', 120, 62, 604, 34, 2);

    // Content Bullets
    ctx.fillStyle = isLight ? '#53464C' : '#F6ECF0';
    ctx.font = '400 20px "Be Vietnam Pro", "Noto Serif SC", sans-serif';
    let y = 156;
    const bullets = data.bullets || [data.desc || ''];
    bullets.slice(0, 4).forEach((item) => {
      y = drawWrappedLines(ctx, '▸ ' + item, 52, y, 660, 30, 3);
      y += 10;
    });

    // Bottom CTA Ribbon
    ctx.fillStyle = '#9B2D58';
    ctx.fillRect(420, 396, 300, 44);
    ctx.strokeStyle = '#DFB569';
    ctx.lineWidth = 2;
    ctx.strokeRect(420, 396, 300, 44);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFDFE';
    ctx.font = '700 17px "Be Vietnam Pro", sans-serif';
    ctx.fillText(data.cta || 'Xem PDF & chi tiết →', 570, 420);

    return this.prepTex(c);
  };

  /* ---------- Procedural Văn Miếu Carved Stone Turtle Shell Texture + BumpMap ---------- */
  SE.createTurtleShellTextures = function () {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const b = document.createElement('canvas');
    b.width = 256;
    b.height = 256;
    const bctx = b.getContext('2d');

    // Ancient Văn Miếu Thanh Hóa blue-green weathered limestone patina
    ctx.fillStyle = '#5c6662';
    ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = '#888888';
    bctx.fillRect(0, 0, 256, 256);

    // Stone weathering speckle
    for (let i = 0; i < 600; i++) {
      const sx = (i * 59) % 256;
      const sy = (i * 113) % 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(210,220,210,0.07)' : 'rgba(25,32,28,0.12)';
      ctx.fillRect(sx, sy, 4, 3);
    }

    // Carved Hexagonal Carapace Plates (Vân lục giác mai rùa đá)
    const r = 24;
    const dx = r * 1.5;
    const dy = r * Math.sqrt(3);
    for (let row = -1; row < 8; row++) {
      for (let col = -1; col < 9; col++) {
        const cx = col * dx;
        const cy = row * dy + (col % 2 === 0 ? 0 : dy * 0.5);
        const drawHex = (g, rad, stroke, lw, fill) => {
          g.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2;
            const px = cx + Math.cos(a) * rad;
            const py = cy + Math.sin(a) * rad;
            if (k === 0) g.moveTo(px, py);
            else g.lineTo(px, py);
          }
          g.closePath();
          if (fill) { g.fillStyle = fill; g.fill(); }
          g.strokeStyle = stroke;
          g.lineWidth = lw;
          g.stroke();
        };
        drawHex(ctx, r - 2, 'rgba(28,34,30,0.68)', 3, 'rgba(105,116,108,0.35)');
        drawHex(ctx, r - 7, 'rgba(205,212,195,0.22)', 1.5, null);

        drawHex(bctx, r - 2, '#222222', 4, '#c8c8c8');
        drawHex(bctx, r - 7, '#f0f0f0', 2, null);
      }
    }

    // Outer scalloped carapace rim band
    ctx.strokeStyle = 'rgba(225, 210, 175, 0.35)';
    ctx.lineWidth = 5;
    ctx.strokeRect(4, 224, 248, 28);

    return {
      map: this.prepTex(c, 2, 2),
      bumpMap: this.prepTex(b, 2, 2),
    };
  };

  /* ---------- Procedural Văn Miếu Arched Stele Crown Relief (Trán Bia Mây & Mặt Trời) ---------- */
  SE.createSteleCrownTexture = function () {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#48504d';
    ctx.fillRect(0, 0, 512, 256);

    // Arched carved rim border
    ctx.strokeStyle = '#e5b856';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(256, 252, 236, Math.PI, 0);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(242, 212, 138, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(256, 252, 214, Math.PI, 0);
    ctx.stroke();

    // Central Radiant Sun/Moon Pearl (Mặt Trời / Nguyệt Châu Văn Miếu)
    const g = ctx.createRadialGradient(256, 152, 6, 256, 152, 54);
    g.addColorStop(0, '#fff2c2');
    g.addColorStop(0.55, '#e8b654');
    g.addColorStop(1, 'rgba(232,182,84,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(256, 152, 54, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f5cb6e';
    ctx.beginPath();
    ctx.arc(256, 152, 24, 0, Math.PI * 2);
    ctx.fill();

    // Symmetrical Swirling Carved Clouds flanking the Sun (Vân mây cổ điển)
    ctx.strokeStyle = '#e8c474';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    [-1, 1].forEach((side) => {
      [
        [68, 178, 124, 138, 176, 165],
        [96, 214, 152, 184, 198, 210],
        [135, 118, 172, 92, 202, 116],
      ].forEach(([dx1, y1, dx2, y2, dx3, y3]) => {
        ctx.beginPath();
        ctx.moveTo(256 + side * dx1, y1);
        ctx.quadraticCurveTo(256 + side * dx2, y2, 256 + side * dx3, y3);
        ctx.stroke();
      });
    });

    return this.prepTex(c);
  };

  /* ---------- Procedural Scaled Stone Skin Texture for Turtle Head, Neck, Legs & Tail ---------- */
  SE.createTurtleSkinTextures = function () {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const b = document.createElement('canvas');
    b.width = 128;
    b.height = 128;
    const bctx = b.getContext('2d');

    ctx.fillStyle = '#626c67';
    ctx.fillRect(0, 0, 128, 128);
    bctx.fillStyle = '#787878';
    bctx.fillRect(0, 0, 128, 128);

    // Subtle organic stone reptile scales & weathered creases
    for (let y = 0; y < 128; y += 12) {
      for (let x = 0; x < 128; x += 12) {
        const ox = x + ((y / 12) % 2) * 6;
        ctx.fillStyle = (x + y) % 24 === 0 ? 'rgba(135,148,138,0.34)' : 'rgba(42,48,44,0.22)';
        ctx.beginPath();
        ctx.arc(ox, y, 4.6, 0, Math.PI * 2);
        ctx.fill();

        bctx.fillStyle = '#d4d4d4';
        bctx.beginPath();
        bctx.arc(ox, y, 4.2, 0, Math.PI * 2);
        bctx.fill();
      }
    }
    return {
      map: this.prepTex(c, 2, 2),
      bumpMap: this.prepTex(b, 2, 2),
    };
  };

  /* ---------- Artisan-Sculpted Văn Miếu Stone Turtle (Đủ Mắt · Mũi · Miệng · Chân Móng · Đuôi) ---------- */
  SE.createStoneTurtlePedestal = function (shellMat, limbMat, plinthMat) {
    const THREE = window.THREE;
    const g = new THREE.Group();

    const darkCreaseMat = new THREE.MeshStandardMaterial({ color: 0x222624, roughness: 0.72, metalness: 0.08 });
    const eyeGlossMat = new THREE.MeshStandardMaterial({ color: 0x111413, roughness: 0.14, metalness: 0.35 });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xfff8e6 });
    const clawMat = new THREE.MeshStandardMaterial({ color: 0x8e958e, roughness: 0.52, metalness: 0.12 });

    // 1. Carved Stepped Stone Plinth Base (Bệ đá phẳng Văn Miếu)
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.28, 4.55), plinthMat);
    plinth.position.set(0, 0.14, 0.1);
    g.add(plinth);
    const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.08, 4.38), limbMat);
    plinthTrim.position.set(0, 0.3, 0.1);
    g.add(plinthTrim);

    // 2. Sculpted Domed Hexagonal Carapace (Mai Rùa Đá) + Scalloped Margin Rim
    const carapace = new THREE.Mesh(
      new THREE.SphereGeometry(1.48, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
      shellMat
    );
    carapace.scale.set(1.06, 0.72, 1.32);
    carapace.position.set(0, 0.44, -0.05);
    g.add(carapace);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.68, 0.22, 18), limbMat);
    rim.scale.set(1.04, 1, 1.28);
    rim.position.set(0, 0.48, -0.05);
    g.add(rim);

    // 16 Subtle Scalloped Margin Scute Bosses around the Carapace Skirt (Diềm mai khía đốt)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const boss = new THREE.Mesh(new THREE.SphereGeometry(0.15, 7, 6), shellMat);
      boss.scale.set(1.2, 0.65, 1.2);
      boss.position.set(Math.sin(a) * 1.63, 0.47, -0.05 + Math.cos(a) * 2.08);
      g.add(boss);
    }

    // Underbelly Plastron (Yếm rùa đá)
    const belly = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.28, 0.22, 14), limbMat);
    belly.scale.set(1.0, 1, 1.22);
    belly.position.set(0, 0.36, -0.05);
    g.add(belly);

    // 3. Lotus-Framed Carved Saddle Slot atop Turtle's Back (Bệ mộng giữ chân bia đá)
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.34, 0.76), plinthMat);
    saddle.position.set(0, 1.46, -0.05);
    g.add(saddle);

    // 4. SCULPTED CURVED NECK WITH SKIN FOLDS & DETAILED HEAD (ĐỦ MẮT · MŨI · MIỆNG!)
    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.56, 1.32),
      new THREE.Vector3(0, 0.66, 1.68),
      new THREE.Vector3(0, 0.88, 2.02),
      new THREE.Vector3(0, 1.0, 2.26),
    ]);
    const neckTube = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 10, 0.32, 10, false), limbMat);
    neckTube.scale.set(1.06, 0.92, 1);
    g.add(neckTube);

    // 3 Carved Stone Neck Skin Collar Folds (Nếp da cổ rùa cổ điển)
    [0.22, 0.48, 0.72].forEach((t, idx) => {
      const pt = neckCurve.getPointAt(t);
      const fold = new THREE.Mesh(new THREE.TorusGeometry(0.34 - idx * 0.015, 0.045, 6, 12), limbMat);
      fold.position.copy(pt);
      fold.rotation.x = Math.PI * 0.14;
      g.add(fold);
    });

    // Head Group (Positioned gracefully at end of neck, facing viewer!)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.03, 2.34);

    // Main Cranium / Upper Head Dome
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), limbMat);
    cranium.scale.set(0.98, 0.76, 1.24);
    headGroup.add(cranium);

    // Sculpted Cheek & Ear-Bosses (Gò má uy nghi)
    [-0.31, 0.31].forEach((cx) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 8), limbMat);
      cheek.scale.set(0.85, 0.78, 1.15);
      cheek.position.set(cx, -0.05, 0.04);
      headGroup.add(cheek);
    });

    // Sculpted Snout Bridge (Sống mũi & mõm rùa)
    const upperSnout = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), limbMat);
    upperSnout.scale.set(1.06, 0.66, 1.25);
    upperSnout.position.set(0, -0.02, 0.36);
    headGroup.add(upperSnout);

    // TWIN SCULPTED NOSTRILS (Hai lỗ mũi rõ nét trên chóp mũi!)
    [-0.085, 0.085].forEach((nx) => {
      const nostrilRim = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.012, 6, 10), limbMat);
      nostrilRim.position.set(nx, 0.03, 0.635);
      nostrilRim.rotation.y = nx < 0 ? -0.32 : 0.32;
      headGroup.add(nostrilRim);

      const nostrilHole = new THREE.Mesh(new THREE.SphereGeometry(0.028, 7, 7), darkCreaseMat);
      nostrilHole.position.set(nx, 0.03, 0.63);
      headGroup.add(nostrilHole);
    });

    // DETAILED EYES: Brow Ridges + Upper/Lower Eyelids + Glossy Pupils + Specular Glint (Đôi mắt có hồn!)
    [-1, 1].forEach((side) => {
      const ex = side * 0.275;
      // Sculpted Brow Ridge (Cung mày nổi)
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.055, 0.2), limbMat);
      brow.position.set(ex * 0.96, 0.165, 0.2);
      brow.rotation.z = -side * 0.28;
      brow.rotation.y = side * 0.42;
      headGroup.add(brow);

      // Recessed Eye Socket + Upper/Lower Eyelid Rim
      const lidRim = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.026, 7, 12), limbMat);
      lidRim.position.set(ex, 0.08, 0.22);
      lidRim.rotation.y = side * 0.68;
      headGroup.add(lidRim);

      // Glossy Dark Jade Eyeball
      const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), eyeGlossMat);
      eyeball.position.set(ex * 0.99, 0.08, 0.215);
      headGroup.add(eyeball);

      // Subtle White Catchlight Dot
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), glintMat);
      glint.position.set(ex + side * 0.045, 0.105, 0.265);
      headGroup.add(glint);
    });

    // CARVED SERENE MOUTH, UPPER LIP BEAK & LOWER JAW (Miệng mỉm cười hiền hòa & hàm dưới!)
    const lowerJaw = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), limbMat);
    lowerJaw.scale.set(0.98, 0.48, 1.22);
    lowerJaw.position.set(0, -0.17, 0.26);
    headGroup.add(lowerJaw);

    // Carved Curved Mouth Crease (Đường miệng uốn cong hiền hòa quanh 2 bên má)
    const mouthCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.27, -0.09, 0.16),
      new THREE.Vector3(-0.18, -0.125, 0.46),
      new THREE.Vector3(0.0, -0.11, 0.59),
      new THREE.Vector3(0.18, -0.125, 0.46),
      new THREE.Vector3(0.27, -0.09, 0.16),
    ]);
    const mouthLine = new THREE.Mesh(
      new THREE.TubeGeometry(mouthCurve, 14, 0.024, 6, false),
      darkCreaseMat
    );
    headGroup.add(mouthLine);

    g.add(headGroup);

    // 5. FOUR DETAILED SCULPTED LEGS WITH JOINTS, PADS & 5 SHARP CLAWS EACH (Chân khớp & Móng vuốt sắc nét!)
    const legSpecs = [
      { sx: -1, sz: 1, x: -1.16, z: 1.06, yaw: 0.46 },   // Front-Left
      { sx: 1, sz: 1, x: 1.16, z: 1.06, yaw: -0.46 },    // Front-Right
      { sx: -1, sz: -1, x: -1.14, z: -1.12, yaw: 2.58 }, // Back-Left
      { sx: 1, sz: -1, x: 1.14, z: -1.12, yaw: -2.58 },  // Back-Right
    ];

    legSpecs.forEach((ls) => {
      const lg = new THREE.Group();
      lg.position.set(ls.x, 0.34, ls.z);
      lg.rotation.y = ls.yaw;

      // Upper Thigh / Shoulder Bulge tucked under carapace
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.32, 9, 8), limbMat);
      shoulder.scale.set(1.0, 0.85, 1.2);
      shoulder.position.set(0, 0.24, -0.14);
      lg.add(shoulder);

      // Sturdy Forearm / Shin Column with Elbow Joint
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.29, 0.44, 10), limbMat);
      shin.position.set(0, 0.18, 0.06);
      shin.rotation.x = 0.22;
      lg.add(shin);

      // Broad Flattened Foot Pad planted firmly on the plinth
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 0.16, 10), limbMat);
      foot.scale.set(1.08, 1.0, 1.24);
      foot.position.set(0, 0.06, 0.18);
      lg.add(foot);

      // 5 Sculpted Curved Stone Claws / Toes fanning forward from each foot!
      const clawCount = 5;
      for (let c = 0; c < clawCount; c++) {
        const frac = (c / (clawCount - 1)) - 0.5; // -0.5 .. +0.5
        const spreadAng = frac * 1.15;
        const toePivot = new THREE.Group();
        toePivot.position.set(Math.sin(spreadAng) * 0.27, 0.05, 0.2 + Math.cos(spreadAng) * 0.26);
        toePivot.rotation.y = spreadAng;

        // Knuckle / Toe Base
        const knuckle = new THREE.Mesh(new THREE.SphereGeometry(0.068, 7, 6), limbMat);
        toePivot.add(knuckle);

        // Curved Tapered Stone Claw Tip gripping the plinth
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 6), clawMat);
        claw.rotation.x = Math.PI * 0.56;
        claw.position.set(0, -0.025, 0.11);
        toePivot.add(claw);

        lg.add(toePivot);
      }

      g.add(lg);
    });

    // 6. SCULPTED CURVED SEGMENTED STONE TAIL (Đuôi Rùa uốn cong có đốt vảy!)
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.46, -1.78),
      new THREE.Vector3(0.08, 0.4, -2.06),
      new THREE.Vector3(0.28, 0.36, -2.28),
      new THREE.Vector3(0.55, 0.34, -2.32),
    ]);
    const tailSegs = 12;
    const tailGeo = new THREE.TubeGeometry(tailCurve, tailSegs, 1, 8, false);
    const tPos = tailGeo.attributes.position;
    const tCenter = new THREE.Vector3();
    for (let i = 0; i <= tailSegs; i++) {
      const t = i / tailSegs;
      tailCurve.getPointAt(t, tCenter);
      const rad = 0.2 * (1 - t * 0.82); // Smooth natural taper from base to pointed tip!
      for (let j = 0; j <= 8; j++) {
        const vi = i * 9 + j;
        if (vi >= tPos.count) continue;
        tPos.setXYZ(
          vi,
          tCenter.x + (tPos.getX(vi) - tCenter.x) * rad,
          tCenter.y + (tPos.getY(vi) - tCenter.y) * rad,
          tCenter.z + (tPos.getZ(vi) - tCenter.z) * rad
        );
      }
    }
    tailGeo.computeVertexNormals();
    g.add(new THREE.Mesh(tailGeo, limbMat));

    // Carved Tail Ridge Rings (Khía đốt trên sống đuôi)
    [0.25, 0.5, 0.72].forEach((tt, idx) => {
      const pt = tailCurve.getPointAt(tt);
      const ridge = new THREE.Mesh(new THREE.SphereGeometry(0.12 - idx * 0.025, 6, 6), shellMat);
      ridge.scale.set(0.8, 0.55, 1.1);
      ridge.position.set(pt.x, pt.y + 0.07 - idx * 0.015, pt.z);
      g.add(ridge);
    });

    return g;
  };

  /* ---------- Build the Grand 3D Interior Scholar Exhibition Hall ---------- */
  SE.initInteriorModule = function (mat) {
    const THREE = window.THREE;
    const st = this.interiorState;
    st.raycaster = new THREE.Raycaster();
    st.mouseNDC = new THREE.Vector2();
    st.textureLoader = new THREE.TextureLoader();

    // Collect clickable meshes from all 5 exterior buildings!
    st.clickableBuildings = [];
    Object.keys(this.buildingGroups || {}).forEach((bId) => {
      const grp = this.buildingGroups[bId];
      if (!grp) return;
      grp.traverse((child) => {
        if (child.isMesh) {
          child.userData.buildingId = bId;
          st.clickableBuildings.push(child);
        }
      });
    });

    // Construct Interior Chamber Group (hidden until user enters a building!)
    const hall = new THREE.Group();
    hall.visible = false;
    this.interiorGroup = hall;
    this.scene.add(hall);

    const W = 32;
    const H = 13.4;
    const D = 26;

    // Rose-Plum Royal Carpet Material matching NMCMS_3 palette
    const roseCarpetMat = new THREE.MeshStandardMaterial({
      color: 0x9b2d58,
      roughness: 0.72,
      metalness: 0.08,
    });
    const roseFrameMat = new THREE.MeshStandardMaterial({
      color: 0x8e1f48,
      roughness: 0.48,
      metalness: 0.16,
    });

    // 1. Polished Stone Floor & Rose-Plum Ceremonial Carpet Runner
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mat.courtyardFloor);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    hall.add(floor);

    const carpet = new THREE.Mesh(new THREE.PlaneGeometry(4.4, D - 4), roseCarpetMat);
    carpet.rotation.x = -Math.PI / 2;
    carpet.position.set(0, 0.03, 0.5);
    hall.add(carpet);

    [-2.35, 2.35].forEach((cx) => {
      const trim = new THREE.Mesh(new THREE.PlaneGeometry(0.18, D - 4), mat.gold);
      trim.rotation.x = -Math.PI / 2;
      trim.position.set(cx, 0.04, 0.5);
      hall.add(trim);
    });

    // 2. Perimeter Palace Walls (Back, Left, Right, Front Entry Wall)
    const wallBack = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat.palaceWall);
    wallBack.position.set(0, H / 2, -D / 2);
    hall.add(wallBack);

    const wallLeft = new THREE.Mesh(new THREE.PlaneGeometry(D, H), mat.palaceWall);
    wallLeft.rotation.y = Math.PI / 2;
    wallLeft.position.set(-W / 2, H / 2, 0);
    hall.add(wallLeft);

    const wallRight = new THREE.Mesh(new THREE.PlaneGeometry(D, H), mat.palaceWall);
    wallRight.rotation.y = -Math.PI / 2;
    wallRight.position.set(W / 2, H / 2, 0);
    hall.add(wallRight);

    const wallFront = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat.palaceWall);
    wallFront.rotation.y = Math.PI;
    wallFront.position.set(0, H / 2, D / 2);
    hall.add(wallFront);

    // Decorative Front Exit Moon-Door Archway behind camera
    const exitDoor = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 5.2), mat.palaceDoor);
    exitDoor.rotation.y = Math.PI;
    exitDoor.position.set(0, 2.6, D / 2 - 0.08);
    hall.add(exitDoor);

    // 3. Coffered Timber Ceiling + Crossbeams (Trần gỗ kẻ truyền)
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mat.deepWood);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = H;
    hall.add(ceiling);

    for (let z = -8; z <= 8; z += 4) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(W - 0.6, 0.45, 0.45), mat.solidRed);
      beam.position.set(0, H - 0.25, z);
      hall.add(beam);
      const goldLine = new THREE.Mesh(new THREE.BoxGeometry(W - 0.8, 0.1, 0.52), mat.gold);
      goldLine.position.set(0, H - 0.5, z);
      hall.add(goldLine);
    }

    // 4. 8 Vermilion Lacquered Interior Columns with Carved Marble Drum Bases (Widened for 5 Steles)
    [
      [-14.2, -10.5], [14.2, -10.5],
      [-14.2, -3.5], [14.2, -3.5],
      [-14.2, 3.5], [14.2, 3.5],
      [-14.2, 10.5], [14.2, 10.5],
    ].forEach(([cx, cz]) => {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.5, 10), mat.marblePlain);
      base.position.set(cx, 0.25, cz);
      hall.add(base);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, H - 0.8, 12), mat.lacquerRed);
      col.position.set(cx, H / 2, cz);
      hall.add(col);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 0.95), mat.gold);
      cap.position.set(cx, H - 0.55, cz);
      hall.add(cap);
    });

    // 5. 4 Hanging Silk Palace Lanterns + Warm Gallery Lighting
    [
      [-6.5, H - 0.8, -4.5], [6.5, H - 0.8, -4.5],
      [-6.5, H - 0.8, 4.5], [6.5, H - 0.8, 4.5],
    ].forEach(([lx, ly, lz], i) => {
      const piv = new THREE.Group();
      piv.position.set(lx, ly, lz);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 5), mat.gold);
      cord.position.y = -0.7;
      piv.add(cord);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.52, 12, 10), mat.lanternMat);
      globe.scale.set(1, 1.25, 1);
      globe.position.y = -1.75;
      piv.add(globe);
      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 0.65, 6), mat.gold);
      tassel.position.y = -2.55;
      piv.add(tassel);
      piv.userData = { phase: i * 1.4 };
      hall.add(piv);
      st.interiorLanterns.push(piv);
    });

    const mainIndLight = new THREE.PointLight(0xffe0aa, 1.85, 34);
    mainIndLight.position.set(0, H - 2.2, 1.5);
    hall.add(mainIndLight);
    const backIndLight = new THREE.PointLight(0xffcf82, 1.45, 28);
    backIndLight.position.set(0, H - 2.4, -7.8);
    hall.add(backIndLight);
    st.interiorLights = [mainIndLight, backIndLight];

    // 6. FIVE VĂN MIẾU – QUỐC TỬ GIÁM STONE TURTLE STELES (5 BIA ĐÁ RÙA — THÊM 2 BIA 2 BÊN!)
    // Exact User Order:
    // index 0 = Bia 1 (CENTER — Logo Trường VNU & ULIS)
    // index 1 = Bia 2 (RIGHT 1 — Portfolio_Hong_Nhung)
    // index 2 = Bia 3 (RIGHT 2 — BT Bài 1, mới thêm bên phải)
    // index 3 = Bia 4 (LEFT 1  — BT Bài 2)
    // index 4 = Bia 5 (LEFT 2  — BT Bài 3, mới thêm bên trái)
    const steleLayouts = [
      { x: 0,    z: -5.4, rotY: 0,     scale: 1.04 }, // Bia 1: Chính giữa (Logo trường)
      { x: 5.0,  z: -4.1, rotY: -0.22, scale: 0.95 }, // Bia 2: Bên phải 1
      { x: 9.8,  z: -1.6, rotY: -0.46, scale: 0.91 }, // Bia 3: Bên phải 2 (mới thêm)
      { x: -5.0, z: -4.1, rotY: 0.22,  scale: 0.95 }, // Bia 4: Bên trái 1
      { x: -9.8, z: -1.6, rotY: 0.46,  scale: 0.91 }, // Bia 5: Bên trái 2 (mới thêm)
    ];

    // Shared Văn Miếu Limestone Materials (144Hz-friendly zero duplication!)
    const turtleTex = this.createTurtleShellTextures();
    const turtleShellMat = new THREE.MeshStandardMaterial({
      map: turtleTex.map,
      bumpMap: turtleTex.bumpMap,
      bumpScale: 0.09,
      roughness: 0.78,
      metalness: 0.06,
    });
    const turtleSkinTex = this.createTurtleSkinTextures();
    const turtleLimbMat = new THREE.MeshStandardMaterial({
      map: turtleSkinTex.map,
      bumpMap: turtleSkinTex.bumpMap,
      bumpScale: 0.065,
      roughness: 0.78,
      metalness: 0.05,
    });
    const turtlePlinthMat = new THREE.MeshStandardMaterial({
      map: mat.marble.map,
      bumpMap: mat.marble.bumpMap,
      bumpScale: 0.05,
      color: 0x7c847f,
      roughness: 0.8,
    });
    const crownReliefMat = new THREE.MeshStandardMaterial({
      map: this.createSteleCrownTexture(),
      roughness: 0.65,
      metalness: 0.14,
      emissive: 0x261d0d,
      emissiveIntensity: 0.25,
    });
    const slabMat = new THREE.MeshStandardMaterial({ color: 0x272c30, roughness: 0.74, metalness: 0.12 });

    st.steles = [];
    st.clickableExhibits = [];

    steleLayouts.forEach((cfg, idx) => {
      const sg = new THREE.Group();
      sg.position.set(cfg.x, 0, cfg.z);
      sg.rotation.y = cfg.rotY;
      sg.scale.setScalar(cfg.scale);

      // Sculpted Văn Miếu Stone Turtle Pedestal carrying the Doctorate Stele!
      const turtle = this.createStoneTurtlePedestal(turtleShellMat, turtleLimbMat, turtlePlinthMat);
      sg.add(turtle);

      // Solid Dark Granite Stele Body seated cleanly into the Turtle's Back Saddle
      const slab = new THREE.Mesh(new THREE.BoxGeometry(2.45, 3.65, 0.38), slabMat);
      slab.position.set(0, 3.38, -0.05);
      sg.add(slab);

      // Authentic Arched Văn Miếu Stele Crown (Trán Bia Bán Nguyệt Chạm Mặt Trời & Mây)
      const crownBody = new THREE.Mesh(
        new THREE.CylinderGeometry(1.225, 1.225, 0.39, 20, 1, false, 0, Math.PI),
        turtleLimbMat
      );
      crownBody.rotation.z = Math.PI / 2;
      crownBody.rotation.y = Math.PI / 2;
      crownBody.position.set(0, 5.2, -0.05);
      sg.add(crownBody);

      // Front Semi-Circular Carved Sun & Cloud Relief Plate on Stele Crown (Exact 0..1 UV mapping!)
      const crownFrontGeo = new THREE.CircleGeometry(1.2, 24, 0, Math.PI);
      const cfPos = crownFrontGeo.attributes.position;
      const cfUv = crownFrontGeo.attributes.uv;
      for (let k = 0; k < cfPos.count; k++) {
        cfUv.setXY(k, (cfPos.getX(k) / 1.2) * 0.5 + 0.5, cfPos.getY(k) / 1.2);
      }
      cfUv.needsUpdate = true;
      const crownFront = new THREE.Mesh(crownFrontGeo, crownReliefMat);
      crownFront.position.set(0, 5.2, 0.155);
      sg.add(crownFront);

      // Carved Engraved Front Face (Updated dynamically per building & language!)
      const faceMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.5,
        metalness: 0.12,
        emissive: 0x332814,
        emissiveIntensity: 0.35,
      });
      const faceMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.26, 3.4), faceMat);
      faceMesh.position.set(0, 3.38, 0.155);
      faceMesh.userData.exhibitIndex = idx;
      sg.add(faceMesh);

      // Highlight Border Mesh (lights up when hovered!)
      const frameBorder = new THREE.Mesh(
        new THREE.BoxGeometry(2.56, 3.75, 0.32),
        new THREE.MeshBasicMaterial({ color: 0xffd573, wireframe: true, transparent: true, opacity: 0 })
      );
      frameBorder.position.set(0, 3.38, -0.05);
      sg.add(frameBorder);

      // Make both stele face, slab, and stone turtle clickable!
      slab.userData.exhibitIndex = idx;
      turtle.traverse((child) => {
        if (child.isMesh) {
          child.userData.exhibitIndex = idx;
          st.clickableExhibits.push(child);
        }
      });
      st.clickableExhibits.push(faceMesh, slab);

      hall.add(sg);
      st.steles.push({
        group: sg,
        faceMat,
        frameBorder,
        worldPos: [cfg.x, 6.7 * cfg.scale, cfg.z],
        camFocus: {
          theta: cfg.rotY,
          phi: 1.48,
          radius: 6.8,
          lookAt: [cfg.x, 3.25, cfg.z],
        },
      });
    });

    // 7. THREE UPPER WALL EXHIBITION STELES (CÁC BIA BÊN TRÊN TỪ TRÁI QUA PHẢI: 6 · 7 · 8)
    // index 5 = Bia 6 (Tường trên bên trái — BT Bài 4)
    // index 6 = Bia 7 (Tường trên chính giữa — BT Bài 5)
    // index 7 = Bia 8 (Tường trên bên phải — BT Bài 6)
    const wallLayouts = [
      { x: -W / 2 + 0.2, y: 6.5, z: -2.2, rotY: Math.PI / 2, w: 7.4, h: 4.4 },  // Bia 6: Trên bên trái
      { x: 0,            y: 9.5, z: -D / 2 + 0.2, rotY: 0,   w: 8.6, h: 4.5 },  // Bia 7: Trên chính giữa
      { x: W / 2 - 0.2,  y: 6.5, z: -2.2, rotY: -Math.PI / 2, w: 7.4, h: 4.4 }, // Bia 8: Trên bên phải
    ];

    st.wallDisplays = [];
    wallLayouts.forEach((cfg, wIdx) => {
      const exhibitIndex = 5 + wIdx; // Indices 5, 6, 7 (Bia 6, 7, 8)
      const wg = new THREE.Group();
      wg.position.set(cfg.x, cfg.y, cfg.z);
      wg.rotation.y = cfg.rotY;

      // Double Museum Frame (Rose-Plum + Antique Gold Inner Frame)
      const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(cfg.w + 0.56, cfg.h + 0.56, 0.18), roseFrameMat);
      wg.add(outerFrame);
      const innerFrame = new THREE.Mesh(new THREE.BoxGeometry(cfg.w + 0.24, cfg.h + 0.24, 0.22), mat.gold);
      wg.add(innerFrame);

      // Overhead Brass Gallery Picture-Light Bar
      const lightBar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, cfg.w * 0.55, 8), mat.gold);
      lightBar.rotation.z = Math.PI / 2;
      lightBar.position.set(0, cfg.h / 2 + 0.52, 0.55);
      wg.add(lightBar);

      // Display Canvas Surface
      const dispMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.42,
        metalness: 0.08,
        emissive: 0x22161d,
        emissiveIntensity: 0.28,
      });
      const dispMesh = new THREE.Mesh(new THREE.PlaneGeometry(cfg.w, cfg.h), dispMat);
      dispMesh.position.z = 0.13;
      dispMesh.userData.exhibitIndex = exhibitIndex;
      wg.add(dispMesh);

      const frameBorder = new THREE.Mesh(
        new THREE.BoxGeometry(cfg.w + 0.65, cfg.h + 0.65, 0.24),
        new THREE.MeshBasicMaterial({ color: 0xf08bb4, wireframe: true, transparent: true, opacity: 0 })
      );
      wg.add(frameBorder);

      outerFrame.userData.exhibitIndex = exhibitIndex;
      st.clickableExhibits.push(dispMesh, outerFrame);

      hall.add(wg);

      // Camera view cleanly facing each upper wall board
      const camPresets = [
        { theta: Math.PI / 2, phi: 1.48, radius: 9.8, lookAt: [-W / 2 + 1.5, 6.3, -2.2] },
        { theta: 0,           phi: 1.42, radius: 11.4, lookAt: [0, 9.2, -D / 2 + 1.5] },
        { theta: -Math.PI / 2, phi: 1.48, radius: 9.8, lookAt: [W / 2 - 1.5, 6.3, -2.2] },
      ];
      st.wallDisplays.push({
        group: wg,
        dispMat,
        frameBorder,
        worldPos: [
          cfg.x + (wIdx === 0 ? 0.6 : wIdx === 2 ? -0.6 : 0),
          cfg.y + cfg.h / 2 + 0.55,
          cfg.z + (wIdx === 1 ? 0.6 : 0),
        ],
        camFocus: camPresets[wIdx],
      });
    });

    // 8. Floating Golden Dust Motes Inside Hall
    const mCount = 90;
    const mPos = new Float32Array(mCount * 3);
    for (let i = 0; i < mCount; i++) {
      mPos[i * 3] = (Math.random() - 0.5) * (W - 4);
      mPos[i * 3 + 1] = 0.8 + Math.random() * (H - 2.2);
      mPos[i * 3 + 2] = (Math.random() - 0.5) * (D - 4);
    }
    const mGeo = new THREE.BufferGeometry();
    mGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
    st.motes = new THREE.Points(
      mGeo,
      new THREE.PointsMaterial({
        map: this.createGlowTexture('rgba(255,248,215,1)', 'rgba(255,205,100,0.55)', 'rgba(0,0,0,0)'),
        size: 0.42,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    hall.add(st.motes);
  };

  /* ---------- Populate the 5 Stone Steles (1..5) + 3 Upper Wall Displays (6..8) ---------- */
  SE.populateInteriorExhibits = function (exhibits) {
    const st = this.interiorState;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    st.exhibitsData = exhibits || [];

    // Update 5 Stone Steles (indices 0, 1, 2, 3, 4 -> Bia 1, 2, 3, 4, 5)
    st.steles.forEach((stele, idx) => {
      const data = st.exhibitsData[idx];
      if (!data) {
        stele.group.visible = false;
        return;
      }
      stele.group.visible = true;
      if (stele.faceMat.map) stele.faceMat.map.dispose();
      stele.faceMat.map = this.createSteleTexture(data, isLight);
      stele.faceMat.needsUpdate = true;
    });

    // Update 3 Upper Wall Displays (indices 5, 6, 7 -> Bia 6, 7, 8)
    st.wallDisplays.forEach((wall, wIdx) => {
      const data = st.exhibitsData[5 + wIdx];
      if (!data) {
        wall.group.visible = false;
        return;
      }
      wall.group.visible = true;

      if (wall.dispMat.map) wall.dispMat.map.dispose();
      wall.dispMat.map = this.createWallBoardTexture(
        {
          seal: data.seal,
          kicker: data.kicker || 'BẢNG TRƯNG BÀY',
          title: data.title,
          bullets: data.bullets || (data.caption ? [data.caption] : [data.pinLabel || '']),
          cta: data.cta || 'Xem PDF & chi tiết →',
        },
        isLight
      );
      wall.dispMat.emissive.setHex(isLight ? 0x1a1216 : 0x261720);
      wall.dispMat.needsUpdate = true;

      if (data.image && window.location.protocol !== 'file:') {
        st.textureLoader.load(
          data.image,
          (tex) => {
            tex.anisotropy = this.maxAniso;
            if (wall.dispMat.map) wall.dispMat.map.dispose();
            wall.dispMat.map = tex;
            wall.dispMat.emissive.setHex(0x111111);
            wall.dispMat.needsUpdate = true;
          },
          undefined,
          () => {}
        );
      }
    });

    // Adjust indoor lighting brightness smoothly for Light vs Dark mode
    if (st.interiorLights.length) {
      st.interiorLights[0].intensity = isLight ? 2.45 : 1.85;
      st.interiorLights[1].intensity = isLight ? 1.95 : 1.45;
    }

    this.rebuildInteriorHotspots();
  };

  SE.rebuildInteriorHotspots = function () {
    const layer = document.getElementById('hotspots-layer');
    if (!layer) return;
    const st = this.interiorState;

    st.interiorHotspots.forEach((h) => h.el.remove());
    st.interiorHotspots = [];

    this.refs.hotspots.forEach((h) => {
      h.el.style.display = this.inInterior ? 'none' : '';
    });

    if (!this.inInterior) return;

    st.exhibitsData.forEach((data, idx) => {
      const targetObj = idx < 5 ? st.steles[idx] : st.wallDisplays[idx - 5];
      if (!targetObj) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hotspot-pin';
      btn.innerHTML = `<span class="pin-badge">${data.seal || (idx + 1)}</span><span class="pin-label">${data.pinLabel || data.title}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.focusInteriorExhibit(idx);
        if (typeof st.onExhibitActivate === 'function') {
          st.onExhibitActivate(data, idx);
        }
      });
      layer.appendChild(btn);
      st.interiorHotspots.push({ el: btn, worldPos: targetObj.worldPos, idx });
    });
  };

  SE.focusInteriorExhibit = function (idx) {
    const st = this.interiorState;
    const targetObj = idx < 5 ? st.steles[idx] : st.wallDisplays[idx - 5];
    if (!targetObj) return;
    const c = targetObj.camFocus;
    this.orbit.autoRotate = false;
    this.orbit.dampingRate = 5.5;
    this.orbit.targetTheta = c.theta;
    this.orbit.targetPhi = c.phi;
    this.orbit.targetRadius = c.radius;
    this.orbit.targetLookAt = { x: c.lookAt[0], y: c.lookAt[1], z: c.lookAt[2] };
  };

  /* ---------- CINEMATIC ZOOM-IN ENTER INTERIOR TRANSITION ---------- */
  SE.enterInterior = function (buildingId, exhibits, onEntered) {
    if (this.isFallback || this.isTransitioning) return;
    const st = this.interiorState;
    const veil = document.getElementById('portal-veil');

    // Already inside another building? Quick refresh swap
    if (this.inInterior) {
      st.currentBuilding = buildingId;
      this.populateInteriorExhibits(exhibits);
      if (typeof onEntered === 'function') onEntered();
      return;
    }

    this.isTransitioning = true;
    const door = DOORWAY_TARGETS[buildingId] || DOORWAY_TARGETS.mainHall;

    // Phase 1: Dramatic Zoom-In swoop straight into the building doorway!
    this.orbit.autoRotate = false;
    this.orbit.dampingRate = 4.5;
    this.orbit.targetTheta = door.theta;
    this.orbit.targetPhi = door.phi;
    this.orbit.targetRadius = door.radius;
    this.orbit.targetLookAt = { x: door.lookAt[0], y: door.lookAt[1], z: door.lookAt[2] };

    setTimeout(() => {
      if (veil) veil.classList.add('active');
    }, 240);

    // Phase 2: Swap Exterior -> Interior Chamber cleanly behind golden portal veil
    setTimeout(() => {
      this.inInterior = true;
      st.currentBuilding = buildingId;
      if (this.exteriorGroup) this.exteriorGroup.visible = false;
      if (this.interiorGroup) this.interiorGroup.visible = true;

      // Reduce fog density indoors so walls and steles look razor-sharp
      if (this.scene && this.scene.fog) {
        this._savedFogDensity = this.scene.fog.density;
        this.scene.fog.density = 0.0022;
      }

      // Populate Stone Steles & Wall Galleries for this specific building
      this.populateInteriorExhibits(exhibits);

      // Position camera cleanly at the chamber entrance sweeping inward to view all 8 exhibits!
      this.orbit.theta = 0;
      this.orbit.phi = 1.48;
      this.orbit.radius = 16.5;
      this.orbit.lookAt = { x: 0, y: 4.2, z: -2.8 };

      this.orbit.dampingRate = 3.8;
      this.orbit.targetTheta = 0.04;
      this.orbit.targetPhi = 1.45;
      this.orbit.targetRadius = 14.2;
      this.orbit.targetLookAt = { x: 0, y: 4.3, z: -3.4 };

      if (typeof onEntered === 'function') onEntered();
    }, 580);

    // Phase 3: Reveal the Grand Interior Exhibition Hall!
    setTimeout(() => {
      if (veil) veil.classList.remove('active');
      this.orbit.dampingRate = 5.5;
      this.isTransitioning = false;
    }, 760);
  };

  /* ---------- CINEMATIC ZOOM-OUT EXIT INTERIOR TRANSITION ---------- */
  SE.exitInterior = function (onExited) {
    if (!this.inInterior || this.isTransitioning) return;
    const st = this.interiorState;
    const veil = document.getElementById('portal-veil');
    const prevBuilding = st.currentBuilding || 'mainHall';
    this.isTransitioning = true;

    // Step backward smoothly inside hall
    this.orbit.targetRadius = 15.2;
    if (veil) veil.classList.add('active');

    setTimeout(() => {
      this.inInterior = false;
      st.currentBuilding = null;
      if (this.interiorGroup) this.interiorGroup.visible = false;
      if (this.exteriorGroup) this.exteriorGroup.visible = true;

      // Restore exterior atmospheric fog
      if (this.scene && this.scene.fog && this._savedFogDensity) {
        this.scene.fog.density = this._savedFogDensity;
      }

      // Restore exterior hotspots & remove interior pins
      this.rebuildInteriorHotspots();

      // Swoop smoothly outward from the building doorway to heroic courtyard view
      const door = DOORWAY_TARGETS[prevBuilding] || DOORWAY_TARGETS.mainHall;
      this.orbit.theta = door.theta;
      this.orbit.phi = door.phi;
      this.orbit.radius = 16;
      this.orbit.lookAt = { x: door.lookAt[0], y: door.lookAt[1], z: door.lookAt[2] };
      this.focusLandmark(prevBuilding);

      if (typeof onExited === 'function') onExited();
    }, 360);

    setTimeout(() => {
      if (veil) veil.classList.remove('active');
      this.isTransitioning = false;
    }, 540);
  };

  /* ---------- 3D Raycasting (Hover & Click Buildings Outside OR Steles/Walls Inside) ---------- */
  SE.handleHoverRaycast = function (e) {
    const st = this.interiorState;
    if (!st.raycaster || !this.camera || this.isTransitioning) return;

    // Throttle hover raycast cleanly to ~30Hz (zero CPU cost at 144Hz render!)
    const now = performance.now();
    if (now - st.lastHoverMs < 32) return;
    st.lastHoverMs = now;

    // Only raycast when hovering directly on canvas
    if (e.target !== this.canvas) {
      this.canvas.style.cursor = 'grab';
      return;
    }

    st.mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    st.mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    st.raycaster.setFromCamera(st.mouseNDC, this.camera);

    if (this.inInterior) {
      const hits = st.raycaster.intersectObjects(st.clickableExhibits, false);
      const hitIdx = hits.length ? hits[0].object.userData.exhibitIndex : null;
      this.canvas.style.cursor = hitIdx !== null ? 'pointer' : 'grab';

      // Highlight hovered Stele (0..4) or Upper Wall Frame (5..7) border
      st.steles.forEach((s, i) => (s.frameBorder.material.opacity = hitIdx === i ? 0.85 : 0));
      st.wallDisplays.forEach((w, i) => (w.frameBorder.material.opacity = hitIdx === 5 + i ? 0.85 : 0));
    } else {
      const hits = st.raycaster.intersectObjects(st.clickableBuildings, false);
      this.canvas.style.cursor = hits.length ? 'pointer' : 'grab';
    }
  };

  SE.handleClickRaycast = function (e) {
    const st = this.interiorState;
    if (!st.raycaster || !this.camera || this.isTransitioning) return;

    st.mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    st.mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    st.raycaster.setFromCamera(st.mouseNDC, this.camera);

    if (this.inInterior) {
      const hits = st.raycaster.intersectObjects(st.clickableExhibits, false);
      if (hits.length) {
        const idx = hits[0].object.userData.exhibitIndex;
        const data = st.exhibitsData[idx];
        if (data) {
          this.focusInteriorExhibit(idx);
          if (typeof st.onExhibitActivate === 'function') {
            st.onExhibitActivate(data, idx);
          }
        }
      }
    } else {
      const hits = st.raycaster.intersectObjects(st.clickableBuildings, false);
      if (hits.length) {
        const bId = hits[0].object.userData.buildingId;
        if (bId && typeof st.onBuildingEnterRequest === 'function') {
          st.onBuildingEnterRequest(bId);
        }
      }
    }
  };

  /* ---------- Per-Frame 144Hz Interior Animation & Hotspot Projection ---------- */
  SE.updateInteriorFrame = function (dt, t) {
    const st = this.interiorState;
    st.interiorLanterns.forEach((piv) => {
      piv.rotation.z = Math.sin(t * 1.4 + piv.userData.phase) * 0.05;
    });
    if (st.motes) {
      st.motes.rotation.y += dt * 0.03;
      st.motes.position.y = Math.sin(t * 0.8) * 0.25;
    }
  };

  SE.updateInteriorHotspots = function () {
    const st = this.interiorState;
    if (!this.camera || !st.interiorHotspots.length || !this._projVec) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const v = this._projVec;

    for (let i = 0; i < st.interiorHotspots.length; i++) {
      const item = st.interiorHotspots[i];
      const el = item.el;
      const wp = item.worldPos;
      v.set(wp[0], wp[1], wp[2]);
      v.project(this.camera);

      if (v.z > 1) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }
      const sx = (v.x * 0.5 + 0.5) * w;
      const sy = (-v.y * 0.5 + 0.5) * h;
      const inSafe = sx > 60 && sx < w - 60 && sy > 125 && sy < h - 98;
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
      el.style.opacity = inSafe ? '1' : '0';
      el.style.pointerEvents = inSafe ? 'auto' : 'none';
    }
  };
})();
