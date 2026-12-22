#include <WiFi.h>
#include <Wire.h>
#include <WebSocketsServer.h>

const char* AP_SSID = "BatSensor";
const char* AP_PASS = "12345678";

#define SDA_PIN 18
#define SCL_PIN 19

WebSocketsServer ws(81);
const uint8_t MPU = 0x68;
unsigned long lastSend = 0;
float gxOff = 0, gyOff = 0, gzOff = 0;

void mpuWrite(uint8_t reg, uint8_t val) {
  Wire.beginTransmission(MPU);
  Wire.write(reg);
  Wire.write(val);
  Wire.endTransmission();
}

void readRaw(int16_t &ax, int16_t &ay, int16_t &az,
             int16_t &gx, int16_t &gy, int16_t &gz) {
  Wire.beginTransmission(MPU);
  Wire.write(0x3B);
  Wire.endTransmission(false);
  Wire.requestFrom(MPU, (uint8_t)14, (uint8_t)true);

  ax = Wire.read() << 8 | Wire.read();
  ay = Wire.read() << 8 | Wire.read();
  az = Wire.read() << 8 | Wire.read();
  Wire.read(); Wire.read();  // skip temperature
  gx = Wire.read() << 8 | Wire.read();
  gy = Wire.read() << 8 | Wire.read();
  gz = Wire.read() << 8 | Wire.read();
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin(SDA_PIN, SCL_PIN);
  Wire.setClock(400000);

  mpuWrite(0x6B, 0x00);  // wake up
  mpuWrite(0x1A, 0x01);  // low-pass filter
  mpuWrite(0x1B, 0x18);  // gyro  +-2000 deg/s
  mpuWrite(0x1C, 0x18);  // accel +-16 g
  delay(100);

  Wire.beginTransmission(MPU);
  Serial.println(Wire.endTransmission() == 0 ? "MPU6050 OK" : "MPU6050 NOT FOUND");

  // Calibrate gyro zero offset (keep the bat still)
  Serial.println("Calibrating gyro, keep still...");
  long sx = 0, sy = 0, sz = 0;
  const int samples = 200;
  for (int i = 0; i < samples; i++) {
    int16_t ax, ay, az, gx, gy, gz;
    readRaw(ax, ay, az, gx, gy, gz);
    sx += gx; sy += gy; sz += gz;
    delay(5);
  }
  gxOff = sx / (float)samples;
  gyOff = sy / (float)samples;
  gzOff = sz / (float)samples;
  Serial.println("Calibration done");

  WiFi.softAP(AP_SSID, AP_PASS);
  Serial.print("AP IP: ");
  Serial.println(WiFi.softAPIP());

  ws.begin();
}

void loop() {
  ws.loop();

  if (millis() - lastSend >= 10) {   // 100 Hz
    lastSend = millis();

    int16_t ax, ay, az, gx, gy, gz;
    readRaw(ax, ay, az, gx, gy, gz);

    char buf[96];
    snprintf(buf, sizeof(buf), "%.3f,%.3f,%.3f,%.1f,%.1f,%.1f,%lu",
             ax / 2048.0, ay / 2048.0, az / 2048.0,
             (gx - gxOff) / 16.4, (gy - gyOff) / 16.4, (gz - gzOff) / 16.4,
             millis());
    ws.broadcastTXT(buf);
  }
}