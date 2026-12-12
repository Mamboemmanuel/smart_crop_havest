/* =========================================================================
   Smart Harvest - ESP32 Receiver (Final merged)
   - Full dashboard, OTA, UI preserved
   - Enhanced sprinkler logic (safe LOW on full signal loss, resume logic)
   - Smooth curve historical chart with axes labelled (Moisture (%) vs Time HH:MM)
   ========================================================================= */

#include <WiFi.h>
#include <WebServer.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <ArduinoOTA.h>
#include <Arduino.h>

// ====== User configuration =====
// ===== Wi-Fi AP Credentials =====
const char* ssid = "SmartHarvest";
const char* password = "Learnify123";

// ===== LoRa UART Pins =====
#define LORA_RX 16   // ESP32 RX pin connected to LoRa TX
#define LORA_TX 17   // ESP32 TX pin connected to LoRa RX
#define SPRINKLER_PIN 4 // Relay or Pump control

// ===== LCD Setup =====
LiquidCrystal_I2C lcd(0x27, 16, 2); // 16x2 at 0x27

// ===== LoRa Serial =====
HardwareSerial LoRaSerial(1);

// ===== Sensor Variables =====
float sensor1_value = 0.0;
float sensor2_value = 0.0;
float sensor3_value = 0.0;

bool sensor1_ok = false;
bool sensor2_ok = false;
bool sensor3_ok = false;

unsigned long lastSensor1Time = 0;
unsigned long lastSensor2Time = 0;
unsigned long lastSensor3Time = 0;
const unsigned long SIGNAL_TIMEOUT = 5000; // 5 seconds

// ====== Web server ======
WebServer server(80);

// track last time a client requested /data (used for connection dot status)
unsigned long lastClientRequest = 0;

// ====== History & logs ======
const int HISTORY_MAX = 60; // more points for smoother curves
float histSens1[HISTORY_MAX];
float histSens2[HISTORY_MAX];
float histSens3[HISTORY_MAX];
unsigned long histTimes[HISTORY_MAX];
int histCount = 0;

const int LOG_MAX = 200;
String logs[LOG_MAX];
int logCount = 0;

// Sprinkler state: use "LOW" (off) and "HIGH" (on)
String sprinklerState = "LOW";

// Sprinkler auto-safety tracking
bool signalLost = false;
String previousSprinklerState = "LOW";

// ====== Helpers ======
void addLog(const String &s) {
  String entry = "[" + String(millis() / 1000) + "s] " + s;
  if (logCount < LOG_MAX) logs[logCount++] = entry;
  else {
    for (int i = 1; i < LOG_MAX; i++) logs[i - 1] = logs[i];
    logs[LOG_MAX - 1] = entry;
  }
  Serial.println(entry);
}

void appendHistory(float s1, float s2, float s3) {
  unsigned long t = millis();
  if (histCount < HISTORY_MAX) {
    histSens1[histCount] = s1;
    histSens2[histCount] = s2;
    histSens3[histCount] = s3;
    histTimes[histCount] = t;
    histCount++;
  } else {
    for (int i = 1; i < HISTORY_MAX; i++) {
      histSens1[i - 1] = histSens1[i];
      histSens2[i - 1] = histSens2[i];
      histSens3[i - 1] = histSens3[i];
      histTimes[i - 1] = histTimes[i];
    }
    histSens1[HISTORY_MAX - 1] = s1;
    histSens2[HISTORY_MAX - 1] = s2;
    histSens3[HISTORY_MAX - 1] = s3;
    histTimes[HISTORY_MAX - 1] = t;
  }
}

float moisturePercentFromADC(int raw) {
  const int ADC_MAX = 4095;
  float pct = 100.0f * (1.0f - (float)raw / (float)ADC_MAX);
  if (pct < 0)pct = 0; if (pct > 100)pct = 100;
  return pct;
}

String jsArrayFromFloat(const float arr[], int cnt) {
  String s = "[";
  for (int i = 0; i < cnt; i++) {
    if (i) s += ",";
    s += String(arr[i], 1);
  }
  s += "]";
  return s;
}

String jsArrayFromLabels(const unsigned long times[], int cnt) {
  // produce ["HH:MM","HH:MM",...]
  String s = "[";
  for (int i = 0; i < cnt; i++) {
    if (i) s += ",";
    unsigned long sec = (times[i] / 1000) % 86400UL;
    int hh = sec / 3600;
    int mm = (sec % 3600) / 60;
    char buf[8];
    snprintf(buf, sizeof(buf), "\"%02d:%02d\"", hh, mm);
    s += String(buf);
  }
  s += "]";
  return s;
}

// ====== Build HTML page (keeps your layout, JS improved) ======
String htmlPage() {
  String html = "<!DOCTYPE html><html lang='en'><head><meta charset='UTF-8'><meta name='viewport' content='width=device-width, initial-scale=1.0'><title>Smart Harvest</title>";

  html += R"rawliteral(
  <style>
    :root{--bg:#f3f4f6;--card:#fff;--muted:#6b7280;--accent-blue:#3b82f6;--accent-red:#ef4444;--accent-green:#22c55e;}
    body{font-family:Inter,Arial,sans-serif;margin:0;padding:18px;background:var(--bg);color:#1f2937;}
    .container{max-width:1100px;margin:0 auto;}
    .card{padding:18px;border-radius:12px;box-shadow:0 6px 18px rgba(0,0,0,0.06);margin-bottom:16px;}
    .row{display:flex;gap:16px;flex-wrap:wrap;justify-content:center;}
    .col{flex:1;min-width:250px;text-align:center;}
    h1{margin:0 0 6px 0;font-size:26px;}
    .muted{color:var(--muted);}
    .gauge-wrap{position:relative;width:150px;height:150px;margin:0 auto;display:flex;align-items:center;justify-content:center;}
    .gauge-wrap canvas{display:block;margin:0 auto;}
    .gauge-value{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px;text-align:center;line-height:1.05;}
    .btn{padding:10px 16px;border-radius:999px;border:none;cursor:pointer;font-weight:600;}
    .btn-green{background:var(--accent-green);color:#fff;}
    .btn-red{background:var(--accent-red);color:#fff;}
    #log-container{height:200px;overflow:auto;background:#fff;padding:10px;border-radius:8px;border:1px solid #e5e7eb;font-family:monospace;font-size:13px;color:#6b7280;}
    #ai-advisory-container{min-height:80px;background:#fff;padding:12px;border-radius:8px;border:1px solid #e5e7eb;font-size:14px;color:#4b5563;line-height:1.6;}
    canvas{display:block;}
    .theme-toggle{background:transparent;border:0;cursor:pointer;padding:6px;border-radius:999px;}
    .hidden{display:none;}
    .sensor1-card{background:#e6f1fe;}
    .sensor2-card{background:#fee6e6;}
    .sensor3-card{background:#e8fdef;}
    .sensor1-card h3, #moisture-value{color:#1f2937;}
    .sensor2-card h3, #temperature-value{color:#1f2937;}
    .sensor3-card h3, #humidity-value{color:#1f2937;}
    body.dark-theme{background:#0f172a;color:#f3f4f6;}
    body.dark-theme .card{background:#0f172a;}
    body.dark-theme .sensor1-card{background:#1c2b4c;}
    body.dark-theme .sensor2-card{background:#3b1b1b;}
    body.dark-theme .sensor3-card{background:#1e3a2b;}
    body.dark-theme .muted{color:#d1d5db;}
    body.dark-theme #moon-icon{stroke:#ffffff;}
    body.dark-theme #log-container{color:#9ca3af;}
    body.dark-theme #ai-advisory-container{background:#1e293b;color:#e2e8f0;border-color:#334155;}
    body.dark-theme .sensor1-card h3,body.dark-theme #sensor1_value{color:#ffffff;}
    body.dark-theme .sensor2-card h3,body.dark-theme #sensor2_value{color:#ffffff;}
    body.dark-theme .sensor3-card h3,body.dark-theme #sensor3_value{color:#ffffff;}
    @media (max-width:700px){ .gauge-wrap{width:120px;height:120px;} .gauge-value{font-size:14px;} .card{padding:12px;} }
    /* Center sprinkler button */
    .sprinkler-row { display:flex; justify-content:center; align-items:center; }
    /* status dot style */
    .status-dot { width:12px; height:12px; border-radius:50%; display:inline-block; box-shadow:0 2px 6px rgba(0,0,0,0.12); }
    /* Chart labels */
    .chart-title { font-weight:700; margin-bottom:6px; }
    /* Modal styles */
    .modal-overlay { position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(0,0,0,0.5); display:flex; align-items:center; justify-content:center; z-index:1000; }
    .modal-overlay.hidden { display:none; }
    .modal-content { background:var(--card); padding:24px; border-radius:12px; width:90%; max-width:500px; box-shadow:0 10px 25px rgba(0,0,0,0.1); position:relative; }
    .modal-close { position:absolute; top:12px; right:16px; font-size:24px; cursor:pointer; background:none; border:none; color:var(--muted); }
    .modal-body { margin-top:16px; }
    .nutrient-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:16px; }
    .nutrient-item { background:var(--bg); padding:12px; border-radius:8px; text-align:center; }
    .nutrient-item strong { display:block; font-size:18px; color:var(--accent-blue); }
    body.dark-theme .modal-content { background:#0f172a; border:1px solid #334155; }
    body.dark-theme .nutrient-item { background:#1e293b; }
  </style>
  )rawliteral";

  html += "</head><body><div class='container'>";

  // Header + theme toggle
  html += R"rawliteral(
    <div class='card' style='display:flex;align-items:center;justify-content:space-between;'>
      <div style='text-align:center;flex:1;'>
        <h1>Smart Harvest</h1>
        <div class='muted'>Mokungu farm, Ofua III, Rhino camp</div>
      </div>
      <div style='display:flex;align-items:center;gap:8px'>
        <button id='theme-toggle' class='theme-toggle' title='Toggle theme'>
          <svg id='moon-icon' class='hidden' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' xmlns='http://www.w3.org/2000/svg'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z'></path></svg>
          <svg id='sun-icon' width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' xmlns='http://www.w3.org/2000/svg'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z'></path></svg>
        </button>
      </div>
    </div>
  )rawliteral";

  // Status (includes status-dot)
  html += R"rawliteral(
    <div class='card' style='display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;'>
      <div style='display:flex;align-items:center;gap:12px;'>
        <span id='status-dot' class='status-dot' style='background:#22c55e'></span>
        <div>
          <div style='font-weight:600'>Connected:</div>
          <div class='muted'> SmartHarvest_RX</div>
        </div>
      </div>
      <div class='muted'>Backend: <span style='font-family:monospace'>CIC</span></div>
    </div>
  )rawliteral";

  // Gauges
  html += R"rawliteral(
  <div class='row' style='margin-bottom:10px;'>
    <div class='card col sensor1-card'><h3>sensor1</h3>
      <div class='gauge-wrap'><canvas id='sensor1-gauge' width='150' height='150'></canvas>
      <div class='gauge-value' id='sensor1-value'>--</div></div>
    </div>
    <div class='card col sensor2-card'><h3>sensor2</h3>
      <div class='gauge-wrap'><canvas id='sensor2-gauge' width='150' height='150'></canvas>
      <div class='gauge-value' id='sensor2-value'>--</div></div>
    </div>
    <div class='card col sensor3-card'><h3>sensor3</h3>
      <div class='gauge-wrap'><canvas id='sensor3-gauge' width='150' height='150'></canvas>
      <div class='gauge-value' id='sensor3-value'>--</div></div>
    </div>
  </div>
  )rawliteral";

  // AI Advisory Button
  html += R"rawliteral(
  <div class='row' style='margin-bottom:12px; justify-content:center;'>
    <button id='open-advisory-btn' class='btn' style='font-size:16px; padding:12px 24px; width:100%; max-width:400px; background:#3b82f6; color:#fff;'>Analyze Soil Health</button>
  </div>
  )rawliteral";

  // History chart (with explicit title)
  html += "<div class='card'><div class='chart-title'>Historical Moisture Readings</div><canvas id='historyChart' width='1000' height='280' style='width:100%;height:280px;'></canvas></div>";

  // Sprinkler & logs
  html += R"rawliteral(
  <div class='row' style='margin-top:12px;'>
    <div class='card col' style='min-width:320px;'>
      <h3>Sprinkler Control</h3>
      <div class='sprinkler-row' style='min-height:56px;'>
         <button id='sprinkler-toggle' class='btn btn-green'>Sprinkler: LOW</button>
      </div>
    </div>
    <div class='card col' style='min-width:320px;'>
      <h3>System Log</h3>
      <div id='log-container'></div>
    </div>
  </div>
  </div>

  <!-- Modal for AI Advisory -->
  <div id='advisory-modal' class='modal-overlay hidden'>
    <div class='modal-content'>
      <button id='close-advisory-btn' class='modal-close'>&times;</button>
      <h2>Soil Analysis & Advisory</h2>
      <div class='modal-body'>
        <div class='nutrient-grid'>
          <div class='nutrient-item'>
            <div class='muted'>Soil pH</div>
            <strong>6.8</strong>
          </div>
          <div class='nutrient-item'>
            <div class='muted'>Nitrogen (N)</div>
            <strong>Adequate</strong>
          </div>
          <div class='nutrient-item'>
            <div class='muted'>Phosphorus (P)</div>
            <strong>Low</strong>
          </div>
          <div class='nutrient-item'>
            <div class='muted'>Potassium (K)</div>
            <strong>Adequate</strong>
          </div>
        </div>
        <h3>AI Recommendation</h3>
        <div id='ai-advisory-container'>
          Awaiting sensor data analysis...
        </div>
      </div>
    </div>
  </div>
  )rawliteral";

  // JS: corrected and optimized (smooth curves + axis labels)
  html += R"rawliteral(
<script>
let gaugeTargets={s1:0,s2:0,s3:0};
let gaugeCurrent={s1:0,s2:0,s3:0};
let sprinkler='LOW';
window.animating=false;

// When client calls /data frequently => dashboard considered connected
function setConnectionDot(isConnected){
  const dot = document.getElementById('status-dot');
  if(!dot) return;
  if(isConnected) dot.style.background = '#22c55e'; // green
  else dot.style.background = '#ef4444'; // red
}

function applyTheme(theme){
  const body=document.body,sun=document.getElementById('sun-icon'),moon=document.getElementById('moon-icon');
  if(theme==='dark'){body.classList.add('dark-theme');moon.classList.remove('hidden');sun.classList.add('hidden');}
  else{body.classList.remove('dark-theme');sun.classList.remove('hidden');moon.classList.add('hidden');}
}

// Draw single gauge base arc and progress arc
function drawGauge(id,value,max,color, faded){
  const c=document.getElementById(id); if(!c) return;
  const ctx=c.getContext('2d'); const w=c.width,h=c.height; ctx.clearRect(0,0,w,h);
  const cx=w/2,cy=h/2,r=Math.min(w,h)/2-12;
  const start=Math.PI*0.75,end=Math.PI*2.25;
  // background arc
  ctx.beginPath(); ctx.lineWidth=12; ctx.strokeStyle='rgba(229,231,235,0.9)';
  ctx.arc(cx,cy,r,start,end,false); ctx.stroke();
  // progress arc
  const ratio = Math.max(0, Math.min(1, value/max));
  const valEnd = start + (end - start) * ratio;
  ctx.beginPath(); ctx.lineWidth=12; ctx.lineCap='round';
  if(faded) ctx.strokeStyle = color + '66'; else ctx.strokeStyle = color;
  ctx.shadowBlur = 8; ctx.shadowColor = color;
  ctx.arc(cx,cy,r,start,valEnd,false); ctx.stroke();
  ctx.shadowBlur = 0;
}

// animate numeric gauge values towards target
function animateGauges(){
  let changed=false;
  ['s1','s2','s3'].forEach(key=>{
    const diff = gaugeTargets[key] - gaugeCurrent[key];
    if(Math.abs(diff) > 0.05){ gaugeCurrent[key] += diff * 0.12; changed=true; }
    else gaugeCurrent[key] = gaugeTargets[key];
  });
  drawGauge('sensor1-gauge', gaugeCurrent.s1, 100, '#16a34a', document.getElementById('sensor1-value').dataset.nosig === '1');
  drawGauge('sensor2-gauge', gaugeCurrent.s2, 100, '#3b82f6', document.getElementById('sensor2-value').dataset.nosig === '1');
  drawGauge('sensor3-gauge', gaugeCurrent.s3, 100, '#f59e0b', document.getElementById('sensor3-value').dataset.nosig === '1');
  if(changed) requestAnimationFrame(animateGauges);
  else window.animating=false;
}

// draw smooth curve helper: quadratic smoothing between points
function drawSmoothCurve(ctx, arr, mapX, mapY) {
  if (!arr || arr.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(mapX(0), mapY(arr[0]));
  for (let i = 1; i < arr.length; i++) {
    const x0 = mapX(i-1), y0 = mapY(arr[i-1]);
    const x1 = mapX(i),   y1 = mapY(arr[i]);
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    ctx.quadraticCurveTo(x0, y0, cx, cy);
  }
  // finish to last point
  const lastIdx = arr.length - 1;
  ctx.lineTo(mapX(lastIdx), mapY(arr[lastIdx]));
  ctx.stroke();
}

// History chart drawing (smooth curves, axis labels)
function drawHistory(id,a1,a2,a3,labels){
  const c=document.getElementById(id); if(!c) return; const ctx=c.getContext('2d'); const w=c.width,h=c.height;
  ctx.clearRect(0,0,w,h);
  const ml=60,mr=20,mt=28,mb=40; const plotW=w-ml-mr,plotH=h-mt-mb;
  const n=Math.max(1,Math.max(a1.length,Math.max(a2.length,a3.length)));
  let arrAll = a1.concat(a2,a3);
  if(arrAll.length===0) arrAll=[0];
  let minY=Math.min(0, ...arrAll); let maxY=Math.max(50, ...arrAll);
  if(maxY-minY<10) maxY = minY + 10;
  const isDark=document.body.classList.contains('dark-theme');

  // background
  ctx.fillStyle = isDark ? '#071224' : '#ffffff';
  ctx.fillRect(0,0,w,h);

  // plot panel
  ctx.fillStyle = isDark ? '#071224' : '#ffffff';
  ctx.fillRect(ml-1,mt-1,plotW+2,plotH+2);

  // grid & Y-axis labels
  ctx.font='12px Arial'; ctx.fillStyle=isDark?'#cbd5e1':'#666';
  const gridLines=4;
  ctx.strokeStyle = isDark? '#ffffff11' : '#00000008';
  for(let g=0; g<=gridLines; g++){
    const y = mt + plotH*(g/gridLines);
    ctx.beginPath(); ctx.moveTo(ml,y); ctx.lineTo(ml+plotW,y); ctx.stroke();
    const val = (maxY - (maxY-minY)*(g/gridLines)).toFixed(0);
    ctx.fillText(val + '%', 6, y+4);
  }

  // X-axis labels (down-sample if too many)
  const maxLabels = 8;
  const step = Math.max(1, Math.floor(n / maxLabels));
  ctx.textAlign = 'center';
  ctx.fillStyle = isDark? '#cbd5e1' : '#666';
  for (let i=0;i<n;i+=step) {
    const x = ml + plotW * (i / Math.max(1, n-1));
    const lbl = labels && labels[i] ? labels[i] : '';
    ctx.fillText(lbl, x, mt + plotH + 18);
  }

  // map helpers
  function mapX(i){ return ml + plotW*(i/(Math.max(1,n-1))); }
  function mapY(v){ return mt + plotH - ((v-minY)/(maxY-minY))*plotH; }

  // draw filled curve with gradient and smooth stroke
  function drawFilledCurve(arr, colorHex) {
    if(!arr || arr.length<2) return;
    // stroke (smooth)
    ctx.lineWidth = 2.6; ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.strokeStyle = colorHex;
    ctx.beginPath();
    // using quadratic smoothing
    ctx.moveTo(mapX(0), mapY(arr[0]));
    for (let i = 1; i < arr.length; i++) {
      const x0 = mapX(i-1), y0 = mapY(arr[i-1]);
      const x1 = mapX(i),   y1 = mapY(arr[i]);
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      ctx.quadraticCurveTo(x0, y0, cx, cy);
    }
    ctx.stroke();

    // fill area under curve
    const grad = ctx.createLinearGradient(0,mt,0,mt+plotH);
    // convert hex to rgba
    function hexToRGBA(hex, a){
      const r = parseInt(hex.substr(1,2),16);
      const g = parseInt(hex.substr(3,2),16);
      const b = parseInt(hex.substr(5,2),16);
      return 'rgba('+r+','+g+','+b+','+a+')';
    }
    ctx.beginPath();
    ctx.moveTo(mapX(0), mapY(arr[0]));
    for (let i = 1; i < arr.length; i++) {
      const x0 = mapX(i-1), y0 = mapY(arr[i-1]);
      const x1 = mapX(i),   y1 = mapY(arr[i]);
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      ctx.quadraticCurveTo(x0, y0, cx, cy);
    }
    // close to bottom
    ctx.lineTo(ml+plotW, mt+plotH);
    ctx.lineTo(ml, mt+plotH);
    ctx.closePath();
    ctx.fillStyle = hexToRGBA(colorHex, 0.12);
    ctx.fill();

    // points
    ctx.fillStyle = colorHex;
    for(let i=0;i<arr.length;i++){
      const x=mapX(i), y=mapY(arr[i]);
      ctx.beginPath(); ctx.arc(x,y,3,0,2*Math.PI); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.9; ctx.stroke();
    }
  }

  // Draw legend
  ctx.font='12px Arial';
  ctx.fillStyle = isDark? '#cbd5e1' : '#333';
  ctx.fillText('S1', ml + 10, mt - 6);
  ctx.fillStyle = '#16a34a'; ctx.fillRect(ml + 28, mt - 14, 14, 8);
  ctx.fillStyle = isDark? '#cbd5e1' : '#333';
  ctx.fillText('S2', ml + 80, mt - 6);
  ctx.fillStyle = '#3b82f6'; ctx.fillRect(ml + 98, mt - 14, 14, 8);
  ctx.fillStyle = isDark? '#cbd5e1' : '#333';
  ctx.fillText('S3', ml + 150, mt - 6);
  ctx.fillStyle = '#f59e0b'; ctx.fillRect(ml + 168, mt - 14, 14, 8);

  drawFilledCurve(a1, '#16a34a'); // green
  drawFilledCurve(a2, '#3b82f6'); // blue
  drawFilledCurve(a3, '#f59e0b'); // orange

  // axis labels
  ctx.fillStyle = isDark? '#cbd5e1' : '#666';
  ctx.textAlign = 'center';
  ctx.fillText('Time (HH:MM)', ml + plotW/2, mt + plotH + 36);
  ctx.save();
  ctx.translate(12, mt + plotH/2);
  ctx.rotate(-Math.PI/2);
  ctx.textAlign = 'center';
  ctx.fillText('Moisture (%)', 0, 0);
  ctx.restore();
}
 
// Fetch and update UI
async function updateData(){
  try{
    const r = await fetch('/data');
    const d = await r.json();

    // set connection dot (connected if server reports connected true)
    setConnectionDot(!!d.connected);

    // update gauges targets (use numeric 0 when server indicates not ok)
    gaugeTargets.s1 = d.sensor1_ok ? d.sensor1_value : 0.0;
    gaugeTargets.s2 = d.sensor2_ok ? d.sensor2_value : 0.0;
    gaugeTargets.s3 = d.sensor3_ok ? d.sensor3_value : 0.0;

    // show No Signal text in the center when timed out
    const s1El = document.getElementById('sensor1-value');
    const s2El = document.getElementById('sensor2-value');
    const s3El = document.getElementById('sensor3-value');

    if(!d.sensor1_ok){ s1El.innerText = 'No Signal'; s1El.dataset.nosig = '1'; } 
    else { s1El.innerText = d.sensor1_value.toFixed(1) + '%'; s1El.dataset.nosig = '0'; }

    if(!d.sensor2_ok){ s2El.innerText = 'No Signal'; s2El.dataset.nosig = '1'; } 
    else { s2El.innerText = d.sensor2_value.toFixed(1) + '%'; s2El.dataset.nosig = '0'; }

    if(!d.sensor3_ok){ s3El.innerText = 'No Signal'; s3El.dataset.nosig = '1'; } 
    else { s3El.innerText = d.sensor3_value.toFixed(1) + '%'; s3El.dataset.nosig = '0'; }

    // logs - include server logs and prepend sensor summary line
    const logDiv = document.getElementById('log-container');
    let logHTML = '';
    if(Array.isArray(d.logs)) {
      logHTML = d.logs.slice().reverse().map(x=>'<div>'+x+'</div>').join('');
    }
    // sensor summary line (always present)
    const summary = '[Sensors] S1: ' + (d.sensor1_ok ? d.sensor1_value.toFixed(1)+'%' : 'No Signal') +
                    ' | S2: ' + (d.sensor2_ok ? d.sensor2_value.toFixed(1)+'%' : 'No Signal') +
                    ' | S3: ' + (d.sensor3_ok ? d.sensor3_value.toFixed(1)+'%' : 'No Signal');
    logHTML = '<div style="font-weight:700;">' + summary + '</div>' + logHTML;
    logDiv.innerHTML = logHTML;

    // sprinkler button reflects server state
    sprinkler = d.sprinkler;
    const btn = document.getElementById('sprinkler-toggle');
    if(sprinkler === 'LOW'){ btn.className = 'btn btn-green'; btn.innerText = 'Sprinkler: LOW'; }
    else { btn.className = 'btn btn-red'; btn.innerText = 'Sprinkler: HIGH'; }

    // draw history chart using arrays from server (or empty arrays)
    try {
      const h1 = Array.isArray(d.histSens1) ? d.histSens1 : [];
      const h2 = Array.isArray(d.histSens2) ? d.histSens2 : [];
      const h3 = Array.isArray(d.histSens3) ? d.histSens3 : [];
      const labs = Array.isArray(d.histLabels) ? d.histLabels : [];
      drawHistory('historyChart', h1, h2, h3, labs);
    } catch(e) { console.warn('history parse', e); }

    if(!window.animating){ window.animating=true; animateGauges(); }
  }catch(e){
    console.error('updateData error', e);
  } finally {
    setTimeout(updateData, 1500);
  }
}

window.addEventListener('DOMContentLoaded',()=>{
  applyTheme(localStorage.getItem('sh_theme')||'light');
  document.getElementById('theme-toggle').addEventListener('click',()=>{
    const next=document.body.classList.contains('dark-theme')?'light':'dark';
    applyTheme(next); localStorage.setItem('sh_theme',next);
  });
  document.getElementById('sprinkler-toggle').addEventListener('click', async ()=>{
    await fetch('/sprinkler/toggle');
    await updateData();
  });

  const openBtn = document.getElementById('open-advisory-btn');
  const closeBtn = document.getElementById('close-advisory-btn');
  const modal = document.getElementById('advisory-modal');
  if(openBtn && modal) {
    openBtn.addEventListener('click', () => { modal.classList.remove('hidden'); });
  }
  if(closeBtn && modal) {
    closeBtn.addEventListener('click', () => { modal.classList.add('hidden'); });
  }

  updateData();
});
</script>
)rawliteral";

  html += "</body></html>";
  return html;
}

// ====== Routes ======
void handleRoot(){ server.send(200, "text/html", htmlPage()); }

void handleData(){
  // mark that a client requested data (used for connection dot status)
  lastClientRequest = millis();

  // Send numeric values (0 when timed-out) so gauges show 0, plus boolean flags for No Signal
  String js = "{";
  js += "\"sensor1_value\":" + String(sensor1_ok ? sensor1_value : 0.0, 1) + ",";
  js += "\"sensor2_value\":" + String(sensor2_ok ? sensor2_value : 0.0, 1) + ",";
  js += "\"sensor3_value\":" + String(sensor3_ok ? sensor3_value : 0.0, 1) + ",";
  js += "\"sensor1_ok\":" + String(sensor1_ok ? "true" : "false") + ",";
  js += "\"sensor2_ok\":" + String(sensor2_ok ? "true" : "false") + ",";
  js += "\"sensor3_ok\":" + String(sensor3_ok ? "true" : "false") + ",";

  // include sprinkler state
  js += "\"sprinkler\":\"" + sprinklerState + "\",";

  // include hist arrays
  js += "\"histSens1\":" + jsArrayFromFloat(histSens1, histCount) + ",";
  js += "\"histSens2\":" + jsArrayFromFloat(histSens2, histCount) + ",";
  js += "\"histSens3\":" + jsArrayFromFloat(histSens3, histCount) + ",";
  js += "\"histLabels\":" + jsArrayFromLabels(histTimes, histCount) + ",";

  // logs
  js += "\"logs\":[";
  for (int i = 0; i < logCount; i++) {
    if (i) js += ",";
    // Simple escape of quote chars in logs (basic)
    String t = logs[i];
    t.replace("\"", "'");
    js += "\"" + t + "\"";
  }
  js += "],";

  // connected flag: if client requested /data in last 5s (5000 ms), consider dashboard connected
  bool connected = (millis() - lastClientRequest) < 5000;
  js += "\"connected\":";
  js += (connected ? "true" : "false");

  js += "}";

  server.send(200, "application/json", js);
}

// ===== Sprinkler toggle handler (manual) =====
void handleSprinklerToggle(){
  // toggle in alternating fashion
  if (sprinklerState == "LOW"){
    digitalWrite(SPRINKLER_PIN, HIGH);
    sprinklerState = "HIGH";
  } else {
    digitalWrite(SPRINKLER_PIN, LOW);
    sprinklerState = "LOW";
  }
  // update previousSprinklerState when user manually toggles
  previousSprinklerState = sprinklerState;
  addLog("Sprinkler toggled to " + sprinklerState);
  server.send(200, "text/plain", "OK");
}

// ===== Custom LCD Characters for Progress Bar =====
byte barLevel[6][8] = {
  {B00000,B00000,B00000,B00000,B00000,B00000,B00000,B00000},
  {B10000,B10000,B10000,B10000,B10000,B10000,B10000,B10000},
  {B11000,B11000,B11000,B11000,B11000,B11000,B11000,B11000},
  {B11100,B11100,B11100,B11100,B11100,B11100,B11100,B11100},
  {B11110,B11110,B11110,B11110,B11110,B11110,B11110,B11110},
  {B11111,B11111,B11111,B11111,B11111,B11111,B11111,B11111}
};

float lastDisplayedProgress = 0.0;

// ====== Setup ======
void setup(){
  Serial.begin(115200);
  Wire.begin();
  lcd.init();
  lcd.backlight();
  pinMode(SPRINKLER_PIN, OUTPUT);
  digitalWrite(SPRINKLER_PIN, LOW); // start LOW (green/off)
  sensor1_ok = sensor2_ok = sensor3_ok = false;

  // Start Wi-Fi AP
  WiFi.mode(WIFI_AP);
  WiFi.softAP(ssid, password);
  delay(2000);

  server.on("/", handleRoot);
  server.on("/data", handleData);
  server.on("/sprinkler/toggle", handleSprinklerToggle);
  server.begin();

  addLog("ESP32 started");

  // Initialize LoRa serial
  LoRaSerial.begin(9600, SERIAL_8N1, LORA_RX, LORA_TX);

  lcd.clear();
  lcd.setCursor(0,0);
  lcd.print("Smart Harvest");
  lcd.setCursor(0,1);
  lcd.print("Starting...");
  delay(1500);
  lcd.clear();

  IPAddress IP = WiFi.softAPIP();
  Serial.println("\n[WiFi AP Started]");
  Serial.print("SSID: "); Serial.println(ssid);
  Serial.print("Password: "); Serial.println(password);
  Serial.print("AP IP: "); Serial.println(IP);

  // Load custom chars
  for (int i = 0; i < 6; i++) lcd.createChar(i, barLevel[i]);

  // OTA Setup (preserved)
  ArduinoOTA.setHostname("SmartHarvestReceiver");

  ArduinoOTA.onStart([]() {
    lcd.clear();
    lcd.setCursor(0, 0);
    lcd.print("Uploading...");
    lcd.setCursor(0, 1);
    lcd.print("Progress: 0%");
    Serial.println("Upload started...");
    lastDisplayedProgress = 0.0;
  });

  ArduinoOTA.onProgress([](unsigned int progress, unsigned int total) {
    float percent = (progress / (float)total) * 100.0;
    if (percent - lastDisplayedProgress < 0.5) return;
    lastDisplayedProgress = percent;
    int totalBlocks = 16;
    float blocks = (percent / 100.0) * totalBlocks;
    int full = (int)blocks;
    int part = (int)((blocks - full) * 5);

    lcd.setCursor(0, 0);
    lcd.print("Uploading ");
    lcd.print((int)percent);
    lcd.print("%   ");

    lcd.setCursor(0, 1);
    for (int i = 0; i < totalBlocks; i++) {
      if (i < full) lcd.write(byte(5));
      else if (i == full) lcd.write(byte(part));
      else lcd.write(byte(0));
    }

    Serial.printf("Uploading.. %.1f%%\n", percent);
  });

  ArduinoOTA.onEnd([]() {
    lcd.clear();
    lcd.setCursor(0,0);
    lcd.print("Upload Complete!");
    Serial.println("OTA Upload Complete!");
    delay(1200);
    lcd.clear();
  });

  ArduinoOTA.onError([](ota_error_t error) {
    lcd.clear();
    lcd.setCursor(0,0);
    lcd.print("OTA Error: ");
    lcd.print(error);
    Serial.printf("OTA Error [%u]\n", error);
    delay(1200);
    lcd.clear();
  });

  ArduinoOTA.begin();
  Serial.println("OTA Ready! Connect to ESP32 AP and upload via network port.");
  lcd.setCursor(0,0);
  lcd.print("System Ready!");
  delay(1000);
  lcd.clear();
}

// ====== Loop ======
unsigned long lastRead = 0;
void loop(){
  ArduinoOTA.handle();
  server.handleClient();
  delay(1);   // Allow WiFi/OTA time to run tasks

  // Read LoRa messages
  while (LoRaSerial.available()) {
    String received = LoRaSerial.readStringUntil('\n');
    received.trim();
    if (received.length() == 0) continue;

    // Expecting format addr:val e.g. 01:23.5
    int sepIndex = received.indexOf(':');
    if (sepIndex > 0) {
      String addr = received.substring(0, sepIndex);
      String valStr = received.substring(sepIndex + 1);
      float val = valStr.toFloat();

      if (addr == "01") {
        sensor1_value = val;
        sensor1_ok = true;
        lastSensor1Time = millis();
        Serial.println("Sensor 1 → " + String(sensor1_value) + "%");
        addLog("Sensor 1 received: " + String(sensor1_value,1) + "%");
      } else if (addr == "02") {
        sensor2_value = val;
        sensor2_ok = true;
        lastSensor2Time = millis();
        Serial.println("Sensor 2 → " + String(sensor2_value) + "%");
        addLog("Sensor 2 received: " + String(sensor2_value,1) + "%");
      } else if (addr == "03") {
        sensor3_value = val;
        sensor3_ok = true;
        lastSensor3Time = millis();
        Serial.println("Sensor 3 → " + String(sensor3_value) + "%");
        addLog("Sensor 3 received: " + String(sensor3_value,1) + "%");
      }
      // Append to history - record 0.0 for sensors that are currently not OK
      appendHistory(sensor1_ok ? sensor1_value : 0.0, sensor2_ok ? sensor2_value : 0.0, sensor3_ok ? sensor3_value : 0.0);
    }
  }

  // Timeout check: if no new message for SIGNAL_TIMEOUT, mark as no-signal and set value to 0 for UI
  unsigned long now = millis();
  if (sensor1_ok && now - lastSensor1Time > SIGNAL_TIMEOUT) {
    sensor1_ok = false;
    sensor1_value = 0.0;
    addLog("Sensor 1: No signal (timeout)");
    appendHistory(0.0, sensor2_ok ? sensor2_value : 0.0, sensor3_ok ? sensor3_value : 0.0);
  }
  if (sensor2_ok && now - lastSensor2Time > SIGNAL_TIMEOUT) {
    sensor2_ok = false;
    sensor2_value = 0.0;
    addLog("Sensor 2: No signal (timeout)");
    appendHistory(sensor1_ok ? sensor1_value : 0.0, 0.0, sensor3_ok ? sensor3_value : 0.0);
  }
  if (sensor3_ok && now - lastSensor3Time > SIGNAL_TIMEOUT) {
    sensor3_ok = false;
    sensor3_value = 0.0;
    addLog("Sensor 3: No signal (timeout)");
    appendHistory(sensor1_ok ? sensor1_value : 0.0, sensor2_ok ? sensor2_value : 0.0, 0.0);
  }

  // ===== Modified Sprinkler Control Logic (ONLY this section modified) =====
  // Determine if all sensors lost or any available
  bool allLost = (!sensor1_ok && !sensor2_ok && !sensor3_ok);
  bool anyRecovered = (sensor1_ok || sensor2_ok || sensor3_ok);

  if (allLost && !signalLost) {
    // first time we detect complete loss
    signalLost = true;
    previousSprinklerState = sprinklerState; // remember previous
    if (sprinklerState != "LOW") {
      sprinklerState = "LOW";
      digitalWrite(SPRINKLER_PIN, LOW);
      addLog("⚠️ All transmitters OFF - Sprinkler forced LOW");
    } else {
      // still log that all lost
      addLog("⚠️ All transmitters OFF - Sprinkler remains LOW");
    }
    // Update LCD to emphasise no signal
    lcd.clear();
    lcd.setCursor(0,0);
    lcd.print("No Signal");
    lcd.setCursor(0,1);
    lcd.print("Sprinkler: LOW");
  }

  // When signal resumes after full loss
  if (signalLost && anyRecovered) {
    // Reset signalLost and decide sprinkler based on moisture contents
    signalLost = false;
    addLog("✅ Signal resumed from sensors");

    // compute average of available sensors (only sensors that are OK)
    float sum = 0.0;
    int cnt = 0;
    if (sensor1_ok) { sum += sensor1_value; cnt++; }
    if (sensor2_ok) { sum += sensor2_value; cnt++; }
    if (sensor3_ok) { sum += sensor3_value; cnt++; }

    if (cnt == 0) {
      // no valid reading - keep LOW (safe)
      sprinklerState = "LOW";
      digitalWrite(SPRINKLER_PIN, LOW);
      addLog("No valid moisture after resume - Sprinkler kept LOW");
      lcd.clear();
      lcd.setCursor(0,0);
      lcd.print("Signal Back");
      lcd.setCursor(0,1);
      lcd.print("Sprinkler: LOW");
    } else {
      float avg = sum / cnt;
      // thresholds: ON if avg < 40%, OFF if avg > 60%, otherwise restore previous state
      if (avg < 40.0) {
        digitalWrite(SPRINKLER_PIN, HIGH);
        sprinklerState = "HIGH";
        addLog("Avg moisture " + String(avg,1) + "% <40 -> Sprinkler HIGH");
        lcd.clear();
        lcd.setCursor(0,0);
        lcd.print("Avg:" + String(avg,0) + "% Dry");
        lcd.setCursor(0,1);
        lcd.print("Sprinkler: HIGH");
      } else if (avg > 60.0) {
        digitalWrite(SPRINKLER_PIN, LOW);
        sprinklerState = "LOW";
        addLog("Avg moisture " + String(avg,1) + "% >60 -> Sprinkler LOW");
        lcd.clear();
        lcd.setCursor(0,0);
        lcd.print("Avg:" + String(avg,0) + "% Wet");
        lcd.setCursor(0,1);
        lcd.print("Sprinkler: LOW");
      } else {
        // moderate moisture; restore previous manual state (if any)
        if (previousSprinklerState == "HIGH") {
          digitalWrite(SPRINKLER_PIN, HIGH);
          sprinklerState = "HIGH";
          addLog("Avg moisture moderate - restored previous HIGH state");
          lcd.clear();
          lcd.setCursor(0,0);
          lcd.print("Avg:" + String(avg,0) + "%");
          lcd.setCursor(0,1);
          lcd.print("Sprinkler: HIGH");
        } else {
          digitalWrite(SPRINKLER_PIN, LOW);
          sprinklerState = "LOW";
          addLog("Avg moisture moderate - restored previous LOW state");
          lcd.clear();
          lcd.setCursor(0,0);
          lcd.print("Avg:" + String(avg,0) + "%");
          lcd.setCursor(0,1);
          lcd.print("Sprinkler: LOW");
        }
      }
    }
  }

  // Normal automatic control when at least one sensor is available and not in signalLost state
  if (!signalLost) {
    // Example of auto rule: if any sensor reports very low moisture (<30) turn ON
    bool anyVeryLow = (sensor1_ok && sensor1_value < 30.0) || (sensor2_ok && sensor2_value < 30.0) || (sensor3_ok && sensor3_value < 30.0);
    if (anyVeryLow && sprinklerState != "HIGH") {
      digitalWrite(SPRINKLER_PIN, HIGH);
      sprinklerState = "HIGH";
      addLog("Auto: some sensor very low -> Sprinkler HIGH");
    }
    // or if all available sensors are high moisture (>50) turn OFF
    bool allAvailableHigh = true;
    int availableCount = 0;
    if (sensor1_ok) { availableCount++; if (sensor1_value <= 50.0) allAvailableHigh = false; }
    if (sensor2_ok) { availableCount++; if (sensor2_value <= 50.0) allAvailableHigh = false; }
    if (sensor3_ok) { availableCount++; if (sensor3_value <= 50.0) allAvailableHigh = false; }
    if (availableCount > 0 && allAvailableHigh && sprinklerState != "LOW") {
      digitalWrite(SPRINKLER_PIN, LOW);
      sprinklerState = "LOW";
      addLog("Auto: all available sensors >50% -> Sprinkler LOW");
    }
  }

  // Update LCD display (only for sensors and general)
  LCD_Display();

  delay(50); // small delay to avoid busy loop
}

// ===== LCD Display =====
void LCD_Display(){
  // show sensors and their status; do NOT forcibly change sprinkler here (logic above handles that)
  lcd.setCursor(0,0);
  lcd.print("S1:");
  if (sensor1_ok) {
    lcd.print((int)sensor1_value);
    if (sensor1_value < 100) lcd.print("% ");
    else lcd.print("%");
  } else {
    lcd.print("NoSig ");
  }

  lcd.setCursor(0,1);
  lcd.print("S2:");
  if (sensor2_ok) {
    lcd.print((int)sensor2_value);
    if (sensor2_value < 100) lcd.print("% ");
    else lcd.print("%");
  } else {
    lcd.print("NoSig ");
  }
  lcd.print(" S3:");
  if (sensor3_ok) {
    lcd.print((int)sensor3_value);
    lcd.print("%");
  } else {
    lcd.print("NoSig");
  }
}
