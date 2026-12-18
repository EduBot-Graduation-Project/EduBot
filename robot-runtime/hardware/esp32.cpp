#include <Arduino.h>
#include <ESP32Servo.h>
#include <IRremoteESP8266.h>
#include <IRsend.h>

Servo yawServo;

// ===== إعدادات الأطراف =====
const uint16_t IR_SEND_PIN = 4;   // طرف إرسال الـ IR
const int SERVO_PIN        = 18;  // طرف إشارة السيرفو MG996R

IRsend irsend(IR_SEND_PIN);

// ===== أكواد NEC للألوان =====
const uint32_t IR_RED         = 0xFF1AE5;
const uint32_t IR_GREEN       = 0xFF9A65;
const uint32_t IR_BLUE        = 0xFFA25D;
const uint32_t IR_WHITE       = 0xFF22DD;
const uint32_t IR_CYAN        = 0xFF8A75;
const uint32_t IR_YELLOW      = 0xFF38C7;

// ===== إعدادات حركة الشرح (بالـ millis بدون تعطيل السيريال) =====
bool isTeaching = true;             // هل الروبوت بيلف ويشرح حالياً؟
unsigned long lastTurnTime = 0;
const unsigned long TURN_INTERVAL = 5000; // كل 5 ثواني يلف لزاوية جديدة

// الزوايا اللي بيلف عليها: 45° (يمين) -> 90° (وسط) -> 135° (شمال) -> 90° (وسط)
// المسافة من 45 إلى 135 هي 90 درجة كاملة
const int scanAngles[] = {45, 90, 135, 90};
const int totalScanSteps = 4;
int scanIndex = 0;

int currentAngle = 90;
int targetAngle  = 90;
unsigned long lastServoStep = 0;
int servoStepDelay = 20; // كل ما الرقم زاد الحركة تبقى أبطأ وأهدى

String serialBuffer = "";

void sendIrCode(uint32_t code) {
  irsend.sendNEC(static_cast<uint64_t>(code), 32);
  delay(40);
}

void setTargetAngle(int angle, int stepDelayMs = 20) {
  targetAngle = constrain(angle, 0, 180);
  servoStepDelay = stepDelayMs;
}

// دالة بتحرك السيرفو درجة بدرجة من غير ما توقف الكود
void updateServo() {
  if (currentAngle == targetAngle) return;

  unsigned long now = millis();
  if (now - lastServoStep >= servoStepDelay) {
    lastServoStep = now;
    if (currentAngle < targetAngle) {
      currentAngle++;
    } else {
      currentAngle--;
    }
    yawServo.write(currentAngle);
  }
}

// دالة الشرح التلقائي (يلف كل 5 ثواني)
void updateTeachingScan() {
  if (!isTeaching) return;

  unsigned long now = millis();
  if (now - lastTurnTime >= TURN_INTERVAL) {
    lastTurnTime = now;
    scanIndex = (scanIndex + 1) % totalScanSteps;
    setTargetAngle(scanAngles[scanIndex], 20);
  }
}

void stopHardware() {
  isTeaching = false;
  sendIrCode(IR_WHITE);     // غيّره لكود الـ OFF لو عندك زرار إطفاء محدد في الريموت
  setTargetAngle(90, 15);   // يرجع للوسط
}

void applyEmotion(const String& emotion) {
  if (emotion == "Neutral") {
    isTeaching = true;
    sendIrCode(IR_BLUE);
  } else if (emotion == "Curiosity") {
    isTeaching = true;
    sendIrCode(IR_CYAN);
  } else if (emotion == "Surprise") {
    isTeaching = true;
    sendIrCode(IR_YELLOW);
    // حركة أسرع شوية مع المفاجأة
    servoStepDelay = 8;
  } else if (emotion == "Encouragement") {
    isTeaching = true;
    sendIrCode(IR_GREEN);
  }
}

void setup() {
  Serial.begin(115200);
  irsend.begin();

  ESP32PWM::allocateTimer(0);
  ESP32PWM::allocateTimer(1);
  ESP32PWM::allocateTimer(2);
  ESP32PWM::allocateTimer(3);

  yawServo.setPeriodHertz(50);
  yawServo.attach(SERVO_PIN, 500, 2400);
  yawServo.write(currentAngle);

  sendIrCode(IR_BLUE);
  lastTurnTime = millis();
}

void loop() {
  // 1. استقبال الأوامر من الراسبيري في أي لحظة
  while (Serial.available() > 0) {
    char c = (char)Serial.read();
    if (c == '\n') {
      serialBuffer.trim();
      if (serialBuffer == "OFF") {
        stopHardware();
      } else if (serialBuffer.length() > 0) {
        applyEmotion(serialBuffer);
      }
      serialBuffer = "";
    } else if (c != '\r') {
      serialBuffer += c;
    }
  }

  // 2. تحديث زاوية الشرح التلقائي
  updateTeachingScan();

  // 3. تحريك السيرفو بسلاسة
  updateServo();
}