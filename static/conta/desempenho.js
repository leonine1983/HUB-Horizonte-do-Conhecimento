// HUB-010: desliga o efeito `transmission` (aspecto de vidro) dos materiais do jogo.
// Com um único objeto assim na tela, o Three.js desenha a cena quase inteira duas vezes. Só o lago
// e uma peça da Lumi usavam o efeito; os dois continuam transparentes pela opacidade.
// Roda antes do jogo: intercepta a atribuição de window.THREE. O arquivo original não muda.
(function () {
  "use strict";
  var atual;
  Object.defineProperty(window, "THREE", {
    configurable: true,
    enumerable: true,
    get: function () { return atual; },
    set: function (three) {
      atual = three;
      if (three && three.MeshPhysicalMaterial) {
        Object.defineProperty(three.MeshPhysicalMaterial.prototype, "transmission", {
          configurable: true,
          get: function () { return 0; },
          set: function () {},
        });
      }
    },
  });
})();

// HUB-019 (só versão modular): peças que ocupariam menos de ~4 pontos na tela não são desenhadas.
// Muda apenas o que é enviado para desenho; posições, colisões e regras do jogo continuam iguais.
// Para comparar, abra com ?pecas=todas.
(function () {
  "use strict";
  if (!/jogo-modular/.test(location.pathname) || /[?&]pecas=todas/.test(location.search)) return;
  var LIMITE = 0.004; // raio ÷ profundidade
  var espera = setInterval(function () {
    var T = window.THREE;
    if (!T || !T.Frustum) return;
    clearInterval(espera);
    var original = T.Frustum.prototype.intersectsObject;
    var centro = new T.Vector3();
    T.Frustum.prototype.intersectsObject = function (o) {
      if (!original.call(this, o)) return false;
      if (window.HUB_PECAS_TODAS || !o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return true;
      // câmera ortográfica (a das sombras): o tamanho na tela não depende da distância, então não se aplica
      if (this.planes[0].normal.dot(this.planes[1].normal) < -0.999) return true;
      var esfera = o.geometry.boundingSphere;
      if (!esfera) return true;
      var perto = this.planes[5]; // plano próximo: a distância até ele é a profundidade
      var fundo = perto.distanceToPoint(centro.copy(esfera.center).applyMatrix4(o.matrixWorld));
      return esfera.radius * o.matrixWorld.getMaxScaleOnAxis() > fundo * LIMITE;
    };
  }, 50);
})();
