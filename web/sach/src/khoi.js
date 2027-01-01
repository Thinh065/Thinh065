// Bộ vẽ khối: WebGL viết tay, không thư viện. Mọi bề mặt đều là ảnh vẽ, ở đây chỉ lo hình khối, ánh sáng và bóng đổ.
// Mỗi tấm (bìa, gáy, tờ giấy, quai) là một đường cong trong mặt phẳng x-z kéo dài theo chiều cao y (y hướng xuống).
export const NP = 65;                                                                                          // số điểm trên mỗi đường cong
// Hai chương trình: một để tô màu, một nhỏ gọn chỉ ghi bóng đổ. Tách riêng thì card đồ hoạ dịch nhanh hơn nhiều so với gộp chung
const VS = bong => `#version 300 es
precision highp float;
in vec3 a; in vec2 n2;
uniform vec4 P[${NP}]; uniform vec3 K; uniform float off, vong; uniform vec4 R; uniform mat4 M, ML; uniform sampler2D noi; uniform float nang;
out vec2 vUV; out vec3 vN, vP, vT; out vec4 vS; out float vU;
void main(){
  vec3 p, N, T;
  if(vong > .5){ float g = K.y + a.x * K.z, t = a.y * 6.2831853; vec2 c = vec2(cos(g), sin(g)); p = vec3(P[0].xy + c * (P[0].z + P[0].w * cos(t)), 0.); p = vec3(p.x, K.x + P[0].w * sin(t), p.y); N = vec3(c.x * cos(t), sin(t), c.y * cos(t)); T = vec3(-c.y, 0., c.x); vUV = vec2(a.y, a.x * 5.); }
  else { float f = a.x * float(${NP - 1}); int i = int(min(f, float(${NP - 2}))); vec4 q = mix(P[i], P[i + 1], f - float(i)); vec2 n = normalize(q.zw); T = vec3(n.y, 0., -n.x); float o = a.z * K.z + off; if(nang > 0. && dot(n2, n2) < .1) o += a.z * (textureLod(noi, mix(R.xy, R.zw, a.xy), 0.).r - .34) * nang;
    bool go = dot(n2, n2) > .1 && abs(nang) > 0.; vec2 gu = mix(R.xy, R.zw, a.xy) - n2 * vec2(.0042, .003);      // thành bên của hình nổi: nối mặt bìa lên tới đỉnh nẹp đồng, nhìn nghiêng không bị rỗng
    if(go) o = sign(nang) * (K.z + (a.z > 0. ? max(0., textureLod(noi, gu, 1.).r - .34) * abs(nang) : 0.));
    p = vec3(q.x + n.x * o, K.x + a.y * (K.y - K.x), q.y + n.y * o); vec3 B = vec3(n.x, 0., n.y);
    bool canh = dot(n2, n2) > .1; N = canh ? T * n2.x + vec3(0., n2.y, 0.) : B * (a.z < 0. ? -1. : 1.); vUV = canh ? vec2(mix(R.x, R.z, a.z * .5 + .5), mix(R.y, R.w, a.x + a.y)) : mix(R.xy, R.zw, a.xy); if(go) vUV = gu; }
  vN = N; vT = T; vP = p; vU = a.x; vS = ML * vec4(p + N * 3.5, 1.); gl_Position = ${bong ? 'ML' : 'M'} * vec4(p, 1.);
}`;
const FSB = `#version 300 es
precision highp float; in vec2 vUV; uniform sampler2D anh; void main(){ if(texture(anh, vUV).a < .5) discard; }`;
const FS = nhe => `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec2 vUV; in vec3 vN, vP, vT; in vec4 vS; in float vU;
uniform sampler2D anh, noi; uniform sampler2DShadow SM; uniform vec3 L, E, mau; uniform float kim, muc, cao, coNoi, lop, toi, tE, nang; uniform vec2 kich; uniform vec4 tro;
out vec4 ra;
const vec2 D[12] = vec2[](vec2(-.33,-.94),vec2(.52,-.77),vec2(-.81,-.41),vec2(.09,-.35),vec2(.89,-.18),vec2(-.42,.06),vec2(.41,.17),vec2(-.93,.33),vec2(-.13,.5),vec2(.73,.6),vec2(-.55,.8),vec2(.17,.95));
void main(){
  vec4 t = texture(anh, vUV); float al = clamp((t.a - .5) / max(fwidth(t.a), .02) + .5, 0., 1.); if(al < .02) discard;
  vec3 c = t.rgb / max(t.a, .01) * mau, N = normalize(vN), T = normalize(vT), V = normalize(E - vP); float nl = dot(N, L), bong = 1., canh = 1.;
  vec2 cw = vec2(textureSize(noi, 0)); float ld = max(0., log2(max(min(length(dFdx(vUV) * cw), length(dFdy(vUV) * cw)), 1e-4))), h = texture(noi, vUV).r * cao, dh = max(fwidth(h), .05);      // tính sẵn ngoài vòng lặp: bên trong chỉ đọc ảnh theo mức đã biết
  if(coNoi > .001){ float goc = nang > 0. ? h : muc;
    if(muc > 0.){ al = clamp((h - muc) / dh + .5, 0., 1.); if(al < .05) discard; if(h > muc + lop) canh = .62; }
    vec2 lu = vec2(dot(L, T), L.y) / kich / max(nl, .3) * 1.9; float ch = 0.; for(int j = 1; j < 7; j++){ float d = float(j) * 1.5; ch += clamp((textureLod(noi, vUV + lu * d, ld).r * cao - goc - d) * .6, 0., 1.); } bong *= 1. - min(ch * .3, .62) * coNoi;
    vec2 e = 1.6 / kich; float ml = nang > 0. ? .3 : 1., gx = textureLod(noi, vUV + vec2(e.x, 0.), ml).r - textureLod(noi, vUV - vec2(e.x, 0.), ml).r, gy = textureLod(noi, vUV + vec2(0., e.y), ml).r - textureLod(noi, vUV - vec2(0., e.y), ml).r; N = normalize(N - (T * gx + vec3(0., gy, 0.)) * cao * .2 * coNoi); nl = dot(N, L);
  }
  vec3 s = vS.xyz * .5 + .5; if(s.x > 0. && s.x < 1. && s.y > 0. && s.y < 1.){ float r = 0., q = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * 6.283; mat2 m = mat2(cos(q), sin(q), -sin(q), cos(q)); for(int i = 0; i < ${nhe ? 6 : 12}; i++) r += textureLod(SM, vec3(s.xy + m * D[i${nhe ? ' * 2' : ''}] * .0036, s.z - .0012), 0.); bong *= mix(1., r / ${nhe ? 6 : 12}., .85); }
  float d = max(nl, 0.) / tE, k = .46 + .2 * toi + (.54 - .12 * toi) * min(d, 1.3) * bong; vec3 a = mix(vec3(.80, .60, .50), vec3(1.), clamp(k * 1.15 - .1, 0., 1.)) * k;
  a *= mix(1., mix(.5, 1., smoothstep(0., .4, vU)), toi);
  if(kim > .01) a *= mix(.5, 1., smoothstep(.02, .62, abs(dot(normalize(vN), V))));      // da bìa: chỗ cong quay đi thì tối dần, nhìn ra độ tròn
  vec3 H = normalize(L + V); float sp = pow(max(dot(N, H), 0.), 38.) * bong; c = c * a * canh + vec3(1., .9, .68) * sp * kim;
  if(all(greaterThan(vUV, tro.xy)) && all(lessThan(vUV, tro.zw))) c *= 1.07;
  ra = vec4(c, al);
}`;

export function dungKhoi3D(canh, nhe = false) {                                                  // nhe: bản nhẹ cho điện thoại, ít điểm lưới và ít phép đọc bóng hơn
  const gl = canh.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const bien = (l, s) => { const o = gl.createShader(l); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const soan = (vs, fs) => { const ct = gl.createProgram(), a = bien(gl.VERTEX_SHADER, vs), b = bien(gl.FRAGMENT_SHADER, fs); gl.attachShader(ct, a); gl.attachShader(ct, b); gl.bindAttribLocation(ct, 0, 'a'); gl.bindAttribLocation(ct, 1, 'n2'); gl.linkProgram(ct); return { ct, a, b }; };
  const xong = ({ ct, a, b }) => { if (!gl.getProgramParameter(ct, gl.LINK_STATUS)) throw Error([a, b].map(x => gl.getShaderInfoLog(x)).join('') + gl.getProgramInfoLog(ct)); const U = { ct }; for (let i = 0; i < gl.getProgramParameter(ct, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(ct, i).name; U[n.replace('[0]', '')] = gl.getUniformLocation(ct, n); } return U; };
  const c1 = soan(VS(false), FS(nhe)), c2 = soan(VS(true), FSB); let U = null, UM, UB;             // gửi đi dịch ngay, tới lúc vẽ mới lấy kết quả, trong lúc đó ảnh vẫn tải song song
  const sanSang = () => { UB = xong(c2); gl.useProgram(UB.ct); gl.uniform1i(UB.anh, 0); UM = xong(c1); gl.useProgram(UM.ct); gl.uniform1i(UM.anh, 0); gl.uniform1i(UM.noi, 1); gl.uniform1i(UM.SM, 2); };
  const luoi = (dinh, chi) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dinh), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(chi), gl.STATIC_DRAW); return { v, n: chi.length }; };
  const o = (nx, ny, w) => { const d = [], c = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) d.push(i / nx, j / ny, w, 0, 0); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i; c.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); } return luoi(d, c); };
  // viền quanh tấm, tính bằng điểm ảnh của tranh (rộng w, cao h) để trùng khít đường bo trong tranh: từ y0 tới y1, mép ngoài ở x1, bo góc r. Phía gáy để hở vì nằm khuất. x1 = 0: chỉ có cạnh trên và cạnh dưới
  const vien = (w, h, { y0, y1, x1 = 0, r = 0 }) => { const d = [], c = []; let n = 0; const day = p => { p.forEach(([x, y, nx, ny], k) => { for (const s of [-1, 1]) d.push(x / w, y / h, s, nx, ny); if (k) c.push(n - 2, n - 1, n, n - 1, n + 1, n); n += 2; }); }, canh2 = (xa, ya, xb, yb, nx, ny) => Array.from({ length: 65 }, (_, k) => [xa + (xb - xa) * k / 64, ya + (yb - ya) * k / 64, nx, ny]), goc = (cx, cy, a0) => Array.from({ length: 11 }, (_, k) => { const a = a0 + k / 10 * Math.PI / 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.cos(a), Math.sin(a)]; });
    if (!x1) { day(canh2(0, y0, w, y0, 0, -1)); day(canh2(w, y1, 0, y1, 0, 1)); } else day([...canh2(0, y0, x1 - r, y0, 0, -1), ...goc(x1 - r, y0 + r, -Math.PI / 2), ...canh2(x1, y0 + r, x1, y1 - r, 1, 0), ...goc(x1 - r, y1 - r, 0), ...canh2(x1 - r, y1, 0, y1, 0, 1)]); return luoi(d, c); };
  const mat = { t: o(NP - 1, 1, 1), s: o(NP - 1, 1, -1), vong: o(64, 12, 0), tm: nhe ? o(140, 210, 1) : o(260, 380, 1), sm: nhe ? o(140, 210, -1) : o(260, 380, -1) }, an = gl.getExtension('EXT_texture_filter_anisotropic'), muc = an ? Math.min(nhe ? 4 : 12, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 1;
  const nap = (nguon, { xam = false, lap = false, cu } = {}) => { const t = cu || gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !xam); if (xam) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, nguon); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, nguon); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const w = lap ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); if (muc > 1) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, muc); return t; };
  const CS = nhe ? 1024 : 2048, bd = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, bd); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, CS, CS); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const kb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, kb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, bd, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.enable(gl.DEPTH_TEST); const den = nap(new ImageData(1, 1), { xam: true });
  const buoc = (d, bong) => {
    if (bong && d.koBong) return; gl.uniform4fv(U.P, d.P); gl.uniform3f(U.K, d.y0, d.y1, d.day || 0); gl.uniform1f(U.off, d.off || 0); gl.uniform1f(U.vong, d.vong ? 1 : 0); gl.uniform1f(U.nang, bong ? 0 : d.nang || 0); gl.uniform4fv(U.R, d.R); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, d.anh);
    if (!bong) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, d.noi || den); gl.uniform1f(U.coNoi, d.noi ? d.coNoi : 0); gl.uniform1f(U.muc, d.muc || 0); gl.uniform1f(U.lop, d.lop || 0); gl.uniform1f(U.cao, d.cao || 0); gl.uniform1f(U.kim, d.kim || 0); gl.uniform1f(U.toi, d.toi || 0); gl.uniform2fv(U.kich, d.kich || [1, 1]); gl.uniform3fv(U.mau, d.mau || [1, 1, 1]); gl.uniform4fv(U.tro, d.tro || [2, 2, 2, 2]); }
    const m = typeof d.mat !== 'string' ? d.mat : mat[bong && d.nang ? d.mat[0] : d.mat]; gl.bindVertexArray(m.v); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0);
  };
  // ds: danh sách tấm; M: ma trận nhìn; ML: ma trận nắng; L: hướng nắng, E: mắt (toạ độ sổ)
  const ve = (ds, { M, ML, L, E, nz }, yen = false) => {                                // yen: hình khối không đổi so với khung trước thì dùng lại bóng cũ
    if (!UM) sanSang(); if (!yen) { U = UB; gl.useProgram(U.ct); gl.uniformMatrix4fv(U.ML, false, ML);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.bindFramebuffer(gl.FRAMEBUFFER, kb); gl.viewport(0, 0, CS, CS); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); for (const d of ds) buoc(d, true); gl.disable(gl.POLYGON_OFFSET_FILL); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canh.width, canh.height); gl.clearColor(5 / 255, 4 / 255, 3 / 255, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, bd); U = UM; gl.useProgram(U.ct); gl.uniformMatrix4fv(U.M, false, M); gl.uniformMatrix4fv(U.ML, false, ML); gl.uniform3fv(U.L, L); gl.uniform3fv(U.E, E); gl.uniform1f(U.tE, nz); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); for (const d of ds) buoc(d, false);
  };
  return { gl, nap, vien, ve };
}
