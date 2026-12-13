/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
const vertex = `#version 300 es
void main(){
  vec2 uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(uv*2.-1.,0.,1.);
}`

const fragment = `#version 300 es
precision highp float;

uniform sampler2D backdrop;
uniform vec4 crop;
uniform vec2 screenSize;
uniform vec2 resolution;
uniform vec4 rect;
uniform vec2 pointer;
uniform float radius;
uniform float strength;
uniform float blur;
uniform float tint;
uniform float daylight;
uniform float dispersion;
uniform float highlight;
out vec4 pixel;

// The wallpaper is a top-left-origin texture. Work in CSS pixels so a lens
// keeps its optical thickness on different displays and at different zooms.
vec3 sampleAt(vec2 uv, float sigma) {
  uv = crop.xy + uv * crop.zw;
  vec2 d = vec2(sigma) * crop.zw / screenSize;
  float lod = max(0., log2(max(1., sigma * crop.z * float(textureSize(backdrop, 0).x) / screenSize.x * 1.32)));
  vec3 rgb = textureLod(backdrop, uv, lod).rgb * .28;
  rgb += textureLod(backdrop, uv + d * vec2(.43, .95), lod).rgb * .18;
  rgb += textureLod(backdrop, uv - d * vec2(.43, .95), lod).rgb * .18;
  rgb += textureLod(backdrop, uv + d * vec2(-.95, .43), lod).rgb * .18;
  rgb += textureLod(backdrop, uv - d * vec2(-.95, .43), lod).rgb * .18;
  return rgb;
}

void main(){
  vec2 pos = vec2(gl_FragCoord.x, resolution.y - gl_FragCoord.y) * screenSize / resolution;
  vec2 halfSize = rect.zw * .5;
  vec2 p = pos - rect.xy - halfSize;
  vec2 q = abs(p) - halfSize + radius;
  vec2 corner = max(q, 0.);
  float distanceIn = radius - length(corner) - min(max(q.x, q.y), 0.);
  float coverage = smoothstep(-.65, .65, distanceIn * resolution.x / screenSize.x);
  if (coverage <= 0.) discard;

  vec2 normal = sign(p) * (length(corner) > .001
      ? normalize(corner)
      : (q.x > q.y ? vec2(1.,0.) : vec2(0.,1.)));
  float thickness = min(radius, min(halfSize.y * .39, 27.));
  float edge = 1. - clamp(distanceIn / thickness, 0., 1.);
  // A gently domed center meets a rolled glass lip. Approximate the shift
  // on the image plane using refraction from air to optical glass.
  float slope = min(.998, pow(edge, 1.72));
  float angle = asin(slope) - asin(slope / 1.47);
  vec2 offset = normal * tan(angle) * thickness * 2.28 * strength;
  offset += p * .032 * strength * (1. - edge);
  vec2 uv = (pos - offset) / screenSize;
  float sigma = blur * mix(1., .14, smoothstep(.1,.94,edge));
  vec3 color = sampleAt(uv, sigma);
  if(edge > .01 && dispersion > 0.){
    vec2 delta = offset * dispersion * .030 / screenSize;
    color.r = sampleAt(uv - delta, sigma).r;
    color.b = sampleAt(uv + delta, sigma).b;
  }
  float luma = dot(color,vec3(.2126,.7152,.0722));
  color = mix(vec3(luma), color, 1.09);
  vec3 body = mix(vec3(.027,.070,.15), vec3(.955,.981,1.), daylight);
  color = mix(color, body, tint * (1. - .86 * edge * edge));

  // Directional rim light, plus a smaller travelling reflection.
  vec2 local = p / halfSize;
  vec2 light = normalize(vec2(-.64,-.78) + (pointer / screenSize - .5) * .65);
  float reflection = dot(normal, light);
  float spec = pow(abs(reflection),3.);
  float window = .5 + .5 * cos(local.x*3.1 - local.y*2.1 + light.x*3.);
  float glint = exp(-dot(pos-pointer,pos-pointer) / 6700.);
  float line = exp(-pow(abs(distanceIn-.79)/.68,2.));
  float glow = pow(edge,3.3) * (.07 + .28*spec + .075*window);
  float caustic = exp(-pow(abs(edge-.75)*13.,2.)) * window * spec * .27;
  float shine = line * (.17 + .62*spec + .47*window + .45*glint) + glow + caustic;
  shine += glint * (.055 + .25 * edge);
  color += (.025 + .017*daylight) * (1. - local.y);
  color *= 1. - .13*exp(-pow(abs(edge-.86)*18.,2.)) * (1. - window);
  color = mix(color, vec3(1.), min(1., shine * highlight));
  pixel = vec4(color,coverage);
}`

// One transparent canvas, one texture and one scissored draw per visible lens.
// The plain image stays behind the canvas and is also the no-WebGL fallback.
export function createLakeGlass(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
  })
  if (!gl) return null
  const program = gl.createProgram()
  if (!program) return null
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) {
      gl.deleteProgram(program)
      return null
    }
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const texture = gl.createTexture()
  if (!texture) {
    gl.deleteProgram(program)
    return null
  }
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR
  )
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const u = {
    rect: uniform('rect'),
    radius: uniform('radius'),
    pointer: uniform('pointer'),
    resolution: uniform('resolution'),
    screen: uniform('screenSize'),
    crop: uniform('crop'),
    blur: uniform('blur'),
    tint: uniform('tint'),
    daylight: uniform('daylight'),
  }
  gl.uniform1f(uniform('strength'), 1.12)
  gl.uniform1f(uniform('dispersion'), 0.35)
  gl.uniform1f(uniform('highlight'), 1)

  return {
    upload(image: HTMLImageElement, dark: boolean) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.uniform1f(u.daylight, dark ? 0 : 1)
    },
    draw(
      image: HTMLImageElement,
      panes: HTMLElement[],
      x: number,
      y: number,
      scrollport: HTMLElement | null
    ) {
      const box = canvas.getBoundingClientRect()
      if (!box.width || !box.height) return
      const ratio = Math.min(
        window.devicePixelRatio || 1,
        2,
        2880 / Math.max(box.width, box.height)
      )
      const width = Math.round(box.width * ratio)
      const height = Math.round(box.height * ratio)
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
      // Match the visible image's object-fit: cover, including the portrait crop.
      const scale = Math.max(
        box.width / image.naturalWidth,
        box.height / image.naturalHeight
      )
      const sx = box.width / (image.naturalWidth * scale)
      const sy = box.height / (image.naturalHeight * scale)
      const anchor =
        Number.parseFloat(getComputedStyle(image).objectPosition) / 100
      gl.uniform4f(u.crop, (1 - sx) * anchor, (1 - sy) * 0.5, sx, sy)
      gl.uniform2f(u.screen, box.width, box.height)
      gl.uniform2f(u.resolution, width, height)
      gl.uniform2f(u.pointer, x - box.x, y - box.y)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.enable(gl.SCISSOR_TEST)
      const clip = scrollport?.getBoundingClientRect()
      for (const pane of panes) {
        const r = pane.getBoundingClientRect()
        if (
          !r.width ||
          !r.height ||
          r.top >= box.bottom ||
          r.bottom <= box.top
        ) {
          continue
        }
        if (pane.closest('.pico-public-header') && window.scrollY > 20) continue
        const left = r.x - box.x
        const top = r.y - box.y
        const clipped = clip && scrollport?.contains(pane)
        const y0 = clipped ? Math.max(top - 1, clip.top - box.top) : top - 1
        const y1 = clipped
          ? Math.min(top + r.height + 1, clip.bottom - box.top)
          : top + r.height + 1
        if (y1 <= y0) continue
        gl.scissor(
          Math.floor(left * ratio) - 1,
          Math.floor(height - y1 * ratio),
          Math.ceil(r.width * ratio) + 3,
          Math.ceil(y1 * ratio) - Math.floor(y0 * ratio)
        )
        gl.uniform4f(u.rect, left, top, r.width, r.height)
        const style = getComputedStyle(pane)
        gl.uniform1f(
          u.radius,
          Math.min(
            Number.parseFloat(style.borderTopLeftRadius),
            r.width / 2,
            r.height / 2
          )
        )
        const dock = pane.classList.contains('lake-dock')
        gl.uniform1f(
          u.blur,
          Number.parseFloat(style.getPropertyValue('--lens-blur')) ||
            (dock ? 2.2 : 1.25)
        )
        gl.uniform1f(
          u.tint,
          Number.parseFloat(style.getPropertyValue('--lens-tint')) ||
            (dock ? 0.5 : 0.36)
        )
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }
      gl.disable(gl.SCISSOR_TEST)
    },
    dispose() {
      gl.deleteTexture(texture)
      gl.deleteProgram(program)
    },
  }
}
