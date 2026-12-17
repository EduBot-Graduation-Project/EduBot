from signalr.client import hub

hub.start()

input("Press Enter to continue...")

hub.stop()