// sensor.js - connects to the bat (ESP32) and passes every sample on.
// Message format from the bat: ax,ay,az,gx,gy,gz,millis
(function () {
  const URL = "ws://192.168.4.1:81";
  const Sensor = {
    connected: false,
    hz: 0,
    last: null,          // latest sample
    onSample: null,      // function(sample) set by the game
    onStatus: null       // function(connected) set by the game
  };
  let ws = null, count = 0, lastHzTime = performance.now();

  function setStatus(c) {
    if (Sensor.connected !== c) {
      Sensor.connected = c;
      if (Sensor.onStatus) Sensor.onStatus(c);
    }
  }

  function connect() {
    try { ws = new WebSocket(URL); } catch (e) { setTimeout(connect, 2000); return; }
    ws.onopen = () => setStatus(true);
    ws.onclose = () => { setStatus(false); setTimeout(connect, 2000); };
    ws.onerror = () => { try { ws.close(); } catch (e) {} };
    ws.onmessage = (ev) => {
      const p = String(ev.data).split(",");
      if (p.length < 6) return;
      const s = {
        t: performance.now(),
        ax: +p[0], ay: +p[1], az: +p[2],
        gx: +p[3], gy: +p[4], gz: +p[5]
      };
      if (isNaN(s.gx)) return;
      Sensor.last = s;
      count++;
      if (Sensor.onSample) Sensor.onSample(s);
    };
  }

  setInterval(() => {
    const now = performance.now();
    Sensor.hz = Math.round(count * 1000 / (now - lastHzTime));
    count = 0; lastHzTime = now;
    if (Sensor.connected && Sensor.hz === 0) setStatus(false);
    if (!Sensor.connected && Sensor.hz > 0) setStatus(true);
  }, 1000);

  Sensor.start = connect;
  window.Sensor = Sensor;
})();
