// ---------- Motor holder and platter for a small turntable (28BYJ-48 motor). Sizes in mm.
// The motor stands UPRIGHT in its holder with the shaft pointing UP, so the platter sits on top of the shaft.
// The platter is printed flat (hub up). Turn it over and push its small D-hole down onto the shaft.

const MOTOR_HOLDER={pocket:14.75,floorT:4,depth:19,W:48,Y:34,shaftR:4.6,earX:17.5,earR:1.6,earDepth:8};

// Holder: a block with a round pocket open at the top (the motor body sits in it), a hole through the floor for the shaft,
// two screw holes on top for the motor's ears, and a small notch in one wall for the motor's wire.
const motorHolderMake=function motorHolderMake(M,K,z0){
  const H=MOTOR_HOLDER,top=H.floorT+H.depth;
  const add=K(M.cube([H.W,H.Y,top-z0]).translate([-H.W/2,-H.Y/2,z0]));
  const pocket=K(M.cylinder(top+1-H.floorT,H.pocket,H.pocket,64).translate([0,0,H.floorT]));
  const shaft=K(M.cylinder(H.floorT+2,H.shaftR,H.shaftR,48).translate([0,0,-1]));
  const earA=K(M.cylinder(H.earDepth+1,H.earR,H.earR,24).translate([H.earX,0,top-H.earDepth]));
  const earB=K(M.cylinder(H.earDepth+1,H.earR,H.earR,24).translate([-H.earX,0,top-H.earDepth]));
  const wire=K(M.cube([8,5,top+1-H.floorT]).translate([-4,-18,H.floorT]));
  let sub=K(pocket.add(shaft));
  for(const c of [earA,earB,wire])sub=K(sub.add(c));
  const planes=[...boxPlanesMH(-H.W/2,-H.Y/2,H.W/2,H.Y/2),['z',1,top]];
  if(z0===0)planes.push(['z',-1,0]);
  return {add,sub,cut:null,planes};
};
const boxPlanesMH=(x0,y0,x1,y1)=>[['x',1,x1],['x',-1,x0],['y',1,y1],['y',-1,y0]];

// Platter: a flat disc with a hub on one side. The hub's D-hole goes through the disc and the hub.
// The hole is 5.2 mm round with one flat, to take the motor's 5 mm D-shaft.
const PLATTER={R:30,T:3,hubR:6.5,hubH:9,holeR:2.6,flatX:2.25};
const platterMake=function platterMake(M,K,z0){
  const P=PLATTER,tot=P.T+P.hubH;
  const disc=K(M.cylinder(P.T,P.R,P.R,96).translate([0,0,z0]));
  const hub=K(M.cylinder(P.hubH,P.hubR,P.hubR,64).translate([0,0,z0]));
  const add=K(disc.add(hub));
  const round=K(M.cylinder(tot+2,P.holeR,P.holeR,48).translate([0,0,z0-1]));
  const keep=K(M.cube([P.flatX+5,10,tot+4]).translate([-5,-5,z0-2]));// the part of the round hole with the flat on it
  const hole=K(round.intersect(keep));
  const planes=[['z',1,P.T],['z',1,tot]];
  if(z0===0)planes.push(['z',-1,0]);
  return {add,sub:hole,cut:null,planes};
};

const placeMotorPart=async function placeMotorPart(face,p,which){
  const plat=which==='platter';
  return bhCommit(face,p,plat?platterMake:motorHolderMake,plat?'Platter for the motor':'Motor holder (28BYJ-48)',{join:false,rot:false});
};

const MOTOR_TIP={
  holder:'Motor holder: the motor stands UPRIGHT in it, shaft pointing UP. The motor body drops into the round pocket. Its two ears sit on top and screw down through the holes. The wire goes out through the notch.',
  platter:'Platter: print it flat (hub UP). Turn it over and push its small D-hole onto the motor shaft. It turns with the shaft.'
};

const motorTool=function motorTool(which){
  let cur=null;
  return {label:'',hint:which==='platter'
      ?'Click the floor of your box (or the bed) where the platter should go. It is made as its own part. '+MOTOR_TIP.platter
      :'Click the floor of your box where the motor holder should go. It is made as its own part. '+MOTOR_TIP.holder,
    move(e,m){cur=inferPoint(m.x,m.y);setMarker(cur);},
    async down(){
      if(!cur||!cur.face)return flash('Click on a flat face (the floor of your box or the bed) first');
      const face=cur.face,p=cur.p;
      flash(which==='platter'?'Making the platter…':'Making the motor holder…',8000);
      const r=await placeMotorPart(face,p,which);
      if(r.err)return flash('Could not make it: '+r.err,7000);
      flash(which==='platter'?MOTOR_TIP.platter:MOTOR_TIP.holder,12000);
    },
    cancel(){return false;}};
};
tools.motorholder=()=>motorTool('holder');
tools.platter=()=>motorTool('platter');
