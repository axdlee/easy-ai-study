import logging
try:
    x = 1
except FileNotFoundError:
    logging.warning("not found")
