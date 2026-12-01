@echo off
cd /d "%~dp0"
start "" http://localhost:8799/
python serve.py
