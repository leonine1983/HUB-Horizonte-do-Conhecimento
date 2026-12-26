// Ponte para o especificador "three" (ver apps/hub/importmap.py).
// Reexporta a MESMA instância que o jogo já carregou em window.THREE: apontar "three" para outro
// arquivo criaria uma segunda cópia da biblioteca, com identificadores de geometria repetidos.
// Só os nomes que o BufferGeometryUtils importa (o teste confere a lista).
export const {
  BufferAttribute,
  BufferGeometry,
  Float32BufferAttribute,
  InstancedBufferAttribute,
  InterleavedBuffer,
  InterleavedBufferAttribute,
  TriangleFanDrawMode,
  TriangleStripDrawMode,
  TrianglesDrawMode,
  Vector3,
} = window.THREE;
