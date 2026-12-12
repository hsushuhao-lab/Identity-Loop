import {deflateRawSync} from 'node:zlib';
import {RectAreaLightTexturesLib} from 'three/addons/lights/RectAreaLightTexturesLib.js';

function encodeTable(data) {
  const source=new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  const lanes=new Uint8Array(source.length);
  const stride=data.BYTES_PER_ELEMENT;
  for(let i=0;i<source.length;i++)lanes[(i%stride)*data.length+Math.floor(i/stride)]=source[i];
  return deflateRawSync(lanes,{level:9}).toString('base64');
}

// Three's numeric literals are large and expensive to parse. Pack its original
// Float32 bytes at build time, then reconstruct both texture formats losslessly.
export function packRectAreaLights() {
  const entry='three/addons/lights/RectAreaLightUniformsLib.js';
  const packed='\0packed-rect-area-lights';
  return {
    name:'packed-rect-area-lights', apply:'build', enforce:'pre',
    resolveId(id){if(id===entry)return packed;},
    load(id){
      if(id!==packed)return;
      RectAreaLightTexturesLib.init();
      const tables=[1,2].map(n=>encodeTable(RectAreaLightTexturesLib[`LTC_FLOAT_${n}`].image.data));
      return `
        import {ClampToEdgeWrapping,DataTexture,DataUtils,FloatType,HalfFloatType,LinearFilter,NearestFilter,RGBAFormat,UniformsLib,UVMapping} from 'three';
        import {inflateSync} from 'three/addons/libs/fflate.module.js';
        const tables=${JSON.stringify(tables)};
        function texture(data,type){
          const result=new DataTexture(data,64,64,RGBAFormat,type,UVMapping,ClampToEdgeWrapping,ClampToEdgeWrapping,LinearFilter,NearestFilter,1);
          result.needsUpdate=true;
          return result;
        }
        export const RectAreaLightUniformsLib={init(){
          for(const [index,encoded] of tables.entries()){
            const lanes=inflateSync(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)));
            const data=new Float32Array(lanes.length/4), bytes=new Uint8Array(data.buffer);
            for(let i=0;i<bytes.length;i++)bytes[i]=lanes[(i%4)*data.length+Math.floor(i/4)];
            UniformsLib['LTC_FLOAT_'+(index+1)]=texture(data,FloatType);
            UniformsLib['LTC_HALF_'+(index+1)]=texture(Uint16Array.from(data,DataUtils.toHalfFloat),HalfFloatType);
          }
        }};
      `;
    }
  };
}
