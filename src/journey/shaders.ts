const INFLAMED = /* glsl */ `
  uniform vec2 uPatch[5];
  uniform vec2 uDisease;   // Crohn's, ulcerative colitis (0..1)
  uniform float uExtent;   // where colitis stops, measured along the route
  uniform float uEnd;
  float inflamed(float s, float t) {
    float edge = 0.55 * sin(t * 2.0 + s * 0.6) + 0.35 * sin(t * 3.0 - s);
    float c = 0.0;
    for (int i = 0; i < 5; i++)
      c = max(c, smoothstep(uPatch[i].x - 0.5, uPatch[i].x + 0.5, s + edge) * (1.0 - smoothstep(uPatch[i].y - 0.5, uPatch[i].y + 0.5, s + edge)));
    float u = smoothstep(uExtent - 0.6, uExtent + 0.6, s + edge * 0.5);
    return max(c * uDisease.x, u * uDisease.y);
  }
`;

export const VERT = /* glsl */ `
  attribute vec3 aC;
  attribute float aS, aT, aO;
  uniform float uTime, uSqueeze;
  varying vec3 vN, vV, vP;
  varying float vS, vT, vO, vI;
  ${INFLAMED}
  void main() {
    // peristalsis: a shallow ring of muscle travelling in the direction of flow
    float w = pow(max(0.0, cos(aS * 0.33 - uTime * 0.8)), 14.0);
    vec3 p = aC + (position - aC) * (1.0 - uSqueeze * w);
    vI = inflamed(aS, aT);
    p += normal * vI * 0.13 * (0.7 + 0.3 * sin(aS * 5.0 + aT * 4.0));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vN = normalMatrix * normal;
    vV = -mv.xyz;
    vP = p;
    vS = aS; vT = aT; vO = aO;
    gl_Position = projectionMatrix * mv;
  }
`;

const PALETTE = /* glsl */ `
  const vec3 PAGE  = vec3(0.980, 0.969, 0.961);
  const vec3 BLUSH = vec3(0.957, 0.855, 0.855);
  const vec3 SMALLC = vec3(0.960, 0.640, 0.665);
  const vec3 LARGEC = vec3(0.905, 0.430, 0.490);
  const vec3 LOGO  = vec3(0.910, 0.416, 0.478);
  const vec3 BERRY = vec3(0.640, 0.205, 0.375);
`;

/** PASS 0 draws the parts in focus; 1 lays down depth for the faded parts; 2 draws them over it. */
export const FRAG = /* glsl */ `
  uniform float uGhost, uSplit;
  uniform vec2 uFocus;
  varying vec3 vN, vV, vP;
  varying float vS, vT, vO, vI;
  uniform vec2 uDisease;
  uniform float uMorph;    // 0 = bowel, 1 = the logo
  ${PALETTE}
  void main() {
    float on = smoothstep(uFocus.x - 0.5, uFocus.x + 0.5, vS) * (1.0 - smoothstep(uFocus.y - 0.5, uFocus.y + 0.5, vS));
    // the terminal ileum is coloured right up to the join, without tinting the caecum behind it
    if (vS >= uSplit && uFocus.x < uSplit - 1.0 && uFocus.y < uSplit + 1.0) on = 0.0;
    float away = uGhost * (1.0 - on);
    float alpha = mix(1.0, 0.36, away);
    #if PASS == 0
      if (alpha < 0.98) discard;
    #else
      if (alpha >= 0.98) discard;
    #endif
    vec3 n = normalize(vN), v = normalize(vV);
    vec3 key = normalize(vec3(-0.42, 0.72, 0.62));
    float wrap = clamp((dot(n, key) + 0.45) / 1.45, 0.0, 1.0);
    float sky = 0.5 + 0.5 * n.y;
    float rim = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.6);
    vec3 base = mix(vS < uSplit ? SMALLC : LARGEC, LOGO, smoothstep(0.1, 0.8, uMorph));
    base = mix(base, BLUSH, away * 0.75);
    // inflamed stretches: deeper colour, and a pattern so they never rely on colour alone
    vec3 sick = BERRY;
    float dots = smoothstep(0.30, 0.22, length(fract(vec2(vS * 1.15, vT * 2.0 + floor(vS * 1.15) * 0.5)) - 0.5));
    float bars = smoothstep(0.32, 0.40, abs(fract(vS * 0.9 + vT * 0.955) - 0.5));
    float mark = uDisease.x > uDisease.y ? dots : bars;
    base = mix(base, mix(sick, vec3(0.86, 0.45, 0.56), mark * 0.75), vI * 0.88);
    float occ = mix(vO, 1.0, max(away * 0.6, smoothstep(0.0, 0.5, uMorph)));
    vec3 c = base * (0.50 + 0.52 * wrap + 0.14 * sky) * mix(vec3(0.70, 0.52, 0.58), vec3(1.0), occ);
    c += vec3(1.0, 0.72, 0.70) * rim * 0.26 * occ;
    float spec = pow(max(0.0, dot(n, normalize(key + v))), 26.0);
    c += vec3(0.16) * spec * occ;
    // the last of the shading melts into the flat colour of the logo
    c = mix(c, LOGO, smoothstep(0.72, 0.97, uMorph));
    gl_FragColor = vec4(mix(c, PAGE, away * 0.25), alpha);
  }
`;

/** The two passages travelled from the inside. */
export const INSIDE_FRAG = /* glsl */ `
  varying vec3 vN, vV, vP;
  varying float vS, vT, vO, vI;
  uniform float uSplit;
  ${PALETTE}
  float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  void main() {
    vec3 n = -normalize(vN), v = normalize(vV);
    float dist = length(vV);
    vec3 base = mix(vec3(0.965, 0.60, 0.61), vec3(0.93, 0.50, 0.53), smoothstep(uSplit - 1.0, uSplit + 3.0, vS));
    // the velvet of the lining: a soft, uneven grain that fades with distance
    vec2 g = vec2(vS * 5.0, vT * 7.0);
    float grain = noise(g) * 0.5 + noise(g * 2.3 + 7.0) * 0.3 + noise(g * 5.1) * 0.2;
    base *= mix(1.0, 0.86 + 0.28 * grain, exp(-dist * 0.16));
    float face = clamp(dot(n, v), 0.0, 1.0);
    vec3 c = base * (0.46 + 0.66 * face) + vec3(1.0, 0.80, 0.74) * pow(1.0 - face, 3.0) * 0.16;
    c += vec3(0.14) * pow(face, 18.0) * exp(-dist * 0.12);
    c = mix(c, vec3(1.0, 0.89, 0.86), 1.0 - exp(-dist * 0.045));
    gl_FragColor = vec4(c, 1.0);
  }
`;
