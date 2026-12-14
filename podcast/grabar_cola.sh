#!/bin/zsh
# Graba en cola (de uno en uno: el motor ocupa la CPU) los guiones que aún no tienen MP3. Uso: podcast/grabar_cola.sh [patrón]
cd "$(dirname "$0")/.."
for g in podcast/${~1:-*}.guion.txt(N); do
  n=$(basename "$g" .guion.txt)
  [ -f "public/podcast/$n.mp3" ] && continue
  echo "=== $n"
  /usr/bin/python3 podcast/grabar.py "$g" 2>&1 | grep -E "✗|⚠|✅"
done
echo "=== cola terminada"
