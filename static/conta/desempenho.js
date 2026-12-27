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
