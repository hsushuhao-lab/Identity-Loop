// Group matching bytes of adjacent mesh records before gzip. Keep images, JSON,
// padding and accessor order intact so unpacking reproduces the original GLB.
export function transposeTrainer(source, pack) {
  const header = new DataView(source.buffer, source.byteOffset, source.byteLength);
  const jsonEnd = 20 + header.getUint32(12, true);
  const doc = JSON.parse(new TextDecoder().decode(source.subarray(20, jsonEnd)));
  const output = new Uint8Array(source);
  for (const [index, view] of doc.bufferViews.entries()) {
    let stride = view.byteStride;
    if (view.target === 34963) {
      const accessor = doc.accessors.find(a => a.bufferView === index);
      stride = {5121:1, 5123:2, 5125:4}[accessor?.componentType];
    }
    if (!stride) continue;
    const start = jsonEnd + 8 + (view.byteOffset || 0);
    const rows = view.byteLength / stride;
    for (let lane = 0; lane < stride; lane++) {
      let previous = 0;
      for (let row = 0; row < rows; row++) {
        const record = start + row * stride + lane, column = start + lane * rows + row;
        if (pack) {
          output[column] = source[record] - previous;
          previous = source[record];
        } else {
          output[record] = previous + source[column];
          previous = output[record];
        }
      }
    }
  }
  return output;
}
