
(function(){
  'use strict';
  const MAX_JOGADORES_COOP_5E=4, SNAP_MS_5E=100, HEART_MS_5E=1500, TIMEOUT_MS_5E=4500;
  const INTERP_MS_5E=180, MAX_STEP_5E=12, RECONNECT_MS_5E=3000;
  const st=window.__coop5E=window.__coop5E||{};
  Object.assign(st,{habilitado:!!st.habilitado,conectado:!!st.conectado,transporte:st.transporte||null,sala:st.sala||null,id:st.id||null,peers:st.peers instanceof Map?st.peers:new Map(),ultimoSnapshot:st.ultimoSnapshot||0,ultimoHeartbeat:st.ultimoHeartbeat||0,mensagensEnviadas:st.mensagensEnviadas||0,mensagensRecebidas:st.mensagensRecebidas||0,erros:st.erros||0,representacoes:st.representacoes instanceof Map?st.representacoes:new Map(),ultimoRender:st.ultimoRender||0,ws:null,wsUrl:null,ultimaTentativaWS:0});
  function id5E(){return 'P'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);}
  function sala5E(){try{const q=new URLSearchParams(location.search);return (q.get('coop')||localStorage.getItem('hub_coop_sala_5e')||'').trim().slice(0,48);}catch(e){return '';}}
  function wsUrl5E(){try{const q=new URLSearchParams(location.search);let u=(q.get('coopWs')||localStorage.getItem('hub_coop_ws_5e')||'').trim();if(!u)return '';if(!/^wss?:\/\//i.test(u))return '';if(location.protocol==='https:'&&/^ws:\/\//i.test(u))return '';return u.slice(0,500); }catch(e){return '';}}
  function snap5E(){try{const g=window.grupoAvatar,p=g&&g.position;if(!p)return null;const b=window.arenaBomba5F;let arena=null;if(b){const j=b.jogadores?.[0],cid=window.__coop5E?.id||null;arena={ativa:!!window.arenaBomba5FAtiva,netId:cid,host:!!b.host,hostId:b.hostId||null,seq:Number(b.seq)||0,modo:b.modo||'normal',jogador:j?{x:Number(j.x)||0,y:Number(j.y)||0,vivo:!!j.vivo,bombas:Number(j.bombas)||1,alcance:Number(j.alcance)||2,vel:Number(j.vel)||4.4,escudo:!!j.escudo}:null,grade:b.host?b.grade:null,bombas:b.bombas.filter(z=>z.netDono===cid).map(z=>({id:z.id,x:z.x,y:z.y,restante:z.restante,alcance:z.alcance,netDono:z.netDono})),fogos:b.host?b.fogos.map(f=>({x:f.x,y:f.y,restante:f.restante})):null,powerups:b.host?b.powerups:null,ts:Date.now()};}return {x:Number(p.x)||0,y:Number(p.y)||0,z:Number(p.z)||0,rotY:Number(g.rotation?.y)||0,montaria:!!(window.montariaJogador?.montando||window.montariaJacareJogador?.montando||window.montariaDragaoJogador?.montando),arena,ts:Date.now()};}catch(e){return null;}}
  function send5E(m){try{if(st.transporte==='WebSocket'&&st.ws&&st.ws.readyState===1){st.ws.send(JSON.stringify(m));st.mensagensEnviadas++;return;}if(st.transporte==='BroadcastChannel'&&st.canal){st.canal.postMessage(m);st.mensagensEnviadas++;}}catch(e){st.erros++;}}
  function criarRepresentacaoRemota5E(p){try{const cena=window.cena;if(!cena||st.representacoes.has(p.id))return;const g=new THREE.Group();g.name='coop-remoto-'+p.id;g.userData={coopRemoto:true,coopId:p.id,naoInteragir:true,naoColidir:true};const corpo=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.78,4,8),new THREE.MeshStandardMaterial({color:0x4d96ff,roughness:.85}));corpo.position.y=.72;corpo.castShadow=false;corpo.receiveShadow=false;const cabeca=new THREE.Mesh(new THREE.SphereGeometry(.28,10,8),new THREE.MeshStandardMaterial({color:0xffd1a9,roughness:.9}));cabeca.position.y=1.45;cabeca.castShadow=false;cabeca.receiveShadow=false;const marcador=new THREE.Mesh(new THREE.TorusGeometry(.48,.035,6,20),new THREE.MeshBasicMaterial({color:0xffd93d,transparent:true,opacity:.9}));marcador.rotation.x=-Math.PI/2;marcador.position.y=.035;marcador.userData={coopRemoto:true,naoInteragir:true,naoColidir:true};g.add(corpo,cabeca,marcador);g.position.set(p.x||0,p.y||0,p.z||0);g.rotation.y=p.rotY||0;cena.add(g);st.representacoes.set(p.id,g);}catch(e){st.erros++;}}
  function removerRepresentacaoRemota5E(id){try{const g=st.representacoes.get(id);if(!g)return;g.parent?.remove(g);g.traverse(o=>{o.geometry?.dispose?.();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose?.());else o.material.dispose?.();}});st.representacoes.delete(id);}catch(e){st.erros++;}}
  function sincronizarRepresentacoes5E(){const agora=Date.now();for(const [id,p] of st.peers){if(!p)continue;if(!st.representacoes.has(id))criarRepresentacaoRemota5E(p);const g=st.representacoes.get(id);if(!g)continue;const alvoX=Number(p.x)||0,alvoY=Number(p.y)||0,alvoZ=Number(p.z)||0,dx=alvoX-g.position.x,dy=alvoY-g.position.y,dz=alvoZ-g.position.z,dist=Math.hypot(dx,dy,dz);if(dist>MAX_STEP_5E)g.position.set(alvoX,alvoY,alvoZ);else{const a=Math.min(1,(agora-(p.ultimoSnapshotLocal||agora))/INTERP_MS_5E);const k=Math.max(.08,a);g.position.x+=dx*k;g.position.y+=dy*k;g.position.z+=dz*k;}let d=((Number(p.rotY)||0)-g.rotation.y+Math.PI)%(Math.PI*2)-Math.PI;g.rotation.y+=d*.18;const escala=p.montaria?1.08:1;g.scale.set(escala,escala,escala);g.userData.montaria=!!p.montaria;p.ultimoSnapshotLocal=agora;}for(const [id] of st.representacoes)if(!st.peers.has(id))removerRepresentacaoRemota5E(id);}
  function on5E(m){try{if(!validarPacoteCooperativo5E(m))return;st.mensagensRecebidas++;let p=st.peers.get(m.id);if(!p){if(st.peers.size>=MAX_JOGADORES_COOP_5E-1)return;p={id:m.id,x:0,y:0,z:0,rotY:0,montaria:false,ts:0,ultimoContato:Date.now(),ultimoSnapshotLocal:Date.now()};st.peers.set(m.id,p);}p.ultimoContato=Date.now();if(m.snapshot){p.x=Number(m.snapshot.x)||0;p.y=Number(m.snapshot.y)||0;p.z=Number(m.snapshot.z)||0;p.rotY=Number(m.snapshot.rotY)||0;p.montaria=!!m.snapshot.montaria;p.arena=m.snapshot.arena||null;p.ts=Number(m.snapshot.ts)||Date.now();p.ultimoSnapshotLocal=Date.now();if(p.arena?.ativa&&typeof window.iniciarArenaBomba5F==='function'&&!window.arenaBomba5FAtiva){window.iniciarArenaBomba5F({modo:p.arena.modo,jogadores:1});}}if(m.t==='hello')send5E({v:1,t:'heartbeat',sala:st.sala,id:st.id,snapshot:snap5E()});}catch(e){st.erros++;}}
  function purge5E(){const n=Date.now();for(const [id,p] of st.peers)if(n-p.ultimoContato>TIMEOUT_MS_5E){st.peers.delete(id);removerRepresentacaoRemota5E(id);}}
  function fecharWSSemErro(){try{st.ws?.close?.();}catch(e){}st.ws=null;}
  function abrirWS5E(url){try{const ws=new WebSocket(url);st.ws=ws;st.transporte='WebSocket';st.ultimaTentativaWS=Date.now();ws.addEventListener('open',()=>{if(st.ws!==ws)return;st.habilitado=true;st.conectado=true;send5E({v:1,t:'hello',sala:st.sala,id:st.id,snapshot:snap5E()});});ws.addEventListener('message',ev=>{try{const m=typeof ev.data==='string'?JSON.parse(ev.data):ev.data;on5E(m);}catch(e){st.erros++;}});ws.addEventListener('error',()=>{st.erros++;});ws.addEventListener('close',()=>{if(st.ws===ws){st.ws=null;st.conectado=false;st.habilitado=false;st.transporte=null;if(!st.canal)abrirBroadcast5E();}});return true;}catch(e){st.erros++;st.ws=null;st.transporte=null;return false;}}
  function abrirBroadcast5E(){try{if(typeof BroadcastChannel==='undefined')return false;st.canal=new BroadcastChannel('hub-aventura-coop-5e-'+st.sala);st.canal.addEventListener('message',ev=>on5E(ev?.data));st.transporte='BroadcastChannel';st.habilitado=true;st.conectado=true;send5E({v:1,t:'hello',sala:st.sala,id:st.id,snapshot:snap5E()});return true;}catch(e){st.erros++;st.canal=null;return false;}}
  function start5E(){if(st.conectado)return;const sala=sala5E();if(!sala)return;st.sala=sala;st.id=st.id||id5E();const url=wsUrl5E();if(url&&typeof WebSocket!=='undefined'&&Date.now()-st.ultimaTentativaWS>=RECONNECT_MS_5E){if(abrirWS5E(url))return;}if(!st.canal)abrirBroadcast5E();}
  function update5E(){start5E();if(!st.habilitado)return;const n=Date.now();if(n-st.ultimoSnapshot>=SNAP_MS_5E){st.ultimoSnapshot=n;send5E({v:1,t:'snapshot',sala:st.sala,id:st.id,snapshot:snap5E()});}if(n-st.ultimoHeartbeat>=HEART_MS_5E){st.ultimoHeartbeat=n;send5E({v:1,t:'heartbeat',sala:st.sala,id:st.id,snapshot:snap5E()});purge5E();}sincronizarRepresentacoes5E();}
  function desligar5E(){try{st.ws?.close?.();st.canal?.close?.();}catch(e){}st.ws=null;st.canal=null;st.habilitado=false;st.conectado=false;st.transporte=null;for(const [id] of st.representacoes)removerRepresentacaoRemota5E(id);st.peers.clear();}
  function diagnosticoCooperativo5E(){
    const url=wsUrl5E();
    return {
      versaoProtocolo:1,
      sala:st.sala,
      id:st.id,
      conectado:!!st.conectado,
      transporte:st.transporte||'indisponivel',
      servidorConfigurado:!!url,
      urlServidorValida:!!url,
      participantes:1+st.peers.size,
      maxParticipantes:MAX_JOGADORES_COOP_5E,
      vagas:Math.max(0,MAX_JOGADORES_COOP_5E-(1+st.peers.size)),
      representacoesRemotas:st.representacoes.size,
      mensagensEnviadas:st.mensagensEnviadas,
      mensagensRecebidas:st.mensagensRecebidas,
      erros:st.erros,
      ultimaTentativaWS:st.ultimaTentativaWS||0,
      ultimoSnapshot:st.ultimoSnapshot||0,
      ultimoHeartbeat:st.ultimoHeartbeat||0,
      ts:Date.now()
    };
  }
  function validarPacoteCooperativo5E(m){
    return !!(m&&m.v===1&&['hello','heartbeat','snapshot'].includes(m.t)&&typeof m.sala==='string'&&m.sala===st.sala&&typeof m.id==='string'&&m.id!==st.id&&m.snapshot&&typeof m.snapshot==='object');
  }
  window.iniciarCooperativo5E=start5E;window.atualizarCooperativo5E=update5E;window.desligarCooperativo5E=desligar5E;window.diagnosticarCooperativo5E=diagnosticoCooperativo5E;window.validarPacoteCooperativo5E=validarPacoteCooperativo5E;window.obterEstadoCooperativo5E=()=>({habilitado:st.habilitado,conectado:st.conectado,sala:st.sala,id:st.id,participantes:1+st.peers.size,maxParticipantes:MAX_JOGADORES_COOP_5E,transporte:st.transporte||'indisponivel',servidorConfigurado:!!wsUrl5E(),representacoesRemotas:st.representacoes.size,mensagensEnviadas:st.mensagensEnviadas,mensagensRecebidas:st.mensagensRecebidas,erros:st.erros,ts:Date.now()});window.listarParticipantesCooperativo5E=()=>Array.from(st.peers.values()).map(p=>({...p}));
  let acc=0,last=performance.now();function frame(now){try{const d=Math.min(.1,Math.max(0,(now-last)/1000));last=now;acc+=d;if(acc>=.1){acc=0;update5E();}}catch(e){}requestAnimationFrame(frame);}if(typeof requestAnimationFrame==='function')requestAnimationFrame(frame);
})();
