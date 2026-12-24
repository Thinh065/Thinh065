# bash bake.sh <thư mục tạm>: dựng khối, trải bề mặt, tính ánh sáng ngày và đêm
S="$1"; B="/c/Program Files/Blender Foundation/Blender 5.2/blender.exe"; cd "$(dirname "$0")"; export PYTHONIOENCODING=utf8
python build.py "$S" && "$B" -b -P office.py -- "$S" unwrap 2>&1 | grep -E "Error|File|đỉnh" && for m in d n; do "$B" -b -P office.py -- "$S" bake $m 2>&1 | grep -E "Error|File|ngày|đêm|memory"; done; echo XONG
