from emotions.handler import run_display
from signalr.client import hub

hub.start()
try:
    run_display()
finally:
    hub.stop()
