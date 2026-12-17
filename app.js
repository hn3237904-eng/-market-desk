const API="https://fapi.binance.com";
const state={tickers:[],premiums:[],symbol:"BTCUSDT",interval:"15m",klines:[],socket:null,lastUpdate:null};
const $=id=>document.getElementById(id);
const fmt=(n,d=2)=>Number(n).toLocaleString("en-US",{maximumFractionDigits:d});
const money=n=>{n=Number(n)||0;return n>=1e9?(n/1e9).toFixed(2)+"B":n>=1e6?(n/1e6).toFixed(2)+"M":n>=1e3?(n/1e3).toFixed(1)+"K":fmt(n,0)};
const pct=n=>`${Number(n)>=0?"+":""}${fmt(n,2)}%`;
function setColor(el,n){el.classList.remove("positive","negative");el.classList.add(Number(n)>=0?"positive":"negative")}
function priceFmt(n){n=Number(n);return n>=1000?fmt(n,2):n>=1?fmt(n,4):fmt(n,6)}
async function get(path){const r=await fetch(API+path);if(!r.ok)throw new Error("Binance API "+r.status);return r.json()}
async function loadOverview(){
  try{
    const [tickers,premiums]=await Promise.all([get("/fapi/v1/ticker/24hr"),get("/fapi/v1/premiumIndex")]);
    state.tickers=tickers.filter(x=>x.symbol.endsWith("USDT"));
    state.premiums=premiums;
    const by=s=>state.tickers.find(x=>x.symbol===s);
    const btc=by("BTCUSDT"),eth=by("ETHUSDT");
    $("btcPrice").textContent=btc?priceFmt(btc.lastPrice):"--";$("btcChange").textContent=btc?pct(btc.priceChangePercent):"--";setColor($("btcChange"),btc?.priceChangePercent||0);
    $("ethPrice").textContent=eth?priceFmt(eth.lastPrice):"--";$("ethChange").textContent=eth?pct(eth.priceChangePercent):"--";setColor($("ethChange"),eth?.priceChangePercent||0);
    const top=state.tickers.reduce((s,x)=>s+Number(x.quoteVolume||0),0);$("totalVolume").textContent=money(top);
    const now=new Date();state.lastUpdate=now;$("updateTime").textContent=now.toLocaleTimeString("zh-CN",{hour12:false});$("lastUpdatedSide").textContent="更新于 "+now.toLocaleTimeString("zh-CN",{hour12:false});
    $("connectionDetails").textContent="Binance USDⓈ-M Futures REST 接口正常；最近更新 "+now.toLocaleString("zh-CN");
    renderWatch();renderOpportunity();renderMarket();renderSignals();
  }catch(e){$("connectionDetails").textContent="行情接口暂时不可用："+e.message;console.error(e)}
}
function premium(symbol){return state.premiums.find(x=>x.symbol===symbol)}
function renderWatch(){
  const arr=[...state.tickers].sort((a,b)=>Math.abs(b.priceChangePercent)-Math.abs(a.priceChangePercent)).slice(0,7);
  $("watchList").innerHTML=arr.map(x=>`<div class="watch-row"><div><b>${x.symbol}</b><small>24h 成交额 ${money(x.quoteVolume)}</small></div><strong>${priceFmt(x.lastPrice)}</strong><strong class="${Number(x.priceChangePercent)>=0?"positive":"negative"}">${pct(x.priceChangePercent)}</strong></div>`).join("");
}
function renderOpportunity(){
  const q=($("opSearch")?.value||"").toUpperCase(),sort=$("opSort")?.value||"change";
  let arr=state.tickers.filter(x=>x.symbol.includes(q));
  arr.sort((a,b)=>sort==="volume"?Number(b.quoteVolume)-Number(a.quoteVolume):sort==="changeDown"?Number(a.priceChangePercent)-Number(b.priceChangePercent):Math.abs(Number(b.priceChangePercent))-Math.abs(Number(a.priceChangePercent)));
  $("opTable").innerHTML=arr.slice(0,100).map(x=>`<tr><td><b>${x.symbol}</b></td><td>${priceFmt(x.lastPrice)}</td><td class="${Number(x.priceChangePercent)>=0?"positive":"negative"}">${pct(x.priceChangePercent)}</td><td>${money(x.quoteVolume)}</td><td>${priceFmt(x.highPrice)}</td><td>${priceFmt(x.lowPrice)}</td></tr>`).join("")||'<tr><td colspan="6">没有匹配的交易对</td></tr>';
}
function renderMarket(){
  const q=($("marketSearch")?.value||"").toUpperCase();
  const arr=state.tickers.filter(x=>x.symbol.includes(q)).sort((a,b)=>Number(b.quoteVolume)-Number(a.quoteVolume)).slice(0,100);
  $("marketTable").innerHTML=arr.map(x=>{const p=premium(x.symbol);return `<tr><td><b>${x.symbol}</b></td><td>${priceFmt(x.lastPrice)}</td><td>${p?priceFmt(p.markPrice):"--"}</td><td class="${Number(x.priceChangePercent)>=0?"positive":"negative"}">${pct(x.priceChangePercent)}</td><td>${p?(Number(p.lastFundingRate)*100).toFixed(4)+"%":"--"}</td><td>${money(x.quoteVolume)}</td></tr>`}).join("")||'<tr><td colspan="6">没有匹配的交易对</td></tr>';
}
function renderSignals(){
  const majors=["BTCUSDT","ETHUSDT","BNBUSDT","SOLUSDT","XRPUSDT"];
  $("signalGrid").innerHTML=majors.map(s=>{const t=state.tickers.find(x=>x.symbol===s);const p=premium(s);let desc="等待行情数据";if(t){const c=Number(t.priceChangePercent);desc=c>2?"24h 涨幅较大，留意波动与回撤。":c< -2?"24h 跌幅较大，留意波动与反弹风险。":"24h 价格波动相对温和，继续观察。"}return `<article class="signal-card"><h3>${s}</h3><strong class="${Number(t?.priceChangePercent)>=0?"positive":"negative"}">${t?pct(t.priceChangePercent):"--"}</strong><p>${desc}</p><p>资金费率：${p?(Number(p.lastFundingRate)*100).toFixed(4)+"%":"--"}</p><p>规则：24h 涨跌幅观察（非买卖信号）</p></article>`}).join("");
}
async function loadChart(){
  try{
    const [rows,oi]=await Promise.all([get(`/fapi/v1/klines?symbol=${state.symbol}&interval=${state.interval}&limit=90`),get(`/fapi/v1/openInterest?symbol=${state.symbol}`)]);
    state.klines=rows;$("oiLabel").textContent="持仓量："+money(oi.openInterest);
    const t=state.tickers.find(x=>x.symbol===state.symbol),p=premium(state.symbol);
    if(t){$("selectedPrice").textContent=priceFmt(t.lastPrice);$("selectedChange").textContent=pct(t.priceChangePercent);setColor($("selectedChange"),t.priceChangePercent)}
    $("fundingLabel").textContent="资金费率："+(p?(Number(p.lastFundingRate)*100).toFixed(4)+"%":"--");
    drawChart(rows);
  }catch(e){console.error(e);$("oiLabel").textContent="K线/持仓量暂不可用"}
}
function drawChart(rows){
  const canvas=$("priceChart"),ctx=canvas.getContext("2d"),w=canvas.clientWidth,h=230,dpr=window.devicePixelRatio||1;
  canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);
  if(!rows?.length)return;
  const vals=rows.map(r=>Number(r[4])),lo=Math.min(...vals),hi=Math.max(...vals),pad=14,range=(hi-lo)||1;
  ctx.strokeStyle="#edf0f5";ctx.lineWidth=1;
  for(let i=0;i<4;i++){let y=pad+i*(h-2*pad)/3;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
  ctx.beginPath();vals.forEach((v,i)=>{const x=i*(w-8)/(vals.length-1)+4,y=h-pad-(v-lo)/range*(h-2*pad);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});
  ctx.strokeStyle=vals[vals.length-1]>=vals[0]?"#16a477":"#dc5a67";ctx.lineWidth=2;ctx.stroke();
  const last=vals[vals.length-1],y=h-pad-(last-lo)/range*(h-2*pad);ctx.fillStyle="#456fe8";ctx.beginPath();ctx.arc(w-4,y,3,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#98a3b1";ctx.font="10px sans-serif";ctx.fillText(priceFmt(hi),4,11);ctx.fillText(priceFmt(lo),4,h-3);
}
function connectTicker(){
  if(state.socket){state.socket.close();state.socket=null}
  const stream=state.symbol.toLowerCase()+"@ticker";
  const ws=new WebSocket("wss://fstream.binance.com/ws/"+stream);state.socket=ws;
  ws.onmessage=e=>{const d=JSON.parse(e.data);$("selectedPrice").textContent=priceFmt(d.c);$("selectedChange").textContent=pct(d.P);setColor($("selectedChange"),d.P)};
  ws.onclose=()=>{if(state.socket===ws)setTimeout(connectTicker,5000)};
  ws.onerror=()=>ws.close();
}
function goTab(tab){
  document.querySelectorAll(".tab-panel").forEach(x=>x.classList.toggle("active",x.id===tab));
  document.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x.dataset.tab===tab));
  const titles={dashboard:"驾驶舱",opportunities:"机会中心",market:"市场中心",signals:"信号中心",history:"历史统计",subscription:"订阅中心",settings:"数据连接与设置"};
  $("pageTitle").textContent=titles[tab]||"驾驶舱";
  if(tab==="market")renderMarket();
}
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>goTab(b.dataset.tab)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>goTab(b.dataset.goto)));
$("symbolSelect").addEventListener("change",e=>{state.symbol=e.target.value;loadChart();connectTicker()});
document.querySelectorAll(".interval").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".interval").forEach(x=>x.classList.remove("active"));b.classList.add("active");state.interval=b.dataset.interval;loadChart()}));
$("opSearch").addEventListener("input",renderOpportunity);$("opSort").addEventListener("change",renderOpportunity);$("marketSearch").addEventListener("input",renderMarket);
$("refreshBtn").addEventListener("click",async()=>{await loadOverview();await loadChart()});$("reloadData").addEventListener("click",async()=>{await loadOverview();await loadChart()});
window.addEventListener("resize",()=>drawChart(state.klines));
function clock(){ $("clock").textContent=new Date().toLocaleTimeString("zh-CN",{hour12:false})}
clock();setInterval(clock,1000);
(async()=>{await loadOverview();await loadChart();connectTicker();setInterval(loadOverview,20000);setInterval(loadChart,60000)})();
