// Kod renklendirme
import { esc } from './util.js';

/* ===================== Kod bloğu ===================== */
const KW = /\b(void|int|byte|char|double|const|if|else|for|while|do|break|switch|case|default|bool|float|long|unsigned|volatile|String|return|HIGH|LOW|OUTPUT|INPUT|INPUT_PULLUP|FALLING|RISING|CHANGE|true|false)\b/g;
const FN = /\b(pinMode|digitalWrite|digitalRead|analogRead|analogWrite|delay|delayMicroseconds|millis|micros|tone|noTone|map|constrain|attachInterrupt|detachInterrupt|digitalPinToInterrupt|EEPROM|LiquidCrystal|DHT|Adafruit_PCD8544|setContrast|clearDisplay|display|setTextSize|setTextColor|drawPixel|drawLine|drawRect|fillRect|drawCircle|fillCircle|Servo|attach|SoftwareSerial|ESP8266WebServer|WiFi|softAP|on|send|handleClient|localIP|MFRC522|IrReceiver|decode|resume|SPI|PCD_Init|PICC_IsNewCardPresent|PICC_ReadCardSerial|PICC_HaltA|toInt|Stepper|setSpeed|step|readTemperature|readHumidity|isnan|pulseIn|LiquidCrystal_I2C|Keypad|makeKeymap|getKey|setCursor|createChar|init|backlight|clear|scrollDisplayLeft|write|update|put|get|length|abs|log|setup|loop|Serial|begin|println|print|available|readString|parseInt|read)\b/g;
export function code(src) {
  const lines = src.trim().split('\n').map((raw) => {
    const line = raw.replace(/\s{2,}\/\//, ' //');
    const i = line.indexOf('//');
    const body = i >= 0 ? line.slice(0, i) : line;
    const com = i >= 0 ? line.slice(i) : '';
    const b = esc(body).replace(/&#39;/g, '\u0003')
      .replace(KW, '\u0001k$1\u0002')
      .replace(FN, '\u0001f$1\u0002')
      .replace(/\b(\d+)\b/g, '\u0001n$1\u0002')
      .replace(/\u0001([kfn])/g, '<span class="$1">').replace(/\u0002/g, '</span>');
    return b.replace(/\u0003/g, '&#39;') + (com ? `<span class="c">${esc(com)}</span>` : '');
  });
  return `<pre class="code"><code>${lines.join('\n')}</code></pre>`;
}
