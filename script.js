const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const message = document.getElementById("message");
const effectLayer = document.getElementById("effectLayer");
const nameOverlay = document.getElementById("nameOverlay");
const loveFill = document.getElementById("loveFill");

let love = 0;
let lastGesture = "";
let lastTime = 0;
const GESTURE_DELAY = 800;

document.getElementById("startBtn").onclick = async ()=>{
  try{
    const stream = await navigator.mediaDevices.getUserMedia({video:true});
    video.srcObject = stream;
    document.getElementById("landing").style.display="none";
    startAI();
  }
  catch(err){
    alert("Please allow camera access ❤️");
  }
};

function startAI(){
  const hands = new Hands({
    locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}`
  });

  hands.setOptions({
    maxNumHands:1,
    modelComplexity:1,
    minDetectionConfidence:0.7,
    minTrackingConfidence:0.7
  });

  hands.onResults(onResults);

  const camera = new Camera(video,{
    onFrame: async ()=>{ await hands.send({image:video}); },
    width:640, height:480
  });
  camera.start();
}

function onResults(res){
  if(!res.multiHandLandmarks || res.multiHandLandmarks.length===0){
    message.innerHTML="Show your hand ✋";
    return;
  }

  const lm = res.multiHandLandmarks[0];
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  drawConnectors(ctx,lm,HAND_CONNECTIONS,{color:"#ff4d6d",lineWidth:4});
  drawLandmarks(ctx,lm,{color:"white",radius:3});

  const fingers = countFingers(lm);
  const now = Date.now();
  let gesture=null;

  if(isHeart(lm)) gesture="heart";
  else if(isKoreanHeart(lm)) gesture="korean";
  else if(fingers===1) gesture="hey";
  else if(fingers===2) gesture="miss";
  else if(fingers===3) gesture="love";
  else if(fingers===4) gesture="fire";
  else if(fingers===5) gesture="kiss";
  else if(fingers===0) gesture="hug";

  if(gesture && (gesture!==lastGesture || now-lastTime>GESTURE_DELAY)){
    lastGesture=gesture;
    lastTime=now;
    triggerGesture(gesture);
  }
}

function countFingers(lm){
  let c=0;
  const tips=[8,12,16,20];
  for(let i=0;i<4;i++){
    if(lm[tips[i]].y < lm[tips[i]-2].y) c++;
  }
  if(lm[4].x > lm[3].x) c++;
  return c;
}

function isHeart(lm){ return dist(lm[8],lm[12])<0.04; }
function isKoreanHeart(lm){ return dist(lm[4],lm[8])<0.04; }
function dist(a,b){ return Math.hypot(a.x-b.x,a.y-b.y); }

function showEffect(type){
  effectLayer.innerHTML="";
  nameOverlay.style.opacity="0";
  const e=document.createElement("div");

  if(type==="heart"){e.className="bigHeart"; e.innerHTML="❤️"; nameOverlay.style.opacity="1";}
  if(type==="kiss"){e.className="bigKiss"; e.innerHTML="💋";}
  if(type==="hug"){e.className="bigHug"; e.innerHTML="🤗";}
  if(type==="fire"){e.className="bigFire"; e.innerHTML="🔥";}
  if(type==="star"){e.className="bigStar"; e.innerHTML="✨";}

  effectLayer.appendChild(e);
  setTimeout(()=>{
    effectLayer.innerHTML="";
    nameOverlay.style.opacity="0";
  },1400);
}

function triggerGesture(g){

  if(g==="heart"){
    love=Math.min(100,love+10);
    loveFill.style.height=love+"%";
    message.innerHTML="You stole my heart 💖";
    showEffect("heart");
  }

  if(g==="korean"){message.innerHTML="So cute 🫰"; showEffect("heart");}
  if(g==="hey"){message.innerHTML="Hey you 😏"; showEffect("star");}
  if(g==="miss"){message.innerHTML="Missing you ✌️"; showEffect("star");}
  if(g==="love"){message.innerHTML="I love you 💕"; showEffect("heart");}
  if(g==="fire"){message.innerHTML="You drive me crazy 🔥"; showEffect("fire");}
  if(g==="kiss"){message.innerHTML="Sending kiss 💋"; showEffect("kiss");}
  if(g==="hug"){message.innerHTML="Virtual hug 🤗"; showEffect("hug");}
}




