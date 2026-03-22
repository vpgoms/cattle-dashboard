// 🔥 YOUR TWO TOKENS
const TOKEN_HEALTH = "Hs0wGEI_8Li4MyOyL-hpSDZoTlKXawj_";
const TOKEN_HEART = "lGiKGuGSM3CwPl_RuUxhewqdKtRz0aKc";

// Fetch from Blynk
async function getData(token, pin){
    let url = `https://blynk.cloud/external/api/get?token=${token}&${pin}`;
    let res = await fetch(url);
    return parseFloat(await res.text());
}

// Gauge function
function createGauge(id,max){
return new Chart(document.getElementById(id),{
type:"doughnut",
data:{datasets:[{data:[0,max],backgroundColor:["#2ecc71","#e0e0e0"]}]},
options:{rotation:-90,circumference:180,plugins:{legend:{display:false}}}
})
}

// Gauges
const tempGauge=createGauge("tempGauge",42)
const hrGauge=createGauge("hrGauge",120)
const gasGauge=createGauge("gasGauge",600)
const actGauge=createGauge("actGauge",10)
const estrusGauge=createGauge("estrusGauge",100)
const healthGauge=createGauge("healthGauge",100)

// Graphs
const tempChart=new Chart(document.getElementById("tempChart"),{
type:"line",
data:{labels:[],datasets:[{label:"Temp",data:[],borderColor:"red"}]}
})

const healthChart=new Chart(document.getElementById("healthChart"),{
type:"line",
data:{labels:[],datasets:[{label:"Health",data:[],borderColor:"green"}]}
})

// Notification
function showNotification(msg,color){
let box=document.createElement("div")
box.innerHTML=msg
box.style.position="fixed"
box.style.top="20px"
box.style.right="20px"
box.style.background=color
box.style.color="white"
box.style.padding="10px"
document.body.appendChild(box)
setTimeout(()=>box.remove(),3000)
}

// MAIN LOOP
setInterval(async ()=>{

let temp = await getData(TOKEN_HEALTH,"V5")
let gas  = await getData(TOKEN_HEALTH,"V4")
let act  = await getData(TOKEN_HEALTH,"V3")
let hr   = await getData(TOKEN_HEART,"V1")

// Calculations
let estrus=Math.min(100,Math.max(0,(temp-36)*20 + act*5))
let health=Math.min(100,Math.max(0,100-(gas/10 + hr/5)))

// Update text
tempValue.innerHTML=temp+" °C"
hrValue.innerHTML=hr+" BPM"
gasValue.innerHTML=gas
actValue.innerHTML=act
estrusValue.innerHTML=Math.floor(estrus)+"%"
healthValue.innerHTML=Math.floor(health)+"%"

// Update gauges
tempGauge.data.datasets[0].data=[temp,42-temp]
hrGauge.data.datasets[0].data=[hr,120-hr]
gasGauge.data.datasets[0].data=[gas,600-gas]
actGauge.data.datasets[0].data=[act,10-act]
estrusGauge.data.datasets[0].data=[estrus,100-estrus]
healthGauge.data.datasets[0].data=[health,100-health]

tempGauge.update()
hrGauge.update()
gasGauge.update()
actGauge.update()
estrusGauge.update()
healthGauge.update()

// Graph
let time=new Date().toLocaleTimeString()

tempChart.data.labels.push(time)
tempChart.data.datasets[0].data.push(temp)

healthChart.data.labels.push(time)
healthChart.data.datasets[0].data.push(health)

if(tempChart.data.labels.length>20){
tempChart.data.labels.shift()
tempChart.data.datasets[0].data.shift()
healthChart.data.labels.shift()
healthChart.data.datasets[0].data.shift()
}

tempChart.update()
healthChart.update()

// Status
if(temp>38.5 && act>6){
cowStatus.innerHTML="🔴 Estrus Detected"
showNotification("🚨 Estrus Alert","#d62828")
}
else if(hr>90 || gas>450){
cowStatus.innerHTML="🟡 Health Warning"
showNotification("⚠ Warning","#f77f00")
}
else{
cowStatus.innerHTML="🟢 Healthy"
}

},2000)