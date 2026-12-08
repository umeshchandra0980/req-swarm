import os
import sys

# Ensure backend root is on sys.path for Vercel Python runtime
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from main import app  # noqa: E402, F401
