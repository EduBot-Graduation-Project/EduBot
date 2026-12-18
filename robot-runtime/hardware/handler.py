import serial
from serial.tools import list_ports

from shared.contracts import EmotionTypeEnum


esp = None
BAUD_RATE = 115200


def connect_esp():
    global esp

    if esp is not None and esp.is_open:
        return True

    for port in list_ports.comports():
        if not (
            "CP210" in port.description
            or "CH340" in port.description
            or "USB Serial" in port.description
            or "Espressif" in port.description
        ):
            continue

        try:
            esp = serial.Serial(
                port=port.device,
                baudrate=BAUD_RATE,
                timeout=1,
                write_timeout=1
            )

            print(f"ESP32 connected: {port.device}")
            return True

        except serial.SerialException as error:
            print(f"Connection failed: {error}")

    print("ESP32 not connected")
    return False


def send_command(command: str):
    global esp

    if not connect_esp():
        return

    try:
        esp.write((command + "\n").encode("utf-8"))
        esp.flush()

        print(f"Sent to ESP32: {command}")

    except serial.SerialException as error:
        print(f"ESP32 communication error: {error}")

        if esp is not None:
            esp.close()

        esp = None


def set_led(emotion: EmotionTypeEnum):
    send_command(emotion.value)


def stop_led():
    send_command("OFF")