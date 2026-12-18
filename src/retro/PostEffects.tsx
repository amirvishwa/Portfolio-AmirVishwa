import React, { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

const VignetteGrainShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uVignette: { value: 0.25 },
    uGrain: { value: 0.03 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uVignette;
    uniform float uGrain;
    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);

      // Subtle optical edge vignette
      vec2 centered = (vUv - 0.5) * vec2(1.0, 0.88);
      float dist = length(centered);
      float vig = smoothstep(0.38, 0.92, dist) * uVignette;
      texel.rgb *= (1.0 - vig);

      // Fine analog film grain
      float n = hash12(gl_FragCoord.xy + fract(uTime * 17.31) * 512.0) - 0.5;
      texel.rgb = clamp(texel.rgb + n * uGrain, 0.0, 1.0);

      gl_FragColor = texel;
    }
  `,
};

export interface PostEffectsProps {
  vignette?: number;
  grain?: number;
  animateGrain?: boolean;
}

export const PostEffects: React.FC<PostEffectsProps> = ({
  vignette = 0.25,
  grain = 0.03,
  animateGrain = true,
}) => {
  const { gl, scene, camera, size } = useThree();

  const { composer, shaderPass, renderTarget } = useMemo(() => {
    const dpr = gl.getPixelRatio();
    const width = Math.max(1, Math.floor(size.width * dpr));
    const height = Math.max(1, Math.floor(size.height * dpr));

    const target = new THREE.WebGLRenderTarget(width, height, {
      type: THREE.HalfFloatType,
      samples: gl.capabilities.isWebGL2 ? 4 : 0,
    });

    const comp = new EffectComposer(gl, target);
    const renderPass = new RenderPass(scene, camera);
    const outputPass = new OutputPass();
    const fxPass = new ShaderPass(VignetteGrainShader);
    fxPass.uniforms.uVignette.value = vignette;
    fxPass.uniforms.uGrain.value = grain;

    comp.addPass(renderPass);
    comp.addPass(outputPass);
    comp.addPass(fxPass);

    return { composer: comp, shaderPass: fxPass, renderTarget: target };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera]);

  useEffect(() => {
    shaderPass.uniforms.uVignette.value = vignette;
    shaderPass.uniforms.uGrain.value = grain;
  }, [shaderPass, vignette, grain]);

  useEffect(() => {
    const dpr = gl.getPixelRatio();
    composer.setPixelRatio(dpr);
    composer.setSize(size.width, size.height);
  }, [composer, gl, size.width, size.height]);

  useEffect(() => {
    return () => {
      composer.dispose();
      renderTarget.dispose();
    };
  }, [composer, renderTarget]);

  useFrame((state) => {
    if (animateGrain) {
      shaderPass.uniforms.uTime.value = state.clock.elapsedTime;
    }
    composer.render();
  }, 1);

  return null;
};
