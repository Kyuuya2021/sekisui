from pynput import keyboard
import time
import json

def on_press(key):
    try:
        k = key.char
    except AttributeError:
        k = str(key)
    event = {
        "event": "down",
        "key": k,
        "timestamp": time.time()
    }
    print(json.dumps(event), flush=True)

def on_release(key):
    try:
        k = key.char
    except AttributeError:
        k = str(key)
    event = {
        "event": "up",
        "key": k,
        "timestamp": time.time()
    }
    print(json.dumps(event), flush=True)

with keyboard.Listener(on_press=on_press, on_release=on_release) as listener:
    listener.join() 