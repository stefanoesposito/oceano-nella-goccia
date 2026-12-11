import * as T from 'three';

/* Oceano notturno, goccia, spruzzi e registrazione per i reel */
export function makeSea(cv,reduce){
  const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  R.setPixelRatio(Math.min(devicePixelRatio,1.75));
  const S=new T.Scene();
  const C=new T.PerspectiveCamera(55,1,.1,200);
  const camA=new T.Vector3(0,1.6,8),camB=new T.Vector3(0,3.1,9.6),lookA=new T.Vector3(0,.95,0),lookB=new T.Vector3(0,.35,0),look=new T.Vector3();
  C.position.copy(camA);
  let camT=0,camGoal=0;
  const U={uT:{value:0},uR:{value:Array.from({length:8},()=>new T.Vector4(0,0,-99,0))}};
  let rIdx=0;
  function ripple(x,z,a){U.uR.value[rIdx].set(x,z,U.uT.value,a);rIdx=(rIdx+1)%8;}

  /* cielo */
  const sky=new T.Mesh(new T.SphereGeometry(90,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 vP;void main(){vec3 vP=normalize(vP);float h=clamp(vP.y,-.2,1.);
      vec3 c=mix(vec3(.05,.16,.32),vec3(.008,.025,.07),smoothstep(0.,.55,h));
      c+=vec3(.25,.55,.75)*exp(-abs(h)*14.)*.35;
      float m=pow(max(dot(vP,normalize(vec3(-.35,.32,-1.))),0.),1400.);c+=vec3(.95,.97,1.)*smoothstep(.2,.6,m)*1.1;
      c+=vec3(.5,.7,.9)*pow(max(dot(vP,normalize(vec3(-.35,.32,-1.))),0.),30.)*.14;
      gl_FragColor=vec4(c,1.);}`}));
  S.add(sky);

  /* stelle */
  {const n=1600,p=new Float32Array(n*3),s=new Float32Array(n);
   for(let i=0;i<n;i++){const th=Math.random()*Math.PI*2,ph=Math.acos(Math.random()*.92+.06);
     p.set([Math.sin(ph)*Math.cos(th)*80,Math.cos(ph)*80,Math.sin(ph)*Math.sin(th)*80],i*3);s[i]=Math.random();}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('s',new T.BufferAttribute(s,1));
   S.add(new T.Points(g,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:`attribute float s;uniform float uT;varying float vA;void main(){vA=.35+.65*sin(uT*(.6+s*1.7)+s*40.)*.5+.3;
       gl_PointSize=(1.+s*2.2)*${Math.min(devicePixelRatio,1.75).toFixed(2)};gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.85,.93,1.),vA*smoothstep(.5,0.,d));}`})));}

  /* oceano */
  const og=new T.PlaneGeometry(80,80,220,220);og.rotateX(-Math.PI/2);
  const ocean=new T.Mesh(og,new T.ShaderMaterial({uniforms:U,transparent:true,
    vertexShader:`uniform float uT;uniform vec4 uR[8];varying vec3 vW;varying vec3 vN;varying float vRing;
      float H(vec2 q,float t,out float ring){
        float h=.11*sin(q.x*.55+t*.7)+.08*sin(q.y*.8+t*1.05+q.x*.3)+.045*sin((q.x+q.y)*1.6+t*1.5)+.02*sin(q.x*3.1-t*2.);
        ring=0.;
        for(int i=0;i<8;i++){vec4 r=uR[i];float age=t-r.z;if(age>0.&&age<9.){
          float d=distance(q,r.xy);float front=age*2.1;
          float env=exp(-abs(d-front)*1.1)*exp(-age*.42)*r.w;
          h+=env*sin(d*4.2-age*8.);ring+=env*smoothstep(.9,0.,abs(d-front));}}
        return h;}
      void main(){vec3 p=position;float t=uT,rg,r2;float e=.12;
        float h=H(p.xz,t,rg);float hx=H(p.xz+vec2(e,0.),t,r2);float hz=H(p.xz+vec2(0.,e),t,r2);
        vN=normalize(vec3(h-hx,e,h-hz));
        p.y+=h;vRing=rg;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`varying vec3 vW;varying vec3 vN;varying float vRing;
      void main(){vec3 N=normalize(vN);
        vec3 V=normalize(cameraPosition-vW);vec3 L=normalize(vec3(-.35,.32,-1.));
        float fr=pow(1.-max(dot(N,V),0.),3.);
        float sp=pow(max(dot(reflect(-L,N),V),0.),90.);
        vec3 c=mix(vec3(.01,.05,.12),vec3(.07,.22,.42),fr*.9+.1);
        c+=vec3(.85,.93,1.)*sp*1.1+vec3(.3,.5,.7)*pow(max(dot(reflect(-L,N),V),0.),8.)*.12;
        c+=vec3(.55,.9,1.)*vRing*.85;
        float d=length(vW.xz);float fog=smoothstep(10.,38.,d);
        c=mix(c,vec3(.06,.17,.32),fog*.85);
        gl_FragColor=vec4(c,1.);}`}));
  S.add(ocean);

  /* plancton luminoso */
  const pn=900,pp=new Float32Array(pn*3),pv=new Float32Array(pn);
  for(let i=0;i<pn;i++){pp.set([(Math.random()-.5)*34,-.2+Math.random()*2.6,(Math.random()-.5)*26-2],i*3);pv[i]=Math.random();}
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('s',new T.BufferAttribute(pv,1));
  S.add(new T.Points(pg,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`attribute float s;uniform float uT;varying float vA;void main(){vec3 p=position;
      p.x+=sin(uT*.13+s*30.)*.8;p.y+=sin(uT*.4+s*12.)*.25;p.z+=cos(uT*.11+s*20.)*.6;
      vec4 mv=modelViewMatrix*vec4(p,1.);vA=(.25+.75*pow(.5+.5*sin(uT*(.5+s)+s*50.),3.));
      gl_PointSize=(2.+s*4.)*(9./-mv.z)*${Math.min(devicePixelRatio,1.75).toFixed(2)};gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.45,.9,1.),vA*.75*smoothstep(.5,0.,d));}`})));

  /* la goccia */
  const dg=new T.SphereGeometry(.42,64,48),pa=dg.attributes.position;
  for(let i=0;i<pa.count;i++){let x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i);const t=Math.max(y/.42,0);
    const k=1-Math.pow(t,1.6)*.92;pa.setXYZ(i,x*k,y*(1+t*1.05),z*k);}
  dg.computeVertexNormals();
  const dm=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
    vertexShader:`varying vec3 vN;varying vec3 vV;varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=position;
      vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform float uT;varying vec3 vN;varying vec3 vV;varying vec3 vP;void main(){
      float fr=pow(1.-max(dot(vN,vV),0.),2.2);
      float sw=.5+.5*sin(vP.y*14.+uT*1.6+sin(vP.x*11.+uT)*2.)*sin(vP.x*9.-uT*1.2);
      vec3 c=mix(vec3(.04,.22,.42),vec3(.5,.9,1.),sw*.35)+vec3(.8,.97,1.)*fr*1.25;
      float sp=pow(max(dot(reflect(-normalize(vec3(-.4,.6,.7)),vN),vV),0.),40.);c+=sp;
      gl_FragColor=vec4(c,.55+fr*.45);}`});
  const drop=new T.Mesh(dg,dm);
  const hc=document.createElement('canvas');hc.width=hc.height=128;{const g=hc.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);
    gr.addColorStop(0,'rgba(160,235,255,.55)');gr.addColorStop(.35,'rgba(110,200,255,.16)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);}
  const halo=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(hc),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
  halo.scale.set(3.4,3.4,1);
  const D=new T.Group();D.add(halo,drop);S.add(D);
  const hoverY=3.35;D.position.set(0,hoverY,0);
  let mode='hover',vy=0,formT=1,cb=null;

  /* spruzzi */
  const sn=140,sp=new Float32Array(sn*3),sv=[];for(let i=0;i<sn;i++)sv.push(new T.Vector3());
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3));
  const sm=new T.PointsMaterial({color:0xaeeeff,size:.07,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false});
  S.add(new T.Points(sg,sm));let sAge=9;
  function splash(x,z){for(let i=0;i<sn;i++){sp.set([x,0.05,z],i*3);const a=Math.random()*6.283,r=.6+Math.random()*1.6;
    sv[i].set(Math.cos(a)*r,2.2+Math.random()*3.2,Math.sin(a)*r);}sAge=0;}

  function impact(){const x=D.position.x,z=D.position.z;ripple(x,z,.42);splash(x,z);D.visible=false;
    const f=cb;cb=null;f&&f();setTimeout(()=>{mode='form';formT=0;D.position.set((Math.random()-.5)*1.2,hoverY+.4,0);D.visible=true;},700);}

  /* click sul mare = increspatura */
  const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3();
  cv.style.pointerEvents='auto';
  addEventListener('pointerdown',e=>{if(e.target!==cv&&!e.target.closest('#stage'))return;if(e.target.closest('#quote'))return;
    ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:-(e.clientY/innerHeight)*2+1},C);
    if(ray.ray.intersectPlane(plane,hit)&&hit.length()<40)ripple(hit.x,hit.z,.28);});
  let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;});

  function size(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);C.aspect=w/h;C.fov=w<600?68:55;C.updateProjectionMatrix();}
  addEventListener('resize',size);size();

  const clock=new T.Clock();let amb=0,rec=null;
  function frame(){
    const dt=Math.min(clock.getDelta(),.05);U.uT.value+=dt;const t=U.uT.value;
    camT+=(camGoal-camT)*Math.min(dt*.8,1);
    C.position.lerpVectors(camA,camB,camT);C.position.x+=mx*.6;C.position.y+=-my*.3;look.lerpVectors(lookA,lookB,camT);C.lookAt(look);
    if(mode==='hover'){D.position.y=hoverY+Math.sin(t*1.1)*.12;D.rotation.y=t*.3;}
    else if(mode==='fall'){vy-=9.8*dt;D.position.y+=vy*dt;const st=1+Math.min(-vy*.04,.35);drop.scale.set(1/Math.sqrt(st),st,1/Math.sqrt(st));
      if(D.position.y<=.05){mode='wait';drop.scale.set(1,1,1);impact();}}
    else if(mode==='form'){formT=Math.min(formT+dt/1.4,1);const e=1-Math.pow(1-formT,3);D.scale.setScalar(e);D.position.y+= (hoverY-D.position.y)*dt*2;
      if(formT>=1){mode='hover';D.scale.setScalar(1);}}
    if(sAge<3){sAge+=dt;for(let i=0;i<sn;i++){sv[i].y-=9.8*dt;sp[i*3]+=sv[i].x*dt;sp[i*3+1]=Math.max(sp[i*3+1]+sv[i].y*dt,-.2);sp[i*3+2]+=sv[i].z*dt;}
      sg.attributes.position.needsUpdate=true;sm.opacity=Math.max(0,1-sAge/1.4);}
    amb-=dt;if(amb<0){amb=2.5+Math.random()*4;ripple((Math.random()-.5)*20,-Math.random()*14-2,.12);}
    R.render(S,C);
    if(rec){rec.C.position.copy(camB);rec.C.lookAt(lookB);rec.R.render(S,rec.C);rec.cb(rec.R.domElement,performance.now());}
    requestAnimationFrame(frame);
  }
  frame();
  return{
    dive(now){camGoal=1;if(now)camT=1;},
    async startRec(w,h,cb){const R2=new T.WebGLRenderer({canvas:document.createElement('canvas'),antialias:true});
      R2.setPixelRatio(1);R2.setSize(w,h,false);const C2=new T.PerspectiveCamera(64,w/h,.1,200);
      C2.position.copy(camB);C2.lookAt(lookB);R2.compile(S,C2);R2.render(S,C2);
      await new Promise(r=>setTimeout(r,60));rec={R:R2,C:C2,cb};},
    stopRec(){if(!rec)return;const r=rec.R;rec=null;setTimeout(()=>{r.dispose();r.forceContextLoss();},200);},
    drop(f){if(mode!=='hover'||reduce)return false;cb=f;mode='fall';vy=-.5;return true;}
  };
}
