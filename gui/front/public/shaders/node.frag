#version 300 es

in vec2 vPos;

out vec4 fragColor;

uniform sampler2D uIcebergCenter;

uniform vec2 uResolution;
uniform float uTilingScale;

void main() {
    vec2 st = gl_FragCoord.xy / uResolution;

    st *= uTilingScale;
    st = fract(st);

    fragColor = texture(uIcebergCenter, st);
}
