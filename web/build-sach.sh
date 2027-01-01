# bash web/build-sach.sh: gói cuốn sổ (trang chủ) vào web/sach/dist rồi chép vào docs/, không xóa file nào khác (nhất là docs/office)
set -e; cd "$(dirname "$0")/sach"; [ -d node_modules ] || npm ci; npm run build; rm -rf ../../docs/assets; cp -r dist/. ../../docs/
