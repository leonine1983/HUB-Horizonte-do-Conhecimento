const $ = (id) => document.getElementById(id);
const img = new Image(), c = $("previa");
function desenhar() {
  if (!img.width) return;
  const l = Math.min(img.width, img.height);
  c.getContext("2d").drawImage(img, (img.width - l) * $("id_pos_x").value / 100, (img.height - l) * $("id_pos_y").value / 100, l, l, 0, 0, 160, 160);
  c.hidden = false;
}
img.onload = desenhar;
$("id_nova_foto").addEventListener("change", (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader(); // data: URL, compatível com a CSP
  r.onload = () => { img.src = r.result; };
  r.readAsDataURL(f);
});
["id_pos_x", "id_pos_y"].forEach((i) => $(i).addEventListener("input", desenhar));
