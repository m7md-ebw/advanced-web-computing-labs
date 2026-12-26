@echo off 
"C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe" --user-data-dir="C:\BraveH3Profile" --enable-quic --origin-to-force-quic-on=localhost:443 --ignore-certificate-errors https://localhost 
pause 
