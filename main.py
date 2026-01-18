import os
import time
from datetime import datetime
from src.gui import start_gui

ROOT_DIR = os.path.dirname(os.path.realpath(__file__))
SESSION_ID = str(int(time.time())) + "_" + datetime.now().strftime("%Y-%m-%d") 

if __name__ == '__main__':
  start_gui()