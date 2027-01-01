# bash web/build-vanphong.sh [thư mục VanPhongAI]: gói cảnh 3D cho VanPhongAI (dùng three có sẵn trong repo đó)
cd "$(dirname "$0")"; O="${1:-/c/Code/van-phong-ai}/public"; N=/c/Code/Youtube/remotion/node_modules
NODE_PATH="$(cygpath -w $N)" "$N/.bin/esbuild" vanphong.js --bundle --format=esm --target=es2022 --charset=utf8 --external:three "--alias:three/addons/utils/BufferGeometryUtils.js=$(cygpath -m $N)/three/examples/jsm/utils/BufferGeometryUtils.js" --outfile="$O/stage-3d.js"
mkdir -p "$O/vendor/van-phong-3d/light"; cp ../docs/office/office.mesh ../docs/office/office.json "$O/vendor/van-phong-3d/"; cp ../docs/office/light/*.webp "$O/vendor/van-phong-3d/light/"; cp ../docs/office/shots/vanphongai.webp "$O/vendor/van-phong-3d/man-hinh.webp"
